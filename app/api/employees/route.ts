import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Employee from '@/models/Employee'
import { createAuditEntry } from '@/lib/audit'

export async function GET() {
  try {
    await dbConnect()
    const employees = await Employee.find({}).sort({ createdAt: -1 })
    return NextResponse.json(employees)
  } catch (error) {
    console.error('Error fetching employees:', error)
    return NextResponse.json(
      { error: 'Failed to fetch employees' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    
    const { 
      name, surname, email, phone, salary, currency, office, legalEntity, 
      position, department, supervisor, hiringManager, hireDate, contractDuration, contractEndDate 
    } = body

    // Validation
    if (!name || !surname || !email || !phone || !salary || !currency || !office || !legalEntity) {
      return NextResponse.json(
        { error: 'All required fields must be provided' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingEmployee = await Employee.findOne({ email: email.toLowerCase() })
    if (existingEmployee) {
      return NextResponse.json(
        { error: 'Employee with this email already exists' },
        { status: 400 }
      )
    }

    const employee = new Employee({
      name,
      surname,
      email: email.toLowerCase(),
      phone,
      salary: Number(salary),
      currency,
      office,
      legalEntity,
      position,
      department,
      supervisor: supervisor || undefined,
      hiringManager: hiringManager || undefined,
      hireDate: hireDate ? new Date(hireDate) : undefined,
      contractDuration: contractDuration || undefined,
      contractEndDate: contractEndDate ? new Date(contractEndDate) : undefined,
    })

    await employee.save()

    // Create audit entry
    await createAuditEntry({
      entityType: 'employee',
      entityId: employee._id.toString(),
      action: 'create',
      newData: employee.toObject(),
      userName: 'Administrator', // TODO: Get from session
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json(employee, { status: 201 })
  } catch (error) {
    console.error('Error creating employee:', error)
    return NextResponse.json(
      { error: 'Failed to create employee' },
      { status: 500 }
    )
  }
}
