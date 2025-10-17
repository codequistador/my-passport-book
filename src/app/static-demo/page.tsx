"use client"

import { useState } from "react"
import { BookOpen, Upload, Download, Users, Crown, User } from "lucide-react"

// Mock data for static demo
const mockStamps = [
  {
    id: "1",
    name: "Paris, France",
    description: "Beautiful stamp from the City of Light",
    imageUrl: "https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=200&h=200&fit=crop&crop=center",
    createdAt: "2024-01-15T10:00:00Z"
  },
  {
    id: "2", 
    name: "Tokyo, Japan",
    description: "Cherry blossom stamp from Japan",
    imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=200&h=200&fit=crop&crop=center",
    createdAt: "2024-01-16T10:00:00Z"
  },
  {
    id: "3",
    name: "New York, USA", 
    description: "Big Apple stamp from NYC",
    imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=200&h=200&fit=crop&crop=center",
    createdAt: "2024-01-17T10:00:00Z"
  }
]

const mockUsers = [
  {
    id: "1",
    name: "Demo Admin",
    email: "admin@demo.com",
    role: "ADMIN" as const,
    createdAt: "2024-01-01T10:00:00Z"
  },
  {
    id: "2", 
    name: "Demo User",
    email: "user@demo.com",
    role: "USER" as const,
    createdAt: "2024-01-02T10:00:00Z"
  }
]

interface PlacedStamp {
  id: string
  stampId: string
  x: number
  y: number
  rotation: number
  scale: number
}

export default function StaticDemo() {
  const [placedStamps, setPlacedStamps] = useState<PlacedStamp[]>([])
  const [selectedStamp, setSelectedStamp] = useState<typeof mockStamps[0] | null>(null)
  const [isPlacing, setIsPlacing] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [activeTab, setActiveTab] = useState<"stamps" | "users">("stamps")

  const handlePassportClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedStamp || !isPlacing) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    const newPlacedStamp: PlacedStamp = {
      id: Date.now().toString(),
      stampId: selectedStamp.id,
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y)),
      rotation: Math.random() * 30 - 15,
      scale: 0.8 + Math.random() * 0.4,
    }

    setPlacedStamps(prev => [...prev, newPlacedStamp])
    setIsPlacing(false)
    setSelectedStamp(null)
  }

  const handleRemoveStamp = (stampId: string) => {
    setPlacedStamps(prev => prev.filter(stamp => stamp.id !== stampId))
  }

  const generatePDF = () => {
    alert("PDF generation would work in the full version with a backend!")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-gray-900">
                My Passport Book - Demo
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Static Demo Version</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Passport Book - Demo</h1>
            <p className="text-gray-600 mt-2">
              This is a static demo version. The full version includes authentication, 
              database storage, and file uploads.
            </p>
          </div>

          {/* Tabs */}
          <div className="mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab("stamps")}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "stamps"
                      ? "border-indigo-500 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <BookOpen className="h-4 w-4 inline mr-2" />
                  Passport
                </button>
                <button
                  onClick={() => setActiveTab("users")}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === "users"
                      ? "border-indigo-500 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <Users className="h-4 w-4 inline mr-2" />
                  Admin Panel
                </button>
              </nav>
            </div>
          </div>

          {/* Passport Tab */}
          {activeTab === "stamps" && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Available Stamps */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Available Stamps
                  </h2>
                  <div className="space-y-3">
                    {mockStamps.map((stamp) => (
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
                        <p className="text-xs text-gray-600">{stamp.description}</p>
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
                        onClick={generatePDF}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium flex items-center"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Export PDF (Demo)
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

                  <div
                    className="relative bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-dashed border-gray-300 rounded-lg aspect-[3/4] cursor-crosshair"
                    onClick={handlePassportClick}
                    style={{ minHeight: "600px" }}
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
                      const stamp = mockStamps.find(s => s.id === placedStamp.stampId)
                      if (!stamp) return null

                      return (
                        <div
                          key={placedStamp.id}
                          className="absolute group"
                          style={{
                            left: `${placedStamp.x}%`,
                            top: `${placedStamp.y}%`,
                            transform: `translate(-50%, -50%) rotate(${placedStamp.rotation}deg) scale(${placedStamp.scale})`,
                          }}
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
                              ×
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Admin Panel Tab */}
          {activeTab === "users" && (
            <div className="space-y-8">
              {/* Mock Stamps Management */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Stamps Management (Demo)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mockStamps.map((stamp) => (
                    <div key={stamp.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="aspect-square mb-4 bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={stamp.imageUrl}
                          alt={stamp.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">{stamp.name}</h3>
                      <p className="text-sm text-gray-600 mb-3">{stamp.description}</p>
                      <p className="text-xs text-gray-500 mb-3">
                        Uploaded: {new Date(stamp.createdAt).toLocaleDateString()}
                      </p>
                      <button
                        className="w-full py-2 px-3 border border-red-300 text-red-700 rounded-md hover:bg-red-50 text-sm font-medium"
                        disabled
                      >
                        Delete (Demo)
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mock User Management */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">User Management (Demo)</h2>
                  <p className="text-sm text-gray-600 mt-1">Manage user roles and permissions</p>
                </div>
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            User
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Role
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Joined
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {mockUsers.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10">
                                  <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                    <User className="h-5 w-5 text-gray-600" />
                                  </div>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">
                                    {user.name}
                                  </div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                user.role === "ADMIN" 
                                  ? "bg-purple-100 text-purple-800" 
                                  : "bg-gray-100 text-gray-800"
                              }`}>
                                {user.role === "ADMIN" ? (
                                  <>
                                    <Crown className="h-3 w-3 mr-1" />
                                    Admin
                                  </>
                                ) : (
                                  <>
                                    <User className="h-3 w-3 mr-1" />
                                    User
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <span className="text-gray-400 text-sm">Demo Mode</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
