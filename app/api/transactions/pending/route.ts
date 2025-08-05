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

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const page = searchParams.get('page') || '1'
    const pageSize = searchParams.get('pageSize') || '10'

    const response = await fetch(`${API_BASE_URL}/transactions/pending?page=${page}&pageSize=${pageSize}`, {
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
    console.log('Successfully fetched pending transactions from external API:', data)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching pending transactions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch pending transactions' },
      { status: 500 }
    )
  }
} 