import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return supabaseUrl && supabaseAnonKey
}

// User types - simplified to match actual Supabase schema
export interface LocalUser {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  role: string
  password_hash: string
}

// Save user to Supabase
export async function saveUserToSupabase(user: any, password?: string) {
  try {
    // Check if Supabase is configured
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured, falling back to localStorage')
      // Fallback to localStorage for now
      if (password) {
        localStorage.setItem(`password_${user.email}`, password)
      }
      localStorage.setItem(`user_${user.email}`, JSON.stringify(user))
      return user
    }

    // In a real app, you'd hash the password here
    // For now, we'll store it as-is (NOT recommended for production)
    const userData: LocalUser = {
      id: user.id,
      email: user.email,
      first_name: user.firstName,
      last_name: user.lastName,
      role: user.role || 'CUSTOMER',
      password_hash: password || '' // In production, hash this!
    }

    console.log('User data to save to Supabase:', userData)

    // Validate required fields
    if (!user.id || !user.email) {
      console.error('Missing required user data:', { id: user.id, email: user.email })
      throw new Error('Missing required user data (id or email)')
    }

    console.log('Saving user to Supabase:', { 
      email: user.email, 
      id: user.id,
      user: user 
    })

    const { data, error } = await supabase
      .from('users')
      .upsert(userData, { onConflict: 'id' })

    if (error) {
      console.error('Supabase error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      })
      
      // If Supabase fails, fall back to localStorage
      console.warn('Supabase save failed, falling back to localStorage')
      if (password) {
        localStorage.setItem(`password_${user.email}`, password)
      }
      localStorage.setItem(`user_${user.email}`, JSON.stringify(user))
      return user
    }

    console.log('User saved successfully to Supabase')
    return data
  } catch (error) {
    console.error('Error saving user to Supabase:', error)
    
    // Fall back to localStorage on any error
    console.warn('Falling back to localStorage due to error')
    if (password) {
      localStorage.setItem(`password_${user.email}`, password)
    }
    localStorage.setItem(`user_${user.email}`, JSON.stringify(user))
    return user
  }
}

// Get user from Supabase by email
export async function getUserFromSupabase(email: string) {
  try {
    // Check if Supabase is configured
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured, checking localStorage')
      const userData = localStorage.getItem(`user_${email}`)
      const storedPassword = localStorage.getItem(`password_${email}`)
      console.log('🔍 DEBUG: Stored password for', email, ':', storedPassword)
      return userData ? JSON.parse(userData) : null
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (error) {
      console.error('Supabase error:', error)
      if (error.code === 'PGRST116') {
        // No rows returned - user doesn't exist
        console.log('No user found in Supabase, returning null')
        return null
      } else if (error.code === 'PGRST204') {
        // Table doesn't exist or column not found
        console.warn('Supabase table/column issue, falling back to localStorage')
        const userData = localStorage.getItem(`user_${email}`)
        const storedPassword = localStorage.getItem(`password_${email}`)
        console.log('localStorage fallback result:', userData)
        console.log('🔍 DEBUG: Stored password for', email, ':', storedPassword)
        return userData ? JSON.parse(userData) : null
      } else {
        // Other error, fall back to localStorage
        console.warn('Supabase error, falling back to localStorage')
        const userData = localStorage.getItem(`user_${email}`)
        const storedPassword = localStorage.getItem(`password_${email}`)
        console.log('localStorage fallback result:', userData)
        console.log('🔍 DEBUG: Stored password for', email, ':', storedPassword)
        return userData ? JSON.parse(userData) : null
      }
    }

    return data
  } catch (error) {
    console.error('Error fetching user from Supabase:', error)
    // Fall back to localStorage on any error
    console.warn('Falling back to localStorage due to error')
    const userData = localStorage.getItem(`user_${email}`)
    const storedPassword = localStorage.getItem(`password_${email}`)
    console.log('🔍 DEBUG: Stored password for', email, ':', storedPassword)
    return userData ? JSON.parse(userData) : null
  }
}

// Verify password
export async function verifyPassword(email: string, password: string) {
  try {
    // Check if Supabase is configured
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured, checking localStorage')
      const storedPassword = localStorage.getItem(`password_${email}`)
      console.log('🔍 DEBUG: Password verification - stored:', storedPassword, 'input:', password)
      return storedPassword === password
    }

    const user = await getUserFromSupabase(email)
    
    if (!user) {
      return false
    }

    // In production, you'd hash the password and compare hashes
    // For now, we're doing plain text comparison (NOT secure!)
    return user.password_hash === password
  } catch (error) {
    console.error('Error verifying password:', error)
    // Fall back to localStorage on error
    console.warn('Falling back to localStorage for password verification')
    const storedPassword = localStorage.getItem(`password_${email}`)
    console.log('🔍 DEBUG: Password verification (fallback) - stored:', storedPassword, 'input:', password)
    return storedPassword === password
  }
}

// Update user password in Supabase
export async function updateUserPasswordInSupabase(email: string, password: string) {
  try {
    // Check if Supabase is configured
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured, updating localStorage')
      localStorage.setItem(`password_${email}`, password)
      return true
    }

    const { error } = await supabase
      .from('users')
      .update({ password_hash: password })
      .eq('email', email)

    if (error) {
      console.error('Error updating password in Supabase:', error)
      // Fall back to localStorage
      localStorage.setItem(`password_${email}`, password)
      return true
    }

    console.log('Password updated successfully in Supabase')
    return true
  } catch (error) {
    console.error('Error updating password:', error)
    // Fall back to localStorage
    localStorage.setItem(`password_${email}`, password)
    return true
  }
}

// Update user in Supabase
export async function updateUserInSupabase(userId: string, updates: Partial<LocalUser>) {
  try {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)

    if (error) {
      console.error('Error updating user in Supabase:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error updating user in Supabase:', error)
    throw error
  }
} 