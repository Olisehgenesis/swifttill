import { NextRequest, NextResponse } from 'next/server'

const API_BASE_URL = process.env.API_URL || 'https://seal-app-qp9cc.ondigitalocean.app/api/v1'
const RAPYD_API_TOKEN = process.env.RAPYD_API_TOKEN

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const response = await fetch(`${API_BASE_URL}/tokens`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RAPYD_API_TOKEN || ''}`,
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.log('API Error Response:', errorText)
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    console.log('Successfully created token in external API:', data)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error creating token:', error)
    return NextResponse.json(
      { error: 'Failed to create token' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${API_BASE_URL}/tokens`, {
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
    console.log('Successfully fetched tokens from external API:', data)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching tokens:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tokens' },
      { status: 500 }
    )
  }
} 