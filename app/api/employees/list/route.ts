import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Employee from '@/models/Employee'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const id = searchParams.get('id')
    
    let query = {}
    let projection = {
      _id: 1,
      name: 1,
      surname: 1,
      email: 1,
      position: 1 // Include position field
    }
    
    // If searching by ID, find specific employee
    if (id) {
      query = { _id: id }
    }
    // If searching by text, create search filter
    else if (search) {
      const searchRegex = new RegExp(search, 'i')
      query = {
        $or: [
          { name: searchRegex },
          { surname: searchRegex },
          { position: searchRegex },
          { email: searchRegex }
        ]
      }
    }
    
    const employees = await Employee.find(query, projection)
      .sort({ name: 1, surname: 1 })
      .limit(search ? 20 : 0) // Limit search results, but not for dropdowns
    
    // Return in format expected by search component
    const employeeList = employees.map(emp => ({
      _id: emp._id,
      name: emp.name,
      surname: emp.surname,
      position: emp.position,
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


