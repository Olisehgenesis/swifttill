import { NextRequest, NextResponse } from 'next/server'

const API_BASE_URL = process.env.API_URL || 'https://seal-app-qp9cc.ondigitalocean.app/api/v1'
const RAPYD_API_TOKEN = process.env.RAPYD_API_TOKEN // Private server-side API key

export async function POST(request: NextRequest) {
  try {
    const userData = await request.json()
    
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RAPYD_API_TOKEN || ''}`,
      },
      body: JSON.stringify(userData)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.log('API Error Response:', errorText)
      
      // Handle unique constraint error (user already exists)
      if (errorText.includes('Unique constraint failed on the constraint: `User_email_key`') || errorText.includes('User_email_key')) {
        console.log('Handling unique constraint error for email:', userData.email)
        // Try to fetch the existing user
        const existingUserResponse = await fetch(`${API_BASE_URL}/users?email=${encodeURIComponent(userData.email)}`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${RAPYD_API_TOKEN || ''}`,
          },
        })
        
        if (existingUserResponse.ok) {
          const existingUserData = await existingUserResponse.json()
          console.log('Found existing user data:', existingUserData)
          if (existingUserData.users && existingUserData.users.length > 0) {
            console.log('Returning existing user:', existingUserData.users[0])
            return NextResponse.json(existingUserData.users[0])
          }
        }
        console.log('Failed to fetch existing user')
      }
      
      // If we get here, it's a different error
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    console.log('Successfully created user in external API:', data)
    
    // Handle different response formats
    if (data && data.user) {
      // Format: { user: {...} }
      return NextResponse.json(data.user)
    } else if (data && data.id) {
      // Format: direct user object
      return NextResponse.json(data)
    } else {
      // Unknown format, return as-is
      return NextResponse.json(data)
    }
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json(
    { error: 'Email lookup not supported' },
    { status: 400 }
  )
} 