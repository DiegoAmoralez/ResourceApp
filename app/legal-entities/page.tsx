'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Trash2, Building2 } from 'lucide-react'
import { LegalEntity } from '@/types'
import { LegalEntityForm } from '@/components/legal-entities/LegalEntityForm'
import { LegalEntityDetailModal } from '@/components/legal-entities/LegalEntityDetailModal'
import { useNotifications } from '@/contexts/NotificationContext'

export default function LegalEntitiesPage() {
  const [legalEntities, setLegalEntities] = useState<LegalEntity[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEntity, setEditingEntity] = useState<LegalEntity | null>(null)
  const [selectedEntity, setSelectedEntity] = useState<LegalEntity | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const { addNotification } = useNotifications()

  useEffect(() => {
    fetchLegalEntities()
  }, [])

  // Listen for global search events
  useEffect(() => {
    const handleOpenEntityDetail = (event: CustomEvent) => {
      const { type, id } = event.detail;
      if (type === 'legalEntity') {
        const entity = legalEntities.find(ent => ent._id === id);
        if (entity) {
          setSelectedEntity(entity);
          setIsDetailModalOpen(true);
        }
      }
    };

    window.addEventListener('openEntityDetail', handleOpenEntityDetail as EventListener);
    return () => {
      window.removeEventListener('openEntityDetail', handleOpenEntityDetail as EventListener);
    };
  }, [legalEntities])

  const fetchLegalEntities = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/legal-entities')
      if (response.ok) {
        const data = await response.json()
        setLegalEntities(data)
      }
    } catch (error) {
      console.error('Error fetching legal entities:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddEntity = () => {
    setEditingEntity(null)
    setIsFormOpen(true)
  }

  const handleEditEntity = (entity: LegalEntity) => {
    setEditingEntity(entity)
    setIsFormOpen(true)
  }

  const handleRowClick = (entity: LegalEntity) => {
    setSelectedEntity(entity)
    setIsDetailModalOpen(true)
  }

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false)
    setSelectedEntity(null)
  }

  const handleEditFromDetail = () => {
    if (selectedEntity) {
      setEditingEntity(selectedEntity)
      setIsDetailModalOpen(false)
      setIsFormOpen(true)
    }
  }

  const handleDeleteEntity = async (id: string) => {
    if (!confirm('Are you sure you want to delete this legal entity?')) {
      return
    }

    try {
      const response = await fetch(`/api/legal-entities/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchLegalEntities()
        // Trigger dashboard and employee form refresh
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('statsUpdated'))
        }
        addNotification('success', 'Legal Entity Deleted', 'Legal entity has been successfully removed from the system')
      } else {
        addNotification('error', 'Delete Failed', 'Failed to delete legal entity. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting legal entity:', error)
      addNotification('error', 'Delete Failed', 'An error occurred while deleting the legal entity')
    }
  }

  const handleFormSubmit = async (entityData: Omit<LegalEntity, '_id'>) => {
    try {
      const url = editingEntity ? `/api/legal-entities/${editingEntity._id}` : '/api/legal-entities'
      const method = editingEntity ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entityData),
      })

      if (response.ok) {
        setIsFormOpen(false)
        await fetchLegalEntities()
        
        // Update selected entity if it was being edited
        if (editingEntity && selectedEntity && editingEntity._id === selectedEntity._id) {
          const updatedEntity = legalEntities.find(entity => entity._id === editingEntity._id)
          if (updatedEntity) {
            setSelectedEntity(updatedEntity)
          }
        }
        
        // Trigger dashboard and employee form refresh
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('statsUpdated'))
        }
        
        const actionTitle = editingEntity ? 'Legal Entity Updated' : 'Legal Entity Created'
        const actionMessage = editingEntity 
          ? 'Legal entity information has been successfully updated'
          : 'New legal entity has been successfully added to the system'
        
        addNotification('success', actionTitle, actionMessage)
      } else {
        const actionType = editingEntity ? 'update' : 'create'
        addNotification('error', `Failed to ${actionType} legal entity`, 'Please check the form and try again.')
      }
    } catch (error) {
      console.error('Error saving legal entity:', error)
      const actionType = editingEntity ? 'updating' : 'creating'
      addNotification('error', 'Save Failed', `An error occurred while ${actionType} the legal entity`)
    }
  }

  return (
    <MainLayout userRole="admin" userName="Administrator">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Legal Entities</h1>
            <p className="mt-2 text-gray-600">
              Manage company legal entities
            </p>
          </div>
          <Button onClick={handleAddEntity} className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Legal Entity</span>
          </Button>
        </div>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Legal Entity List</CardTitle>
            <CardDescription>
              Total entities: {legalEntities.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            ) : legalEntities.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500">No legal entities found</p>
                <p className="text-sm text-gray-400 mt-2">
                  Click "Add Legal Entity" button to create your first legal entity
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company Name</TableHead>
                    <TableHead>Tax ID</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {legalEntities.map((entity) => (
                    <TableRow 
                      key={entity._id}
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => handleRowClick(entity)}
                    >
                      <TableCell className="font-medium">
                        {entity.name}
                      </TableCell>
                      <TableCell>{entity.taxId}</TableCell>
                      <TableCell>{entity.address}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleEditEntity(entity)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteEntity(entity._id!)
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {isFormOpen && (
        <LegalEntityForm
          entity={editingEntity}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsFormOpen(false)}
        />
      )}

      {isDetailModalOpen && selectedEntity && (
        <LegalEntityDetailModal
          legalEntity={selectedEntity}
          onClose={handleCloseDetailModal}
          onEdit={handleEditFromDetail}
        />
      )}
    </MainLayout>
  )
}
