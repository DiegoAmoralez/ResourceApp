import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Project from '@/models/Project'
import { createAuditEntry } from '@/lib/audit'

export async function GET() {
  try {
    await dbConnect()
    const projects = await Project.find({}).sort({ createdAt: -1 })
    return NextResponse.json(projects)
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const { name, startDate, description } = await request.json()

    // Validate required fields
    if (!name || !startDate) {
      return NextResponse.json(
        { error: 'Name and start date are required' },
        { status: 400 }
      )
    }

    const project = new Project({
      name,
      startDate: new Date(startDate),
      description,
    })

    await project.save()

    // Create audit entry
    await createAuditEntry({
      entityType: 'project',
      entityId: project._id.toString(),
      action: 'create',
      newData: project.toObject(),
      userName: 'Administrator', // TODO: Get from session
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}
