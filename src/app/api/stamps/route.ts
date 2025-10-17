import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const stamps = await prisma.stamp.findMany({
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(stamps)
  } catch (error) {
    console.error("Error fetching stamps:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
