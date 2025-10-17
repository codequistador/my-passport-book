import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { unlink } from "fs/promises"
import { join } from "path"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id: stampId } = await params

    // Get stamp to find the file path
    const stamp = await prisma.stamp.findUnique({
      where: { id: stampId }
    })

    if (!stamp) {
      return NextResponse.json({ error: "Stamp not found" }, { status: 404 })
    }

    // Delete from database
    await prisma.stamp.delete({
      where: { id: stampId }
    })

    // Delete file from filesystem
    try {
      const filename = stamp.imageUrl.split('/').pop()
      if (filename) {
        const filepath = join(process.cwd(), "public", "uploads", filename)
        await unlink(filepath)
      }
    } catch (error) {
      console.error("Error deleting file:", error)
      // Continue even if file deletion fails
    }

    return NextResponse.json({ message: "Stamp deleted successfully" })
  } catch (error) {
    console.error("Error deleting stamp:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
