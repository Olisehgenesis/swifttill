import { NextRequest, NextResponse } from 'next/server'
import { getApiTokenForRequest } from '@/app/lib/api-helpers'

const API_BASE_URL = process.env.API_URL || 'https://seal-app-qp9cc.ondigitalocean.app/api/v1'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get user ID from query parameters or use a default
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'current'
    if (userId === 'current') {
        throw new Error('userId cannot be current')
    }
    const transactionId = params.id

    const response = await fetch(`${API_BASE_URL}/${userId}/transactions/${transactionId}`, {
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
    console.log('Successfully fetched transaction details from external API:', data)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching transaction details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch transaction details' },
      { status: 500 }
    )
  }
} 