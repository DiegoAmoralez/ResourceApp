import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Employee from '@/models/Employee'

export async function POST() {
  try {
    await dbConnect()
    
    // Find employees without the new fields and update them with default values
    const result = await Employee.updateMany(
      {
        $or: [
          { currency: { $exists: false } },
          { office: { $exists: false } }
        ]
      },
      {
        $set: {
          currency: 'USD',
          office: 'Remote'
        }
      }
    )

    return NextResponse.json({
      message: 'Migration completed successfully',
      modifiedCount: result.modifiedCount
    })
  } catch (error) {
    console.error('Error during migration:', error)
    return NextResponse.json(
      { error: 'Migration failed' },
      { status: 500 }
    )
  }
}

