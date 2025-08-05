import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// API base URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://seal-app-qp9cc.ondigitalocean.app/api/v1'

// API token management for individual users
export const getApiToken = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('apiToken')
    console.log('🔍 DEBUG: getApiToken called, token:', token ? 'SET' : 'NOT SET')
    return token
  }
  return null
}

export const setApiToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('apiToken', token)
  }
}

export const removeApiToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('apiToken')
  }
}

// User session management
export const getUserSession = () => {
  if (typeof window !== 'undefined') {
    const session = localStorage.getItem('userSession')
    return session ? JSON.parse(session) : null
  }
  return null
}

export const setUserSession = (session: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('userSession', JSON.stringify(session))
  }
}

export const removeUserSession = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('userSession')
  }
}

// API request helper for authenticated requests
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = getApiToken()
  
  console.log('🔍 DEBUG: Making API request to:', `/api${endpoint}`)
  console.log('🔍 DEBUG: API token:', token ? 'SET' : 'NOT SET')
  
  // Use local API routes instead of direct external API calls
  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
}

// API request helper for user creation (uses server-side API route)
export async function apiRequestWithKey(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
}

// User authentication functions
export async function createUser(userData: {
  email: string
  firstName: string
  lastName: string
}) {
  return apiRequestWithKey('/users', {
    method: 'POST',
    body: JSON.stringify(userData)
  })
}

export async function authenticateUser(email: string) {
  try {
    // First, try to find the user by email
    const response = await apiRequestWithKey(`/users?email=${encodeURIComponent(email)}`)
    
    // Handle different possible response formats
    if (response && response.users && response.users.length > 0) {
      // Format: { users: [...] }
      return response.users[0]
    } else if (response && response.user) {
      // Format: { user: {...} }
      return response.user
    } else if (response && response.id) {
      // Format: direct user object
      return response
    }
    
    // User doesn't exist, return null
    return null
  } catch (error) {
    console.error('Error checking user existence:', error)
    throw error
  }
}

export async function getUserById(userId: string) {
  try {
    const response = await apiRequestWithKey(`/users/${userId}`)
    
    // Handle different possible response formats
    if (response && response.user) {
      // Format: { user: {...} }
      return response.user
    } else if (response && response.id) {
      // Format: direct user object
      return response
    }
    
    console.log('Unexpected response format for getUserById:', response)
    return null
  } catch (error) {
    console.error('Error fetching user by ID:', error)
    throw error
  }
}

// Format currency
export const formatCurrency = (amount: number, currency: string = 'LZAR') => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: currency === 'LZAR' ? 'ZAR' : currency,
  }).format(amount)
}

// Format date
export const formatDate = (date: string | Date) => {
  return new Intl.DateTimeFormat('en-ZA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

// User role types
export type UserRole = 'ADMIN' | 'MEMBER' | 'CUSTOMER'

// Transaction types
export type TransactionType = 'MINT' | 'TRANSFER' | 'REDEEM' | 'CHARGE'

// Transaction status
export type TransactionStatus = 'PENDING' | 'COMPLETE' | 'FAILED'

// Check if user is business owner
export const isBusinessOwner = (role: UserRole) => {
  return role === 'ADMIN' || role === 'MEMBER'
}

// Check if user is employee
export const isEmployee = (role: UserRole) => {
  return role === 'MEMBER'
}

// Generate QR code data for payment identifier
export const generatePaymentQR = (paymentIdentifier: string) => {
  return `swifttill://pay/${paymentIdentifier}`
}

// Validate email
export const isValidEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate amount
export const isValidAmount = (amount: number) => {
  return amount > 0 && amount <= 1000000 // Max 1M LZAR
}

// Debounce function
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
} 