import { NextRequest } from 'next/server'

const RAPYD_API_TOKEN = process.env.RAPYD_API_TOKEN

if (!RAPYD_API_TOKEN) {
  throw new Error('RAPYD_API_TOKEN is not set')
}

export function getApiTokenForRequest(request: NextRequest): string {
  // Get the authorization header from the request
  const authHeader = request.headers.get('authorization')
  
  if (!authHeader) {
    throw new Error('No authorization token provided')
  }

  // Extract the token from the Bearer format
  const token = authHeader.replace('Bearer ', '')
  
  console.log('🔍 DEBUG: Client token:', token)
  console.log('🔍 DEBUG: RAPYD_API_TOKEN:', Boolean(RAPYD_API_TOKEN) ? 'SET' : 'NOT SET')
  
  // For now, we'll use the RAPYD_API_TOKEN for all requests
  // In a real implementation, you might want to validate the user token
  // and map it to the appropriate API token
  return RAPYD_API_TOKEN || ''
}

export function validateUserToken(token: string): boolean {
  // Basic validation - in a real app, you'd validate against a database
  // For now, just check if it's not empty
  return Boolean(token && token.length > 0)
} 