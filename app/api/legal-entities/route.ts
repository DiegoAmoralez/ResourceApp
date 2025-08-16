import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import LegalEntity from '@/models/LegalEntity'
import { createAuditEntry } from '@/lib/audit'

export async function GET() {
  try {
    await dbConnect()
    const legalEntities = await LegalEntity.find({}).sort({ createdAt: -1 })
    return NextResponse.json(legalEntities)
  } catch (error) {
    console.error('Error fetching legal entities:', error)
    return NextResponse.json(
      { error: 'Failed to fetch legal entities' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    
    const { name, taxId, address } = body

    // Validation
    if (!name || !taxId || !address) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Check if name already exists
    const existingByName = await LegalEntity.findOne({ name: name.trim() })
    if (existingByName) {
      return NextResponse.json(
        { error: 'Legal entity with this name already exists' },
        { status: 400 }
      )
    }

    // Check if tax ID already exists
    const existingByTaxId = await LegalEntity.findOne({ taxId: taxId.trim() })
    if (existingByTaxId) {
      return NextResponse.json(
        { error: 'Legal entity with this tax ID already exists' },
        { status: 400 }
      )
    }

    const legalEntity = new LegalEntity({
      name: name.trim(),
      taxId: taxId.trim(),
      address: address.trim(),
    })

    await legalEntity.save()

    // Create audit entry
    await createAuditEntry({
      entityType: 'legalEntity',
      entityId: legalEntity._id.toString(),
      action: 'create',
      newData: legalEntity.toObject(),
      userName: 'Administrator', // TODO: Get from session
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
    })

    return NextResponse.json(legalEntity, { status: 201 })
  } catch (error) {
    console.error('Error creating legal entity:', error)
    return NextResponse.json(
      { error: 'Failed to create legal entity' },
      { status: 500 }
    )
  }
}
