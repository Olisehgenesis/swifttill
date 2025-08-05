'use client'

import { useEffect, useState } from 'react'
import { getUserSession } from '@/app/lib/utils'

export default function HomePage() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is authenticated
    const session = getUserSession()
    
    if (session && session.user) {
      // User is authenticated, redirect to dashboard
      window.location.href = '/dashboard'
    } else {
      // User is not authenticated, redirect to login
      window.location.href = '/login'
    }
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mx-auto mb-4"></div>
        <p className="text-slate-600">Loading...</p>
      </div>
    </div>
  )
}
