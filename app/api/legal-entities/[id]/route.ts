import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import LegalEntity from '@/models/LegalEntity'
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
        { error: 'Invalid legal entity ID' },
        { status: 400 }
      )
    }

    const legalEntity = await LegalEntity.findById(params.id)
    
    if (!legalEntity) {
      return NextResponse.json(
        { error: 'Legal entity not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(legalEntity)
  } catch (error) {
    console.error('Error fetching legal entity:', error)
    return NextResponse.json(
      { error: 'Failed to fetch legal entity' },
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
        { error: 'Invalid legal entity ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { name, taxId, address } = body

    // Validation
    if (!name || !taxId || !address) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Check if name already exists for a different entity
    const existingByName = await LegalEntity.findOne({ 
      name: name.trim(),
      _id: { $ne: params.id }
    })
    
    if (existingByName) {
      return NextResponse.json(
        { error: 'Legal entity with this name already exists' },
        { status: 400 }
      )
    }

    // Check if tax ID already exists for a different entity
    const existingByTaxId = await LegalEntity.findOne({ 
      taxId: taxId.trim(),
      _id: { $ne: params.id }
    })
    
    if (existingByTaxId) {
      return NextResponse.json(
        { error: 'Legal entity with this tax ID already exists' },
        { status: 400 }
      )
    }

    // Get old data for audit
    const oldLegalEntity = await LegalEntity.findById(params.id)
    if (!oldLegalEntity) {
      return NextResponse.json(
        { error: 'Legal entity not found' },
        { status: 404 }
      )
    }

    const legalEntity = await LegalEntity.findByIdAndUpdate(
      params.id,
      {
        name: name.trim(),
        taxId: taxId.trim(),
        address: address.trim(),
      },
      { new: true, runValidators: true }
    )

    if (!legalEntity) {
      return NextResponse.json(
        { error: 'Legal entity not found' },
        { status: 404 }
      )
    }

    // Create audit entry
    await createAuditEntry({
      entityType: 'legalEntity',
      entityId: legalEntity._id.toString(),
      action: 'update',
      oldData: oldLegalEntity.toObject(),
      newData: legalEntity.toObject(),
      userName: 'Administrator', // TODO: Get from session
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json(legalEntity)
  } catch (error) {
    console.error('Error updating legal entity:', error)
    return NextResponse.json(
      { error: 'Failed to update legal entity' },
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
        { error: 'Invalid legal entity ID' },
        { status: 400 }
      )
    }

    const legalEntity = await LegalEntity.findByIdAndDelete(params.id)

    if (!legalEntity) {
      return NextResponse.json(
        { error: 'Legal entity not found' },
        { status: 404 }
      )
    }

    // Create audit entry
    await createAuditEntry({
      entityType: 'legalEntity',
      entityId: legalEntity._id.toString(),
      action: 'delete',
      oldData: legalEntity.toObject(),
      userName: 'Administrator', // TODO: Get from session
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json({ message: 'Legal entity deleted successfully' })
  } catch (error) {
    console.error('Error deleting legal entity:', error)
    return NextResponse.json(
      { error: 'Failed to delete legal entity' },
      { status: 500 }
    )
  }
}
