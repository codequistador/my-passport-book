"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Upload, X, Image as ImageIcon, Users, Crown, User, Palette, Settings, Trash2, Check } from "lucide-react"

interface Stamp {
  id: string
  name: string
  description: string | null
  imageUrl: string
  createdAt: string
}

interface User {
  id: string
  name: string | null
  email: string
  role: "USER" | "ADMIN"
  createdAt: string
}

interface BackgroundImage {
  id: string
  name: string
  description: string | null
  imageUrl: string
  isActive: boolean
  backgroundSize: string
  backgroundPosition: string
  createdAt: string
}

export default function AdminPanel() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stamps, setStamps] = useState<Stamp[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [backgroundImages, setBackgroundImages] = useState<BackgroundImage[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [activeTab, setActiveTab] = useState<"stamps" | "users" | "backgrounds">("stamps")
  const [uploadForm, setUploadForm] = useState({
    name: "",
    description: "",
    file: null as File | null,
  })
  const [backgroundUploadForm, setBackgroundUploadForm] = useState({
    name: "",
    description: "",
    file: null as File | null,
    backgroundSize: "cover",
    backgroundPosition: "center",
  })

  useEffect(() => {
    if (status === "loading") return
    
    if (!session || session.user.role !== "ADMIN") {
      router.push("/")
      return
    }
    
    fetchStamps()
    fetchUsers()
    fetchBackgroundImages()
  }, [session, status, router])

  const fetchStamps = async () => {
    try {
      const response = await fetch("/api/admin/stamps")
      if (response.ok) {
        const data = await response.json()
        setStamps(data)
      }
    } catch (error) {
      console.error("Failed to fetch stamps:", error)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users")
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error("Failed to fetch users:", error)
    }
  }

  const fetchBackgroundImages = async () => {
    try {
      const response = await fetch("/api/admin/backgrounds")
      if (response.ok) {
        const data = await response.json()
        setBackgroundImages(data)
      }
    } catch (error) {
      console.error("Failed to fetch background images:", error)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file (JPG or PNG)")
        return
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB")
        return
      }
      
      setUploadForm(prev => ({ ...prev, file }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!uploadForm.name || !uploadForm.file) {
      alert("Please fill in all required fields")
      return
    }

    setIsUploading(true)
    
    try {
      const formData = new FormData()
      formData.append("name", uploadForm.name)
      formData.append("description", uploadForm.description)
      formData.append("file", uploadForm.file)

      const response = await fetch("/api/admin/stamps", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        setUploadForm({ name: "", description: "", file: null })
        fetchStamps()
        alert("Stamp uploaded successfully!")
      } else {
        const error = await response.json()
        alert(error.error || "Failed to upload stamp")
      }
    } catch (error) {
      console.error("Upload error:", error)
      alert("Failed to upload stamp")
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteStamp = async (stampId: string) => {
    if (!confirm("Are you sure you want to delete this stamp?")) return

    try {
      const response = await fetch(`/api/admin/stamps/${stampId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchStamps()
        alert("Stamp deleted successfully!")
      } else {
        alert("Failed to delete stamp")
      }
    } catch (error) {
      console.error("Delete error:", error)
      alert("Failed to delete stamp")
    }
  }

  const handleUpdateUserRole = async (userId: string, newRole: "USER" | "ADMIN") => {
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          role: newRole,
        }),
      })

      if (response.ok) {
        fetchUsers()
        alert("User role updated successfully!")
      } else {
        const error = await response.json()
        alert(error.error || "Failed to update user role")
      }
    } catch (error) {
      console.error("Update role error:", error)
      alert("Failed to update user role")
    }
  }

  const handleBackgroundFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file (JPG or PNG)")
        return
      }
      
      // Validate file size (10MB max for backgrounds)
      if (file.size > 10 * 1024 * 1024) {
        alert("File size must be less than 10MB")
        return
      }
      
      setBackgroundUploadForm(prev => ({ ...prev, file }))
    }
  }

  const handleBackgroundSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!backgroundUploadForm.name || !backgroundUploadForm.file) {
      alert("Please fill in all required fields")
      return
    }

    setIsUploading(true)
    
    try {
      const formData = new FormData()
      formData.append("name", backgroundUploadForm.name)
      formData.append("description", backgroundUploadForm.description)
      formData.append("file", backgroundUploadForm.file)
      formData.append("backgroundSize", backgroundUploadForm.backgroundSize)
      formData.append("backgroundPosition", backgroundUploadForm.backgroundPosition)

      const response = await fetch("/api/admin/backgrounds", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        setBackgroundUploadForm({ 
          name: "", 
          description: "", 
          file: null, 
          backgroundSize: "cover", 
          backgroundPosition: "center" 
        })
        fetchBackgroundImages()
        alert("Background image uploaded successfully!")
      } else {
        const error = await response.json()
        alert(error.error || "Failed to upload background image")
      }
    } catch (error) {
      console.error("Upload error:", error)
      alert("Failed to upload background image")
    } finally {
      setIsUploading(false)
    }
  }

  const handleActivateBackground = async (backgroundId: string) => {
    try {
      const response = await fetch(`/api/admin/backgrounds/${backgroundId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "activate" }),
      })

      if (response.ok) {
        fetchBackgroundImages()
        alert("Background activated successfully!")
      } else {
        alert("Failed to activate background")
      }
    } catch (error) {
      console.error("Activate error:", error)
      alert("Failed to activate background")
    }
  }

  const handleDeleteBackground = async (backgroundId: string) => {
    if (!confirm("Are you sure you want to delete this background image?")) return

    try {
      const response = await fetch(`/api/admin/backgrounds/${backgroundId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchBackgroundImages()
        alert("Background image deleted successfully!")
      } else {
        alert("Failed to delete background image")
      }
    } catch (error) {
      console.error("Delete error:", error)
      alert("Failed to delete background image")
    }
  }

  const handleUpdateBackgroundSettings = async (backgroundId: string, backgroundSize: string, backgroundPosition: string) => {
    try {
      const response = await fetch(`/api/admin/backgrounds/${backgroundId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          action: "updateSettings",
          backgroundSize,
          backgroundPosition
        }),
      })

      if (response.ok) {
        fetchBackgroundImages()
        alert("Background settings updated successfully!")
      } else {
        alert("Failed to update background settings")
      }
    } catch (error) {
      console.error("Update settings error:", error)
      alert("Failed to update background settings")
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    )
  }

  if (!session || session.user.role !== "ADMIN") {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-600 mt-2">Manage stamps and users for the passport book</p>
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
                <Upload className="h-4 w-4 inline mr-2" />
                Stamps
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
                Users
              </button>
              <button
                onClick={() => setActiveTab("backgrounds")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "backgrounds"
                    ? "border-indigo-500 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Palette className="h-4 w-4 inline mr-2" />
                Backgrounds
              </button>
            </nav>
          </div>
        </div>

        {/* Stamps Tab Content */}
        {activeTab === "stamps" && (
          <>
            {/* Upload Form */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Upload New Stamp
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Stamp Name *
              </label>
              <input
                type="text"
                id="name"
                value={uploadForm.name}
                onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter stamp name"
                required
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="description"
                value={uploadForm.description}
                onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter stamp description"
                rows={3}
              />
            </div>

            <div>
              <label htmlFor="file" className="block text-sm font-medium text-gray-700">
                Stamp Image (JPG/PNG) *
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  {uploadForm.file ? (
                    <div className="flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-gray-400" />
                      <span className="ml-2 text-sm text-gray-600">{uploadForm.file.name}</span>
                      <button
                        type="button"
                        onClick={() => setUploadForm(prev => ({ ...prev, file: null }))}
                        className="ml-2 text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="file"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                        >
                          <span>Upload a file</span>
                          <input
                            id="file"
                            name="file"
                            type="file"
                            accept="image/jpeg,image/png"
                            className="sr-only"
                            onChange={handleFileChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isUploading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isUploading ? "Uploading..." : "Upload Stamp"}
            </button>
          </form>
        </div>

        {/* Existing Stamps */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Existing Stamps</h2>
          </div>
          <div className="p-6">
            {stamps.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No stamps uploaded yet</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stamps.map((stamp) => (
                  <div key={stamp.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="aspect-square mb-4 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={stamp.imageUrl}
                        alt={stamp.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{stamp.name}</h3>
                    {stamp.description && (
                      <p className="text-sm text-gray-600 mb-3">{stamp.description}</p>
                    )}
                    <p className="text-xs text-gray-500 mb-3">
                      Uploaded: {new Date(stamp.createdAt).toLocaleDateString()}
                    </p>
                    <button
                      onClick={() => handleDeleteStamp(stamp.id)}
                      className="w-full py-2 px-3 border border-red-300 text-red-700 rounded-md hover:bg-red-50 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
            </div>
          </>
        )}

        {/* Users Tab Content */}
        {activeTab === "users" && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
              <p className="text-sm text-gray-600 mt-1">Manage user roles and permissions</p>
            </div>
            <div className="p-6">
              {users.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No users found</p>
              ) : (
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
                      {users.map((user) => (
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
                                  {user.name || "No name"}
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
                            {user.id !== session?.user?.id && (
                              <div className="flex space-x-2">
                                {user.role === "USER" ? (
                                  <button
                                    onClick={() => handleUpdateUserRole(user.id, "ADMIN")}
                                    className="text-purple-600 hover:text-purple-900 text-sm font-medium"
                                  >
                                    Make Admin
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleUpdateUserRole(user.id, "USER")}
                                    className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                                  >
                                    Remove Admin
                                  </button>
                                )}
                              </div>
                            )}
                            {user.id === session?.user?.id && (
                              <span className="text-gray-400 text-sm">Current User</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Backgrounds Tab Content */}
        {activeTab === "backgrounds" && (
          <>
            {/* Upload Background Form */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Upload New Background Image
              </h2>
              <form onSubmit={handleBackgroundSubmit} className="space-y-4">
                <div>
                  <label htmlFor="backgroundName" className="block text-sm font-medium text-gray-700">
                    Background Name *
                  </label>
                  <input
                    type="text"
                    id="backgroundName"
                    value={backgroundUploadForm.name}
                    onChange={(e) => setBackgroundUploadForm(prev => ({ ...prev, name: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter background name"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="backgroundDescription" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    id="backgroundDescription"
                    value={backgroundUploadForm.description}
                    onChange={(e) => setBackgroundUploadForm(prev => ({ ...prev, description: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter background description"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="backgroundSize" className="block text-sm font-medium text-gray-700">
                      Background Size
                    </label>
                    <select
                      id="backgroundSize"
                      value={backgroundUploadForm.backgroundSize}
                      onChange={(e) => setBackgroundUploadForm(prev => ({ ...prev, backgroundSize: e.target.value }))}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="cover">Cover (fill entire area)</option>
                      <option value="contain">Contain (fit within area)</option>
                      <option value="fill">Fill (stretch to fit)</option>
                      <option value="scale-down">Scale Down (smaller of cover/contain)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="backgroundPosition" className="block text-sm font-medium text-gray-700">
                      Background Position
                    </label>
                    <select
                      id="backgroundPosition"
                      value={backgroundUploadForm.backgroundPosition}
                      onChange={(e) => setBackgroundUploadForm(prev => ({ ...prev, backgroundPosition: e.target.value }))}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="center">Center</option>
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                      <option value="top left">Top Left</option>
                      <option value="top right">Top Right</option>
                      <option value="bottom left">Bottom Left</option>
                      <option value="bottom right">Bottom Right</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="backgroundFile" className="block text-sm font-medium text-gray-700">
                    Background Image (JPG/PNG) *
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      {backgroundUploadForm.file ? (
                        <div className="flex items-center justify-center">
                          <ImageIcon className="h-12 w-12 text-gray-400" />
                          <span className="ml-2 text-sm text-gray-600">{backgroundUploadForm.file.name}</span>
                          <button
                            type="button"
                            onClick={() => setBackgroundUploadForm(prev => ({ ...prev, file: null }))}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <Upload className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="flex text-sm text-gray-600">
                            <label
                              htmlFor="backgroundFile"
                              className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                            >
                              <span>Upload a file</span>
                              <input
                                id="backgroundFile"
                                name="backgroundFile"
                                type="file"
                                accept="image/jpeg,image/png"
                                className="sr-only"
                                onChange={handleBackgroundFileChange}
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isUploading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {isUploading ? "Uploading..." : "Upload Background"}
                </button>
              </form>
            </div>

            {/* Existing Background Images */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Background Images</h2>
                <p className="text-sm text-gray-600 mt-1">Manage background images for passport pages</p>
              </div>
              <div className="p-6">
                {backgroundImages.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No background images uploaded yet</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {backgroundImages.map((background) => (
                      <div key={background.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="aspect-[3/4] mb-4 bg-gray-100 rounded-lg overflow-hidden">
                          <img
                            src={background.imageUrl}
                            alt={background.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2">{background.name}</h3>
                        {background.description && (
                          <p className="text-sm text-gray-600 mb-3">{background.description}</p>
                        )}
                        <div className="text-xs text-gray-500 mb-3">
                          <p>Size: {background.backgroundSize}</p>
                          <p>Position: {background.backgroundPosition}</p>
                          <p>Uploaded: {new Date(background.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex space-x-2 mb-3">
                          {!background.isActive && (
                            <button
                              onClick={() => handleActivateBackground(background.id)}
                              className="flex-1 py-2 px-3 border border-green-300 text-green-700 rounded-md hover:bg-green-50 text-sm font-medium flex items-center justify-center"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Activate
                            </button>
                          )}
                          {background.isActive && (
                            <span className="flex-1 py-2 px-3 bg-green-100 text-green-800 rounded-md text-sm font-medium text-center">
                              Active
                            </span>
                          )}
                          <button
                            onClick={() => handleDeleteBackground(background.id)}
                            className="flex-1 py-2 px-3 border border-red-300 text-red-700 rounded-md hover:bg-red-50 text-sm font-medium flex items-center justify-center"
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </button>
                        </div>
                        
                        {/* Settings Dropdown */}
                        <div className="space-y-2">
                          <div className="flex space-x-2">
                            <select
                              value={background.backgroundSize}
                              onChange={(e) => handleUpdateBackgroundSettings(background.id, e.target.value, background.backgroundPosition)}
                              className="flex-1 text-xs px-2 py-1 border border-gray-300 rounded"
                            >
                              <option value="cover">Cover</option>
                              <option value="contain">Contain</option>
                              <option value="fill">Fill</option>
                              <option value="scale-down">Scale Down</option>
                            </select>
                            <select
                              value={background.backgroundPosition}
                              onChange={(e) => handleUpdateBackgroundSettings(background.id, background.backgroundSize, e.target.value)}
                              className="flex-1 text-xs px-2 py-1 border border-gray-300 rounded"
                            >
                              <option value="center">Center</option>
                              <option value="top">Top</option>
                              <option value="bottom">Bottom</option>
                              <option value="left">Left</option>
                              <option value="right">Right</option>
                              <option value="top left">Top Left</option>
                              <option value="top right">Top Right</option>
                              <option value="bottom left">Bottom Left</option>
                              <option value="bottom right">Bottom Right</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
