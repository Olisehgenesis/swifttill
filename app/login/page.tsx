'use client'

import { useState } from 'react'
import { Eye, EyeOff, Mail, User, ArrowRight, UserPlus, ArrowLeft, Lock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { Input } from '@/app/components/ui/Input'
import { setUserSession, isValidEmail, createUser, setApiToken, apiRequestWithKey } from '@/app/lib/utils'
import { saveUserToSupabase, verifyPassword, getUserFromSupabase, updateUserPasswordInSupabase } from '@/app/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSignUp, setShowSignUp] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [existingUser, setExistingUser] = useState<any>(null)

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email.trim()) {
      setError('Please enter your email address')
      return
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      // First, check if user exists in Supabase (local auth)
      const localUser = await getUserFromSupabase(email)
      console.log('🔍 DEBUG: Local user check result:', localUser)
      
      if (localUser && localUser.password_hash) {
        console.log('🔍 DEBUG: User exists in Supabase with password, showing password form')
        // User exists in Supabase with password, show password form
        setExistingUser(localUser)
        setShowPassword(true)
        setShowSignUp(false)
      } else {
        console.log('🔍 DEBUG: User not found in Supabase, showing signup form')
        // User doesn't exist in Supabase, show signup form
        setShowSignUp(true)
        setShowPassword(false)
        setExistingUser(null)
        setFirstName(email.split('@')[0]) // Pre-fill with email prefix
      }
    } catch (error) {
      console.error('Email check failed:', error)
      setError('Failed to check email. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!password.trim()) {
      setError('Please enter your password')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      // Verify password against Supabase
      const isValid = await verifyPassword(email, password)
      
      if (isValid) {
        // Generate API token for the user
        let apiToken: string
        try {
          const tokenResponse = await apiRequestWithKey('/tokens', {
            method: 'POST',
            body: JSON.stringify({
              description: `Token for ${existingUser.email}`
            })
          })
          apiToken = tokenResponse.token
        } catch (error) {
          console.error('Failed to generate API token:', error)
          // Fallback to user ID as token
          apiToken = existingUser.id || existingUser.email || 'default-token'
        }
        
        // Password correct, proceed to dashboard
        setUserSession({
          user: existingUser,
          email,
          authenticatedAt: new Date().toISOString()
        })
        
        // Set API token for authenticated requests
        setApiToken(apiToken)
        
        window.location.href = '/dashboard'
      } else {
        setError('Incorrect password. Please try again.')
      }
    } catch (error) {
      console.error('Password verification failed:', error)
      setError('Failed to verify password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter your first and last name')
      return
    }

    if (!password.trim()) {
      setError('Please enter a password')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (!confirmPassword.trim()) {
      setError('Please confirm your password')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      // Create new user in Rapyd API
      const userToSave = await createUser({
        email,
        firstName: firstName.trim(),
        lastName: lastName.trim()
      })
      console.log('🔍 DEBUG: User created in Rapyd API:', userToSave)
      
      // Save user to Supabase (without password first)
      await saveUserToSupabase(userToSave)
      
      // Then update with password
      await updateUserPasswordInSupabase(email, password)
      
      // Generate API token for the user
      let apiToken: string
      try {
        const tokenResponse = await apiRequestWithKey('/tokens', {
          method: 'POST',
          body: JSON.stringify({
            description: `Token for ${userToSave.email}`
          })
        })
        apiToken = tokenResponse.token
      } catch (error) {
        console.error('Failed to generate API token:', error)
        // Fallback to user ID as token
        apiToken = userToSave.id || userToSave.email || 'default-token'
      }
      
      // Save user session
      setUserSession({
        user: userToSave,
        email,
        authenticatedAt: new Date().toISOString()
      })
      
      // Set API token for authenticated requests
      setApiToken(apiToken)
      
      // Redirect to dashboard
      window.location.href = '/dashboard'
    } catch (error) {
      console.error('Sign up failed:', error)
      setError('Failed to create account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const goBackToEmail = () => {
    setShowSignUp(false)
    setExistingUser(null)
    setPassword('')
    setConfirmPassword('')
    setError(null)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">SwiftTill</h1>
          <p className="text-slate-600">Business Payment App</p>
        </div>

        {/* Login/Sign Up Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {showSignUp ? 'Create Account' : existingUser ? 'Enter Password' : 'Sign In'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!showSignUp && !existingUser ? (
              // Email Input Form
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Input
                      type="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  loading={loading}
                >
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Continue
                </Button>
              </form>
            ) : existingUser ? (
              // Password Form for Existing User
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="flex items-center mb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={goBackToEmail}
                    className="p-0 h-auto"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                  <span className="text-sm text-slate-600 ml-2">
                    Signing in as {email}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-slate-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  loading={loading}
                >
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              </form>
            ) : (
              // Sign Up Form
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="flex items-center mb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={goBackToEmail}
                    className="p-0 h-auto"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                  <span className="text-sm text-slate-600 ml-2">
                    Creating account for {email}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      First Name
                    </label>
                    <Input
                      type="text"
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Last Name
                    </label>
                    <Input
                      type="text"
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                      required
                    />
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-slate-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Must be at least 6 characters long
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10 pr-10"
                      required
                    />
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  loading={loading}
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Create Account
                </Button>
              </form>
            )}

            <div className="mt-6 text-center">
              <p className="text-sm text-slate-600">
                {existingUser 
                  ? 'Enter your password to access your account'
                  : showSignUp 
                    ? 'Enter your details to create your account'
                    : 'Enter your email to sign in or create a new account'
                }
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Help */}
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            {existingUser 
              ? 'Your password is stored locally and secures access to your SwiftTill account.'
              : showSignUp 
                ? 'Your account will be created and you can start using SwiftTill immediately.'
                : 'Your email is used to authenticate with the SwiftTill platform. If you don\'t have an account, one will be created automatically.'
            }
          </p>
        </div>
      </div>
    </div>
  )
} 