import AuditEntry from '@/models/AuditEntry'
import { AuditEntry as IAuditEntry } from '@/types'

interface CreateAuditEntryParams {
  entityType: 'employee' | 'project' | 'legalEntity'
  entityId: string
  action: 'create' | 'update' | 'delete'
  oldData?: any
  newData?: any
  userName: string
  userId?: string
  ipAddress?: string
}

export const createAuditEntry = async ({
  entityType,
  entityId,
  action,
  oldData,
  newData,
  userName,
  userId,
  ipAddress,
}: CreateAuditEntryParams) => {
  try {
    const changes: { field: string; oldValue?: any; newValue?: any }[] = []

    if (action === 'create' && newData) {
      // For creation, record all fields as new
      Object.keys(newData).forEach(field => {
        if (field !== '_id' && field !== '__v' && field !== 'createdAt' && field !== 'updatedAt') {
          changes.push({
            field,
            newValue: newData[field],
          })
        }
      })
    } else if (action === 'update' && oldData && newData) {
      // For updates, compare old and new values
      Object.keys(newData).forEach(field => {
        if (field !== '_id' && field !== '__v' && field !== 'createdAt' && field !== 'updatedAt') {
          const oldValue = oldData[field]
          const newValue = newData[field]
          
          if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
            changes.push({
              field,
              oldValue,
              newValue,
            })
          }
        }
      })
    } else if (action === 'delete' && oldData) {
      // For deletion, record all fields as removed
      Object.keys(oldData).forEach(field => {
        if (field !== '_id' && field !== '__v' && field !== 'createdAt' && field !== 'updatedAt') {
          changes.push({
            field,
            oldValue: oldData[field],
          })
        }
      })
    }

    if (changes.length > 0) {
      const auditEntry = new AuditEntry({
        entityType,
        entityId,
        action,
        changes,
        userId,
        userName,
        ipAddress,
        timestamp: new Date(),
      })

      await auditEntry.save()
      return auditEntry
    }
  } catch (error) {
    console.error('Error creating audit entry:', error)
    // Don't throw error to prevent breaking main operations
  }
}

export const getAuditHistory = async (entityType: string, entityId: string): Promise<IAuditEntry[]> => {
  try {
    const auditEntries = await AuditEntry.find({
      entityType,
      entityId,
    })
      .sort({ timestamp: -1 })
      .lean()

    return auditEntries.map(entry => ({
      ...entry,
      _id: entry._id.toString(),
      entityId: entry.entityId.toString(),
      userId: entry.userId?.toString(),
    }))
  } catch (error) {
    console.error('Error fetching audit history:', error)
    return []
  }
}


