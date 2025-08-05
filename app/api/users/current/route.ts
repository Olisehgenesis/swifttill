import { NextRequest, NextResponse } from 'next/server'
import { getApiTokenForRequest } from '@/app/lib/api-helpers'

const API_BASE_URL = process.env.API_URL || 'https://seal-app-qp9cc.ondigitalocean.app/api/v1'

export async function GET(request: NextRequest) {
  try {
    // Get the API token for this request
    let apiToken: string
    try {
      apiToken = getApiTokenForRequest(request)
    } catch (error) {
      return NextResponse.json(
        { error: 'No authorization token provided' },
        { status: 401 }
      )
    }

    const response = await fetch(`${API_BASE_URL}/users/current`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiToken}`,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.log('API Error Response:', errorText)
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    console.log('Successfully fetched current user from external API:', data)
    
    // Handle different response formats
    if (data && data.user) {
      // Format: { user: {...} }
      return NextResponse.json(data)
    } else if (data && data.id) {
      // Format: direct user object
      return NextResponse.json({ user: data })
    } else {
      // Unknown format, return as-is
      return NextResponse.json(data)
    }
  } catch (error) {
    console.error('Error fetching current user:', error)
    return NextResponse.json(
      { error: 'Failed to fetch current user' },
      { status: 500 }
    )
  }
} 