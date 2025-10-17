import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { writeFile } from "fs/promises"
import { join } from "path"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const backgroundImages = await prisma.backgroundImage.findMany({
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(backgroundImages)
  } catch (error) {
    console.error("Error fetching background images:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const name = formData.get("name") as string
    const description = formData.get("description") as string
    const file = formData.get("file") as File
    const backgroundSize = formData.get("backgroundSize") as string || "cover"
    const backgroundPosition = formData.get("backgroundPosition") as string || "center"

    if (!name || !file) {
      return NextResponse.json(
        { error: "Name and file are required" },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG and PNG files are allowed" },
        { status: 400 }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const extension = file.name.split('.').pop()
    const filename = `background-${timestamp}.${extension}`
    const filepath = join(process.cwd(), "public", "uploads", filename)

    // Save file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    // Save to database
    const backgroundImage = await prisma.backgroundImage.create({
      data: {
        name,
        description: description || null,
        imageUrl: `/uploads/${filename}`,
        uploadedBy: session.user.id,
        isActive: false,
        backgroundSize,
        backgroundPosition
      }
    })

    return NextResponse.json(backgroundImage, { status: 201 })
  } catch (error) {
    console.error("Error uploading background image:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}