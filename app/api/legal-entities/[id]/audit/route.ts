import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import { getAuditHistory } from '@/lib/audit'
import mongoose from 'mongoose'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: 'Invalid legal entity ID' },
        { status: 400 }
      )
    }

    const auditHistory = await getAuditHistory('legalEntity', params.id)

    return NextResponse.json(auditHistory)
  } catch (error) {
    console.error('Error fetching audit history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch audit history' },
      { status: 500 }
    )
  }
}


