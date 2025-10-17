import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { unlink } from "fs/promises"
import { join } from "path"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const { action, backgroundSize, backgroundPosition } = await request.json()

    if (action === "activate") {
      // Deactivate all other backgrounds
      await prisma.backgroundImage.updateMany({
        where: { isActive: true },
        data: { isActive: false }
      })

      // Activate this background
      const updatedBackground = await prisma.backgroundImage.update({
        where: { id },
        data: { isActive: true }
      })

      return NextResponse.json(updatedBackground)
    }

    if (action === "updateSettings") {
      // Update background sizing settings
      const updatedBackground = await prisma.backgroundImage.update({
        where: { id },
        data: {
          backgroundSize: backgroundSize || "cover",
          backgroundPosition: backgroundPosition || "center"
        }
      })

      return NextResponse.json(updatedBackground)
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Error updating background image:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Get the background image to delete
    const backgroundImage = await prisma.backgroundImage.findUnique({
      where: { id }
    })

    if (!backgroundImage) {
      return NextResponse.json({ error: "Background image not found" }, { status: 404 })
    }

    // Delete the file
    try {
      const filepath = join(process.cwd(), "public", backgroundImage.imageUrl)
      await unlink(filepath)
    } catch (fileError) {
      console.error("Error deleting file:", fileError)
      // Continue with database deletion even if file deletion fails
    }

    // Delete from database
    await prisma.backgroundImage.delete({
      where: { id }
    })

    return NextResponse.json({ message: "Background image deleted successfully" })
  } catch (error) {
    console.error("Error deleting background image:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}