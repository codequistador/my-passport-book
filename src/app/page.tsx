"use client"

import { useSession } from "next-auth/react"
import Link from "next/link"
import { BookOpen, Upload, Download } from "lucide-react"

export default function Home() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              My Passport Book
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-indigo-100">
              Collect virtual stamps from around the world in your digital passport
            </p>
            {session ? (
              <div className="space-x-4">
                <Link
                  href="/passport"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-gray-50 transition-colors"
                >
                  <BookOpen className="mr-2 h-5 w-5" />
                  View My Passport
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center px-6 py-3 border border-white text-base font-medium rounded-md text-white hover:bg-white hover:text-indigo-600 transition-colors"
                  >
                    <Upload className="mr-2 h-5 w-5" />
                    Admin Panel
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-x-4">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-gray-50 transition-colors"
                >
                  Get Started
                </Link>
                <Link
                  href="/auth/signin"
                  className="inline-flex items-center px-6 py-3 border border-white text-base font-medium rounded-md text-white hover:bg-white hover:text-indigo-600 transition-colors"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Features
            </h2>
            <p className="text-lg text-gray-600">
              Everything you need to create and manage your virtual passport collection
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-indigo-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <BookOpen className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Digital Passport
              </h3>
              <p className="text-gray-600">
                Create your own virtual passport book and place stamps wherever you want
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Upload className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Stamp Collection
              </h3>
              <p className="text-gray-600">
                Admins can upload beautiful stamp images for users to collect
              </p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Download className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                PDF Export
              </h3>
              <p className="text-gray-600">
                Print your passport book as a beautiful PDF to keep forever
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Demo Section */}
      {!session && (
        <div className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Ready to Start Collecting?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join thousands of users creating their virtual passport collections
            </p>
            <Link
              href="/auth/signup"
              className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              Create Your Account
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}