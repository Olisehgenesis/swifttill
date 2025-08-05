import { NextRequest, NextResponse } from 'next/server'

const API_BASE_URL = process.env.API_URL || 'https://seal-app-qp9cc.ondigitalocean.app/api/v1'
const RAPYD_API_TOKEN = process.env.RAPYD_API_TOKEN // Private server-side API key

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RAPYD_API_TOKEN || ''}`,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.log('API Error Response:', errorText)
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    console.log('User data from external API:', data)
    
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
    console.error('Error fetching user by ID:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
} 