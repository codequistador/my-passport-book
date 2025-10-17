import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import jsPDF from "jspdf"
import { readFile } from "fs/promises"
import { join } from "path"
import sizeOf from "image-size"

// Helper function to load image as base64
async function loadImageAsBase64(imagePath: string): Promise<string> {
  try {
    const fullPath = join(process.cwd(), "public", imagePath)
    const imageBuffer = await readFile(fullPath)
    const base64 = imageBuffer.toString('base64')
    const extension = imagePath.split('.').pop()?.toLowerCase()
    return `data:image/${extension};base64,${base64}`
  } catch (error) {
    console.error("Error loading image:", error)
    return ""
  }
}

// Helper function to get actual image dimensions
async function getImageDimensions(imagePath: string): Promise<{ width: number; height: number }> {
  try {
    const fullPath = join(process.cwd(), "public", imagePath)
    const imageBuffer = await readFile(fullPath)
    const dimensions = sizeOf(imageBuffer)
    if (dimensions.width && dimensions.height) {
      return { width: dimensions.width, height: dimensions.height }
    }
    // Fallback to default aspect ratio
    return { width: 4, height: 3 }
  } catch (error) {
    console.error("Error getting image dimensions:", error)
    return { width: 4, height: 3 }
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { page } = await request.json()
    const pageNumber = parseInt(page)

    // Get passport page data
    const passportPage = await prisma.passportPage.findUnique({
      where: {
        userId_pageNumber: {
          userId: session.user.id,
          pageNumber: pageNumber,
        },
      },
    })

    // Get all stamps
    const stamps = await prisma.stamp.findMany()

    // Get active background image
    const backgroundImage = await prisma.backgroundImage.findFirst({
      where: { isActive: true }
    })

    // Determine PDF page size based on background image
    let pdfWidth = 210 // Default A4 width in mm
    let pdfHeight = 297 // Default A4 height in mm
    let pageWidth = 170 // Default passport page width
    let pageHeight = 250 // Default passport page height

    if (backgroundImage) {
      try {
        // Get actual image dimensions
        const imageDims = await getImageDimensions(backgroundImage.imageUrl)
        
        // Convert pixels to mm (assuming 96 DPI for web images)
        const pixelsToMm = 25.4 / 96
        const imageWidthMm = imageDims.width * pixelsToMm
        const imageHeightMm = imageDims.height * pixelsToMm
        
        // Set PDF page size to match image dimensions with some margin
        pdfWidth = Math.max(210, imageWidthMm + 40) // Minimum A4 width
        pdfHeight = Math.max(297, imageHeightMm + 80) // Minimum A4 height
        
        // Set passport page size to match image dimensions
        pageWidth = imageWidthMm
        pageHeight = imageHeightMm
      } catch (error) {
        console.error("Error getting background image dimensions:", error)
        // Use defaults if there's an error
      }
    }

    // Create PDF with dynamic size
    const pdf = new jsPDF({
      orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
      unit: 'mm',
      format: [pdfWidth, pdfHeight]
    })

    // Add title
    pdf.setFontSize(20)
    pdf.text('My Passport Book', 20, 30)
    pdf.setFontSize(14)
    pdf.text(`Page ${pageNumber}`, 20, 40)

    // Calculate passport page position (centered on PDF)
    const pageX = 20 + (pdfWidth - 40 - pageWidth) / 2
    const pageY = 50
    
    // Draw passport page border
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.5)
    pdf.rect(pageX, pageY, pageWidth, pageHeight)
    
    // Add a subtle inner border for a more professional look
    pdf.setDrawColor(100, 100, 100)
    pdf.setLineWidth(0.2)
    pdf.rect(pageX + 2, pageY + 2, pageWidth - 4, pageHeight - 4)
    
    // Add background image if available
    if (backgroundImage) {
      try {
        const backgroundBase64 = await loadImageAsBase64(backgroundImage.imageUrl)
        if (backgroundBase64) {
          const backgroundFormat = backgroundImage.imageUrl.toLowerCase().includes('.png') ? 'PNG' : 'JPEG'
          
          // Add the background image at full size to match the page dimensions
          pdf.addImage(
            backgroundBase64,
            backgroundFormat,
            pageX,
            pageY,
            pageWidth,
            pageHeight
          )
        }
      } catch (error) {
        console.error("Error loading background image:", error)
        // Continue without background if it fails
      }
    }
    
    // Add stamps with actual images
    if (passportPage?.stamps) {
      const placedStamps = passportPage.stamps as any[]
      
      for (const placedStamp of placedStamps) {
        const stamp = stamps.find(s => s.id === placedStamp.stampId)
        if (stamp) {
          try {
            // Load the stamp image
            const imageBase64 = await loadImageAsBase64(stamp.imageUrl)
            
            if (imageBase64) {
              // Calculate position on PDF
              const x = pageX + (placedStamp.x / 100) * pageWidth
              const y = pageY + (placedStamp.y / 100) * pageHeight
              
              // Calculate stamp size (scaled down for PDF)
              const stampSize = 15 * (placedStamp.scale || 1) // Base size 15mm
              
              // Add the image to PDF
              const imageFormat = stamp.imageUrl.toLowerCase().includes('.png') ? 'PNG' : 'JPEG'
              pdf.addImage(
                imageBase64,
                imageFormat,
                x - stampSize/2,
                y - stampSize/2,
                stampSize,
                stampSize
              )
              
              // Add stamp name below the image with background for visibility
              pdf.setFontSize(8)
              pdf.setTextColor(0, 0, 0)
              const textWidth = pdf.getTextWidth(stamp.name)
              const textX = x - textWidth/2
              const textY = y + stampSize/2 + 3
              
              // Add a subtle background for the text
              pdf.setFillColor(255, 255, 255, 0.8)
              pdf.rect(textX - 1, textY - 2, textWidth + 2, 4, 'F')
              
              pdf.text(stamp.name, textX, textY)
            } else {
              // Fallback: draw a placeholder if image can't be loaded
              const x = pageX + (placedStamp.x / 100) * pageWidth
              const y = pageY + (placedStamp.y / 100) * pageHeight
              
              // Draw a more visible placeholder
              pdf.setFillColor(200, 200, 200)
              pdf.rect(x - 7.5, y - 7.5, 15, 15, 'F')
              pdf.setDrawColor(100, 100, 100)
              pdf.setLineWidth(0.5)
              pdf.rect(x - 7.5, y - 7.5, 15, 15)
              
              // Add text with background
              pdf.setFontSize(8)
              pdf.setTextColor(0, 0, 0)
              const textWidth = pdf.getTextWidth(stamp.name)
              const textX = x - textWidth/2
              const textY = y + 8
              
              pdf.setFillColor(255, 255, 255, 0.9)
              pdf.rect(textX - 1, textY - 2, textWidth + 2, 4, 'F')
              pdf.text(stamp.name, textX, textY)
            }
          } catch (error) {
            console.error("Error processing stamp:", error)
            // Fallback for error cases
            const x = pageX + (placedStamp.x / 100) * pageWidth
            const y = pageY + (placedStamp.y / 100) * pageHeight
            
            // Draw a more visible placeholder
            pdf.setFillColor(200, 200, 200)
            pdf.rect(x - 7.5, y - 7.5, 15, 15, 'F')
            pdf.setDrawColor(100, 100, 100)
            pdf.setLineWidth(0.5)
            pdf.rect(x - 7.5, y - 7.5, 15, 15)
            
            // Add text with background
            pdf.setFontSize(8)
            pdf.setTextColor(0, 0, 0)
            const textWidth = pdf.getTextWidth(stamp.name)
            const textX = x - textWidth/2
            const textY = y + 8
            
            pdf.setFillColor(255, 255, 255, 0.9)
            pdf.rect(textX - 1, textY - 2, textWidth + 2, 4, 'F')
            pdf.text(stamp.name, textX, textY)
          }
        }
      }
    }

    // Add footer
    pdf.setFontSize(10)
    pdf.setTextColor(100, 100, 100)
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, 20, pdfHeight - 10)

    // Convert to buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="passport-page-${pageNumber}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating PDF:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
