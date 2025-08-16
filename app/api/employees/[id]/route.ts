import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Employee from '@/models/Employee'
import mongoose from 'mongoose'
import { createAuditEntry } from '@/lib/audit'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: 'Invalid employee ID' },
        { status: 400 }
      )
    }

    const employee = await Employee.findById(params.id)
    
    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(employee)
  } catch (error) {
    console.error('Error fetching employee:', error)
    return NextResponse.json(
      { error: 'Failed to fetch employee' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: 'Invalid employee ID' },
        { status: 400 }
      )
    }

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

    // Check if email already exists for a different employee
    const existingEmployee = await Employee.findOne({ 
      email: email.toLowerCase(),
      _id: { $ne: params.id }
    })
    
    if (existingEmployee) {
      return NextResponse.json(
        { error: 'Employee with this email already exists' },
        { status: 400 }
      )
    }

    // Get old data for audit
    const oldEmployee = await Employee.findById(params.id)
    if (!oldEmployee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 }
      )
    }

    const employee = await Employee.findByIdAndUpdate(
      params.id,
      {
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
      },
      { new: true, runValidators: true }
    )

    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 }
      )
    }

    // Create audit entry
    await createAuditEntry({
      entityType: 'employee',
      entityId: employee._id.toString(),
      action: 'update',
      oldData: oldEmployee.toObject(),
      newData: employee.toObject(),
      userName: 'Administrator', // TODO: Get from session
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json(employee)
  } catch (error) {
    console.error('Error updating employee:', error)
    return NextResponse.json(
      { error: 'Failed to update employee' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: 'Invalid employee ID' },
        { status: 400 }
      )
    }

    const employee = await Employee.findByIdAndDelete(params.id)

    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 }
      )
    }

    // Create audit entry
    await createAuditEntry({
      entityType: 'employee',
      entityId: employee._id.toString(),
      action: 'delete',
      oldData: employee.toObject(),
      userName: 'Administrator', // TODO: Get from session
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json({ message: 'Employee deleted successfully' })
  } catch (error) {
    console.error('Error deleting employee:', error)
    return NextResponse.json(
      { error: 'Failed to delete employee' },
      { status: 500 }
    )
  }
}
