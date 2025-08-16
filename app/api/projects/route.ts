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
    const { name, startDate, description, status } = await request.json()

    console.log('API received data:', { name, startDate, description, status })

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
      status: status || 'planning',
    })

    console.log('Project before save:', project.toObject())
    console.log('Project schema paths:', Object.keys(Project.schema.paths))
    await project.save()
    console.log('Project after save:', project.toObject())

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

