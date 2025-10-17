import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ page: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { page } = await params
    const pageNumber = parseInt(page)

    const passportPage = await prisma.passportPage.findUnique({
      where: {
        userId_pageNumber: {
          userId: session.user.id,
          pageNumber: pageNumber,
        },
      },
    })

    return NextResponse.json({
      stamps: passportPage?.stamps || [],
    })
  } catch (error) {
    console.error("Error fetching passport page:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ page: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { page } = await params
    const pageNumber = parseInt(page)
    const { stamps } = await request.json()

    const passportPage = await prisma.passportPage.upsert({
      where: {
        userId_pageNumber: {
          userId: session.user.id,
          pageNumber: pageNumber,
        },
      },
      update: {
        stamps: stamps,
      },
      create: {
        userId: session.user.id,
        pageNumber: pageNumber,
        stamps: stamps,
      },
    })

    return NextResponse.json(passportPage)
  } catch (error) {
    console.error("Error saving passport page:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
