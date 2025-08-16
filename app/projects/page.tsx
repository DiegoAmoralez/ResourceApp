'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Trash2, Calendar, FileText } from 'lucide-react'
import { Project, ProjectStatus } from '@/types'
import { Badge } from '@/components/ui/badge'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { ProjectDetailModal } from '@/components/projects/ProjectDetailModal'
import { useNotifications } from '@/contexts/NotificationContext'
import { format } from 'date-fns'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const { addNotification } = useNotifications()

  useEffect(() => {
    fetchProjects()
  }, [])

  // Listen for global search events
  useEffect(() => {
    const handleOpenEntityDetail = (event: CustomEvent) => {
      const { type, id } = event.detail;
      if (type === 'project') {
        const project = projects.find(proj => proj._id === id);
        if (project) {
          setSelectedProject(project);
          setIsDetailModalOpen(true);
        }
      }
    };

    window.addEventListener('openEntityDetail', handleOpenEntityDetail as EventListener);
    return () => {
      window.removeEventListener('openEntityDetail', handleOpenEntityDetail as EventListener);
    };
  }, [projects])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/projects')
      if (response.ok) {
        const data = await response.json()
        console.log('Fetched projects:', data)
        setProjects(data)
      }
    } catch (error) {
      console.error('Error fetching projects:', error)
      addNotification('error', 'Error', 'Failed to fetch projects')
    } finally {
      setLoading(false)
    }
  }

  const handleAddProject = () => {
    setEditingProject(null)
    setIsFormOpen(true)
  }

  const handleEditProject = (project: Project) => {
    setEditingProject(project)
    setIsFormOpen(true)
  }

  const handleRowClick = (project: Project) => {
    setSelectedProject(project)
    setIsDetailModalOpen(true)
  }

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false)
    setSelectedProject(null)
  }

  const handleEditFromDetail = () => {
    if (selectedProject) {
      setEditingProject(selectedProject)
      setIsDetailModalOpen(false)
      setIsFormOpen(true)
    }
  }

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) {
      return
    }

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchProjects()
        // Trigger dashboard refresh
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('statsUpdated'))
        }
        addNotification('success', 'Project Deleted', 'Project has been successfully deleted')
      } else {
        addNotification('error', 'Failed to delete project', 'Please try again.')
      }
    } catch (error) {
      console.error('Error deleting project:', error)
      addNotification('error', 'Failed to delete project', 'Please try again.')
    }
  }

  const handleFormSubmit = async (projectData: Omit<Project, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      console.log('Submitting project data:', projectData)
      const url = editingProject
        ? `/api/projects/${editingProject._id}`
        : '/api/projects'
      
      const method = editingProject ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData),
      })

      console.log('API response status:', response.status)

      if (response.ok) {
        setIsFormOpen(false)
        await fetchProjects()
        
        // Update selected project if it was being edited
        if (editingProject && selectedProject && editingProject._id === selectedProject._id) {
          const updatedProject = projects.find(proj => proj._id === editingProject._id)
          if (updatedProject) {
            setSelectedProject(updatedProject)
          }
        }
        
        // Trigger dashboard refresh
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('statsUpdated'))
        }
        
        const actionType = editingProject ? 'updated' : 'created'
        const actionTitle = editingProject ? 'Project Updated' : 'Project Created'
        const actionMessage = editingProject 
          ? 'Project information has been successfully updated'
          : 'New project has been successfully added to the system'
        
        addNotification('success', actionTitle, actionMessage)
      } else {
        const actionType = editingProject ? 'update' : 'create'
        addNotification('error', `Failed to ${actionType} project`, 'Please check the form and try again.')
      }
    } catch (error) {
      console.error('Error submitting project:', error)
      const actionType = editingProject ? 'update' : 'create'
      addNotification('error', `Failed to ${actionType} project`, 'Please try again.')
    }
  }

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd, yyyy')
  }

  const getStatusLabel = (status: ProjectStatus) => {
    const labels: Record<ProjectStatus, string> = {
      'active': 'Active',
      'planning': 'Planning',
      'paused': 'Paused',
      'on-hold': 'On Hold',
      'done': 'Done',
      'cancelled': 'Cancelled'
    }
    return labels[status] || status
  }

  return (
    <MainLayout userRole="admin" userName="Administrator">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
            <p className="mt-2 text-gray-600">
              Company project management
            </p>
          </div>
          <Button onClick={handleAddProject} className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Project</span>
          </Button>
        </div>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Project List</CardTitle>
            <CardDescription>
              Total projects: {projects.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500">No projects found</p>
                <p className="text-sm text-gray-400 mt-2">
                  Click "Add Project" button to create your first project
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow 
                      key={project._id}
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => handleRowClick(project)}
                    >
                      <TableCell className="font-medium">
                        {project.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant={(project.status || 'planning') as any}>
                          {getStatusLabel(project.status || 'planning')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2 text-sm">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          <span>{formatDate(project.startDate.toString())}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {project.createdAt && formatDate(project.createdAt.toString())}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleEditProject(project)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteProject(project._id!)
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
        <ProjectForm
          project={editingProject}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsFormOpen(false)}
        />
      )}

      {isDetailModalOpen && selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={handleCloseDetailModal}
          onEdit={handleEditFromDetail}
        />
      )}
    </MainLayout>
  )
}