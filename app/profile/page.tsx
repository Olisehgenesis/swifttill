'use client'

import { useState, useEffect } from 'react'
import { 
  User, 
  Settings, 
  LogOut,
  Edit,
  Save,
  X
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { Input } from '@/app/components/ui/Input'
import { BottomNavigation } from '@/app/components/layout/BottomNavigation'
import { getUserSession, removeUserSession, apiRequest } from '@/app/lib/utils'

interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
  paymentIdentifier: string
  publicKey: string
  imageUrl?: string
  enabledPay?: boolean
  businessId?: string
  createdAt: string
  updatedAt: string
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    loadProfileData()
  }, [])

  const loadProfileData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Get user from session
      const session = getUserSession()
      if (session && session.user) {
        setUser(session.user)
      } else {
        setError('No user session found')
      }
    } catch (error) {
      console.error('Error loading profile data:', error)
      setError('Failed to load profile data')
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    removeUserSession()
    window.location.href = '/login'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse">
            <div className="h-32 bg-slate-200 rounded mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
        <BottomNavigation userRole="EMPLOYEE" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={loadProfileData}>Retry</Button>
          </div>
        </div>
        <BottomNavigation userRole="EMPLOYEE" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-8">
            <p className="text-slate-600 mb-4">User data not available</p>
            <Button onClick={loadProfileData}>Retry</Button>
          </div>
        </div>
        <BottomNavigation userRole="EMPLOYEE" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
          <p className="text-slate-600">Manage your account and settings</p>
        </div>

        {/* User Info */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Personal Information</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(!editing)}
              >
                {editing ? <X className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mr-4">
                  {user.imageUrl ? (
                    <img src={user.imageUrl} alt="Profile" className="w-16 h-16 rounded-full" />
                  ) : (
                    <User className="h-8 w-8 text-slate-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-slate-900">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-sm text-slate-600">{user.email}</p>
                  <p className="text-xs text-slate-500 capitalize">{user.role.toLowerCase()}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-slate-700">Payment Identifier</p>
                  <p className="text-sm text-slate-600 font-mono">{user.paymentIdentifier}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-slate-700">Account Created</p>
                  <p className="text-sm text-slate-600">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => window.location.href = '/settings/notifications'}
              >
                <Settings className="h-4 w-4 mr-3" />
                Notification Settings
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => window.location.href = '/settings/security'}
              >
                <User className="h-4 w-4 mr-3" />
                Security Settings
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => window.location.href = '/settings/bank'}
              >
                <User className="h-4 w-4 mr-3" />
                Bank Account
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Logout */}
        <Card>
          <CardContent className="p-4">
            <Button
              variant="outline"
              className="w-full text-red-600 border-red-200 hover:bg-red-50"
              onClick={logout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
      
      <BottomNavigation userRole={user.role as any} />
    </div>
  )
} 