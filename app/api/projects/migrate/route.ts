import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Project from '@/models/Project'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    
    // Update all projects that don't have a status field
    const result = await Project.updateMany(
      { status: { $exists: false } },
      { $set: { status: 'planning' } }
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

