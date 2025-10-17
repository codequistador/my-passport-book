import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const activeBackground = await prisma.backgroundImage.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" }
    })

    return NextResponse.json(activeBackground)
  } catch (error) {
    console.error("Error fetching active background:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}