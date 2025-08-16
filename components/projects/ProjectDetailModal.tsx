'use client'

import { useState, useEffect } from 'react'
import { Project, AuditEntry, ProjectStatus } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  X, 
  FileText, 
  Calendar,
  Clock,
  Edit,
  History,
  UserCheck,
  AlignLeft,
  Target
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'

interface ProjectDetailModalProps {
  project: Project
  onClose: () => void
  onEdit: () => void
}

interface ChangeHistoryProps {
  auditHistory: AuditEntry[]
  loading: boolean
}

const ChangeHistory = ({ auditHistory, loading }: ChangeHistoryProps) => {
  const getActionBadge = (action: string) => {
    switch (action) {
      case 'create':
        return <Badge variant="default" className="bg-green-100 text-green-800">Created</Badge>
      case 'update':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Updated</Badge>
      case 'delete':
        return <Badge variant="destructive">Deleted</Badge>
      default:
        return <Badge variant="secondary">{action}</Badge>
    }
  }

  const formatFieldName = (field: string) => {
    const fieldNames: Record<string, string> = {
      name: 'Project Name',
      startDate: 'Start Date',
      description: 'Description',
      status: 'Status'
    }
    return fieldNames[field] || field
  }

  const formatValue = (value: any, field?: string) => {
    if (value === null || value === undefined) return 'Not set'
    if (field === 'status') {
      // Format status values
      const statusLabels: Record<string, string> = {
        'active': 'Active',
        'planning': 'Planning',
        'paused': 'Paused',
        'on-hold': 'On Hold',
        'done': 'Done',
        'cancelled': 'Cancelled'
      }
      return statusLabels[value] || value
    }
    if (typeof value === 'string' && value.includes('T')) {
      // Likely a date string
      try {
        return format(new Date(value), 'MMM d, yyyy')
      } catch {
        return value
      }
    }
    if (typeof value === 'number') return value.toLocaleString()
    return String(value)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (auditHistory.length === 0) {
    return (
      <div className="text-center py-8">
        <History className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-500">No change history available</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {auditHistory.map((entry) => (
        <div key={entry._id} className="border rounded-lg p-4 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              {getActionBadge(entry.action)}
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <UserCheck className="h-4 w-4" />
                <span>{entry.userName}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              <span>{format(new Date(entry.timestamp), 'MMM d, yyyy HH:mm')}</span>
              <span className="text-xs">
                ({formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })})
              </span>
            </div>
          </div>

          {entry.changes.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-gray-700">Changes:</h4>
              {entry.changes.map((change, index) => (
                <div key={index} className="pl-4 border-l-2 border-gray-200">
                  <div className="text-sm">
                    <span className="font-medium">{formatFieldName(change.field)}</span>
                    {change.oldValue !== undefined && change.newValue !== undefined ? (
                      <div className="mt-1">
                        <span className="text-red-600 line-through">
                          {formatValue(change.oldValue, change.field)}
                        </span>
                        <span className="mx-2">→</span>
                        <span className="text-green-600 font-medium">
                          {formatValue(change.newValue, change.field)}
                        </span>
                      </div>
                    ) : change.newValue !== undefined ? (
                      <div className="mt-1">
                        <span className="text-green-600 font-medium">
                          {formatValue(change.newValue, change.field)}
                        </span>
                      </div>
                    ) : (
                      <div className="mt-1">
                        <span className="text-red-600 line-through">
                          {formatValue(change.oldValue, change.field)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export const ProjectDetailModal = ({ project, onClose, onEdit }: ProjectDetailModalProps) => {
  const [auditHistory, setAuditHistory] = useState<AuditEntry[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [activeTab, setActiveTab] = useState<'details' | 'history'>('details')

  useEffect(() => {
    fetchAuditHistory()
  }, [project._id])

  const fetchAuditHistory = async () => {
    try {
      setLoadingHistory(true)
      const response = await fetch(`/api/projects/${project._id}/audit`)
      if (response.ok) {
        const data = await response.json()
        setAuditHistory(data)
      }
    } catch (error) {
      console.error('Error fetching audit history:', error)
    } finally {
      setLoadingHistory(false)
    }
  }

  const formatDate = (date: Date | string) => {
    return format(new Date(date), 'MMM d, yyyy')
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl bg-white max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between border-b">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>{project.name}</span>
            </CardTitle>
            <CardDescription>Project Details & History</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'details'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Change History
            {auditHistory.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {auditHistory.length}
              </Badge>
            )}
          </button>
        </div>

        <CardContent className="flex-1 overflow-auto p-6">
          {activeTab === 'details' ? (
            <div className="space-y-6">
              {/* Project Information Card */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg mr-3">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Project Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-4 w-4 text-blue-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-600">Project Name</p>
                        <p className="text-gray-900 font-semibold text-lg">{project.name}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-600">Start Date</p>
                        <p className="text-gray-900 font-semibold">{formatDate(project.startDate)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border-l-4 border-orange-500">
                    <div className="flex items-center space-x-3">
                      <Target className="h-4 w-4 text-orange-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-orange-600">Status</p>
                        <div className="mt-1">
                          <Badge variant={project.status as any}>
                            {getStatusLabel(project.status)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {project.description && (
                    <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500 md:col-span-2">
                      <div className="flex items-start space-x-3">
                        <AlignLeft className="h-4 w-4 text-blue-500 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-blue-600">Description</p>
                          <p className="text-gray-900 mt-1 whitespace-pre-wrap">{project.description}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* System Information Card */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-gray-50 to-slate-50">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-gray-100 rounded-lg mr-3">
                    <Clock className="h-5 w-5 text-gray-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">System Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.createdAt && (
                    <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400">
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-600">Created</p>
                          <p className="text-gray-900 font-semibold">
                            {format(new Date(project.createdAt), 'MMM d, yyyy HH:mm')}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {project.updatedAt && (
                    <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                      <div className="flex items-center space-x-3">
                        <Clock className="h-4 w-4 text-blue-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-blue-600">Last Updated</p>
                          <p className="text-gray-900 font-semibold">
                            {format(new Date(project.updatedAt), 'MMM d, yyyy HH:mm')}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Project ID Card */}
                <div className="mt-4">
                  <div className="bg-white rounded-lg p-4 border-l-4 border-gray-400">
                    <div className="flex items-center space-x-3">
                      <UserCheck className="h-4 w-4 text-gray-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600">Project ID</p>
                        <p className="text-gray-700 font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-block">
                          {project._id}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Change History</h3>
              <ChangeHistory auditHistory={auditHistory} loading={loadingHistory} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

