import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Employee from '@/models/Employee'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    
    const { email, phone, excludeId } = body

    if (!email && !phone) {
      return NextResponse.json(
        { error: 'Email or phone is required' },
        { status: 400 }
      )
    }

    const duplicates: { field: string; value: string; exists: boolean }[] = []

    // Check email duplicate
    if (email) {
      const query: any = { email: email.toLowerCase() }
      if (excludeId) {
        query._id = { $ne: excludeId }
      }
      
      const emailExists = await Employee.findOne(query)
      duplicates.push({
        field: 'email',
        value: email,
        exists: !!emailExists
      })
    }

    // Check phone duplicate
    if (phone) {
      const query: any = { phone: phone.trim() }
      if (excludeId) {
        query._id = { $ne: excludeId }
      }
      
      const phoneExists = await Employee.findOne(query)
      duplicates.push({
        field: 'phone',
        value: phone,
        exists: !!phoneExists
      })
    }

    return NextResponse.json({ duplicates })
  } catch (error) {
    console.error('Error checking duplicates:', error)
    return NextResponse.json(
      { error: 'Failed to check duplicates' },
      { status: 500 }
    )
  }
}


