import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Employee from '@/models/Employee'

export async function GET() {
  try {
    await dbConnect()
    
    // Get employees with only necessary fields for dropdowns
    const employees = await Employee.find({}, {
      _id: 1,
      name: 1,
      surname: 1,
      email: 1
    }).sort({ name: 1, surname: 1 })

    // Format for dropdown use
    const employeeList = employees.map(emp => ({
      _id: emp._id,
      name: `${emp.name} ${emp.surname}`,
      email: emp.email
    }))

    return NextResponse.json(employeeList)
  } catch (error) {
    console.error('Error fetching employee list:', error)
    return NextResponse.json(
      { error: 'Failed to fetch employee list' },
      { status: 500 }
    )
  }
}


