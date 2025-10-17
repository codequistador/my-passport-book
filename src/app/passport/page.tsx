"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Download, Plus, Trash2 } from "lucide-react"

interface Stamp {
  id: string
  name: string
  description: string | null
  imageUrl: string
}

interface PlacedStamp {
  id: string
  stampId: string
  x: number
  y: number
  rotation: number
  scale: number
}

interface BackgroundImage {
  id: string
  name: string
  description: string | null
  imageUrl: string
  backgroundSize: string
  backgroundPosition: string
}

export default function PassportPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [availableStamps, setAvailableStamps] = useState<Stamp[]>([])
  const [placedStamps, setPlacedStamps] = useState<PlacedStamp[]>([])
  const [selectedStamp, setSelectedStamp] = useState<Stamp | null>(null)
  const [isPlacing, setIsPlacing] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [backgroundImage, setBackgroundImage] = useState<BackgroundImage | null>(null)
  const [draggedStamp, setDraggedStamp] = useState<PlacedStamp | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null)

  useEffect(() => {
    if (status === "loading") return
    
    if (!session) {
      router.push("/auth/signin")
      return
    }
    
    fetchStamps()
    fetchPassportPage()
    fetchBackgroundImage()
  }, [session, status, router, currentPage])

  const fetchStamps = async () => {
    try {
      const response = await fetch("/api/stamps")
      if (response.ok) {
        const data = await response.json()
        setAvailableStamps(data)
      }
    } catch (error) {
      console.error("Failed to fetch stamps:", error)
    }
  }

  const fetchPassportPage = async () => {
    try {
      const response = await fetch(`/api/passport/page/${currentPage}`)
      if (response.ok) {
        const data = await response.json()
        setPlacedStamps(data.stamps || [])
      }
    } catch (error) {
      console.error("Failed to fetch passport page:", error)
    }
  }

  const fetchBackgroundImage = async () => {
    try {
      const response = await fetch("/api/background")
      if (response.ok) {
        const data = await response.json()
        setBackgroundImage(data)
        
        // Load the image to get its dimensions
        if (data.imageUrl) {
          const img = new Image()
          img.onload = () => {
            setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight })
          }
          img.src = data.imageUrl
        }
      }
    } catch (error) {
      console.error("Failed to fetch background image:", error)
    }
  }

  const handlePassportClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedStamp || !isPlacing || isDragging) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    const newPlacedStamp: PlacedStamp = {
      id: Date.now().toString(),
      stampId: selectedStamp.id,
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y)),
      rotation: Math.random() * 30 - 15, // Random rotation between -15 and 15 degrees
      scale: 0.8 + Math.random() * 0.4, // Random scale between 0.8 and 1.2
    }

    setPlacedStamps(prev => [...prev, newPlacedStamp])
    setIsPlacing(false)
    setSelectedStamp(null)
  }

  const handleDragStart = (e: React.DragEvent, placedStamp: PlacedStamp) => {
    setDraggedStamp(placedStamp)
    setIsDragging(true)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragEnd = () => {
    setDraggedStamp(null)
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    
    if (!draggedStamp) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    const updatedStamp = {
      ...draggedStamp,
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y))
    }

    setPlacedStamps(prev => 
      prev.map(stamp => 
        stamp.id === draggedStamp.id ? updatedStamp : stamp
      )
    )

    setDraggedStamp(null)
    setIsDragging(false)
  }

  const handleRemoveStamp = (stampId: string) => {
    setPlacedStamps(prev => prev.filter(stamp => stamp.id !== stampId))
  }

  const savePassportPage = async () => {
    try {
      const response = await fetch(`/api/passport/page/${currentPage}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ stamps: placedStamps }),
      })

      if (response.ok) {
        alert("Passport page saved!")
      } else {
        alert("Failed to save passport page")
      }
    } catch (error) {
      console.error("Failed to save passport page:", error)
      alert("Failed to save passport page")
    }
  }

  const generatePDF = async () => {
    try {
      const response = await fetch("/api/passport/pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ page: currentPage }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `passport-page-${currentPage}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        alert("Failed to generate PDF")
      }
    } catch (error) {
      console.error("Failed to generate PDF:", error)
      alert("Failed to generate PDF")
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Passport Book</h1>
          <p className="text-gray-600 mt-2">Place stamps on your passport pages</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Available Stamps */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Available Stamps
              </h2>
              <div className="space-y-3">
                {availableStamps.map((stamp) => (
                  <div
                    key={stamp.id}
                    className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedStamp?.id === stamp.id
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => {
                      setSelectedStamp(stamp)
                      setIsPlacing(true)
                    }}
                  >
                    <div className="aspect-square bg-gray-100 rounded mb-2 overflow-hidden">
                      <img
                        src={stamp.imageUrl}
                        alt={stamp.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="font-medium text-sm text-gray-900">{stamp.name}</h3>
                    {stamp.description && (
                      <p className="text-xs text-gray-600">{stamp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Passport Page */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Passport Page {currentPage}
                </h2>
                <div className="flex space-x-2">
                  <button
                    onClick={savePassportPage}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
                  >
                    Save Page
                  </button>
                  <button
                    onClick={generatePDF}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium flex items-center"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Export PDF
                  </button>
                </div>
              </div>

              <div className="flex justify-center mb-4">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="px-4 py-1 text-sm font-medium text-gray-700">
                  Page {currentPage}
                </span>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Next
                </button>
              </div>

              <div className="mb-4 text-center">
                <p className="text-sm text-gray-600">
                  Click on a stamp to select it, then click on the passport page to place it.
                  <br />
                  Drag placed stamps to move them around.
                </p>
              </div>

              <div
                className="relative border-2 border-dashed border-gray-300 rounded-lg cursor-crosshair overflow-hidden mx-auto"
                onClick={handlePassportClick}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                style={{ 
                  width: imageDimensions ? `${Math.min(imageDimensions.width * 0.5, 800)}px` : '600px',
                  height: imageDimensions ? `${Math.min(imageDimensions.height * 0.5, 600)}px` : '400px',
                  backgroundImage: backgroundImage ? `url(${backgroundImage.imageUrl})` : 'linear-gradient(to bottom right, #dbeafe, #e0e7ff)',
                  backgroundSize: backgroundImage?.backgroundSize || 'cover',
                  backgroundPosition: backgroundImage?.backgroundPosition || 'center',
                  backgroundRepeat: 'no-repeat'
                }}
              >
                {isPlacing && (
                  <div className="absolute inset-0 bg-blue-200 bg-opacity-30 flex items-center justify-center">
                    <div className="bg-white px-4 py-2 rounded-lg shadow-lg">
                      <p className="text-sm font-medium text-gray-900">
                        Click to place {selectedStamp?.name}
                      </p>
                    </div>
                  </div>
                )}

                {placedStamps.map((placedStamp) => {
                  const stamp = availableStamps.find(s => s.id === placedStamp.stampId)
                  if (!stamp) return null

                  return (
                    <div
                      key={placedStamp.id}
                      className={`absolute group ${isDragging && draggedStamp?.id === placedStamp.id ? 'opacity-50 cursor-grabbing' : 'cursor-grab'}`}
                      style={{
                        left: `${placedStamp.x}%`,
                        top: `${placedStamp.y}%`,
                        transform: `translate(-50%, -50%) rotate(${placedStamp.rotation}deg) scale(${placedStamp.scale})`,
                      }}
                      draggable
                      onDragStart={(e) => handleDragStart(e, placedStamp)}
                      onDragEnd={handleDragEnd}
                    >
                      <div className="relative">
                        <img
                          src={stamp.imageUrl}
                          alt={stamp.name}
                          className="w-16 h-16 object-cover rounded-lg shadow-lg"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveStamp(placedStamp.id)
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
