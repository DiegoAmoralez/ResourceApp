'use client'

import { useState, useEffect } from 'react'
import { Employee, AuditEntry } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  DollarSign, 
  MapPin, 
  Building, 
  Calendar,
  Clock,
  Edit,
  History,
  UserCheck
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'

interface EmployeeDetailModalProps {
  employee: Employee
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
      name: 'First Name',
      surname: 'Last Name',
      email: 'Email',
      phone: 'Phone',
      salary: 'Salary',
      currency: 'Currency',
      office: 'Office',
      legalEntity: 'Legal Entity',
      position: 'Position',
      department: 'Department',
      supervisor: 'Supervisor',
      hiringManager: 'Hiring Manager',
      hireDate: 'Hire Date',
      contractDuration: 'Contract Duration',
      contractEndDate: 'Contract End Date'
    }
    return fieldNames[field] || field
  }

  const formatValue = (value: any) => {
    if (value === null || value === undefined) return 'Not set'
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
                          {formatValue(change.oldValue)}
                        </span>
                        <span className="mx-2">→</span>
                        <span className="text-green-600 font-medium">
                          {formatValue(change.newValue)}
                        </span>
                      </div>
                    ) : change.newValue !== undefined ? (
                      <div className="mt-1">
                        <span className="text-green-600 font-medium">
                          {formatValue(change.newValue)}
                        </span>
                      </div>
                    ) : (
                      <div className="mt-1">
                        <span className="text-red-600 line-through">
                          {formatValue(change.oldValue)}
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

export const EmployeeDetailModal = ({ employee, onClose, onEdit }: EmployeeDetailModalProps) => {
  const [auditHistory, setAuditHistory] = useState<AuditEntry[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [activeTab, setActiveTab] = useState<'details' | 'history'>('details')
  const [employeeNames, setEmployeeNames] = useState<Record<string, string>>({})

  useEffect(() => {
    fetchAuditHistory()
    fetchEmployeeNames()
  }, [employee._id])

  const fetchAuditHistory = async () => {
    try {
      setLoadingHistory(true)
      const response = await fetch(`/api/employees/${employee._id}/audit`)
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

  const fetchEmployeeNames = async () => {
    try {
      const response = await fetch('/api/employees/list')
      if (response.ok) {
        const employees = await response.json()
        const nameMap: Record<string, string> = {}
        employees.forEach((emp: any) => {
          nameMap[emp._id] = emp.name
        })
        setEmployeeNames(nameMap)
      }
    } catch (error) {
      console.error('Error fetching employee names:', error)
    }
  }

  const getEmployeeName = (employeeId: string | undefined) => {
    if (!employeeId) return 'Not specified'
    return employeeNames[employeeId] || employeeId
  }

  const formatSalary = (salary: number, currency: string) => {
    return `${new Intl.NumberFormat('en-US').format(salary)} ${currency}`
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl bg-white max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between border-b">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>{employee.name} {employee.surname}</span>
            </CardTitle>
            <CardDescription>Employee Details & History</CardDescription>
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
              {/* Personal Information Card */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-slate-50 to-gray-50">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-slate-100 rounded-lg mr-3">
                    <User className="h-5 w-5 text-slate-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400">
                    <div className="flex items-center space-x-3">
                      <User className="h-4 w-4 text-slate-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-600">Full Name</p>
                        <p className="text-gray-900 font-semibold">{employee.name} {employee.surname}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-4 w-4 text-blue-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-600">Email</p>
                        <p className="text-gray-900 font-semibold break-all">{employee.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400 md:col-span-2">
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-slate-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-600">Phone</p>
                        <p className="text-gray-900 font-semibold">{employee.phone}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Work Information Card */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg mr-3">
                    <Building className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Work Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                    <div className="flex items-center space-x-3">
                      <DollarSign className="h-4 w-4 text-blue-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-600">Salary</p>
                        <p className="text-gray-900 font-semibold text-lg">
                          {formatSalary(employee.salary, employee.currency || 'USD')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400">
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-600">Office</p>
                        <p className="text-gray-900 font-semibold">
                          {employee.office || (
                            <span className="text-gray-400 italic">Not specified</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500 md:col-span-2">
                    <div className="flex items-center space-x-3">
                      <Building className="h-4 w-4 text-blue-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-600">Legal Entity</p>
                        <p className="text-gray-900 font-semibold">
                          {employee.legalEntity || (
                            <span className="text-gray-400 italic">Not specified</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Management Information Card */}
              {(employee.position || employee.department || employee.supervisor || employee.hiringManager || employee.hireDate || employee.contractDuration || employee.contractEndDate) && (
                <div className="border rounded-lg p-6 bg-gradient-to-r from-slate-50 to-gray-50">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-slate-100 rounded-lg mr-3">
                      <UserCheck className="h-5 w-5 text-slate-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Management & Role Information</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {employee.position && (
                      <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <UserCheck className="h-4 w-4 text-blue-500" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-blue-600">Position</p>
                            <p className="text-gray-900 font-semibold">{employee.position}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {employee.department && (
                      <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400">
                        <div className="flex items-center space-x-3">
                          <Building className="h-4 w-4 text-slate-500" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-600">Department</p>
                            <p className="text-gray-900 font-semibold">{employee.department}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {employee.supervisor && (
                      <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <User className="h-4 w-4 text-blue-500" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-blue-600">Supervisor</p>
                            <p className="text-gray-900 font-semibold">{getEmployeeName(employee.supervisor)}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {employee.hiringManager && (
                      <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400">
                        <div className="flex items-center space-x-3">
                          <UserCheck className="h-4 w-4 text-slate-500" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-600">Hiring Manager</p>
                            <p className="text-gray-900 font-semibold">{getEmployeeName(employee.hiringManager)}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Employment Dates Card */}
              {(employee.hireDate || employee.contractDuration || employee.contractEndDate) && (
                <div className="border rounded-lg p-6 bg-gradient-to-r from-emerald-50 to-green-50">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-emerald-100 rounded-lg mr-3">
                      <Calendar className="h-5 w-5 text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Employment Dates & Contract</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {employee.hireDate && (
                      <div className="bg-white rounded-lg p-4 border-l-4 border-emerald-500">
                        <div className="flex items-center space-x-3">
                          <Calendar className="h-4 w-4 text-emerald-500" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-emerald-600">Hire Date</p>
                            <p className="text-gray-900 font-semibold">
                              {format(new Date(employee.hireDate), 'MMM d, yyyy')}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatDistanceToNow(new Date(employee.hireDate), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {employee.contractDuration && (
                      <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <Clock className="h-4 w-4 text-blue-500" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-blue-600">Contract Duration</p>
                            <p className="text-gray-900 font-semibold">{employee.contractDuration}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {employee.contractEndDate && (
                      <div className="bg-white rounded-lg p-4 border-l-4 border-orange-500">
                        <div className="flex items-center space-x-3">
                          <Calendar className="h-4 w-4 text-orange-500" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-orange-600">Contract End Date</p>
                            <p className="text-gray-900 font-semibold">
                              {format(new Date(employee.contractEndDate), 'MMM d, yyyy')}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatDistanceToNow(new Date(employee.contractEndDate), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* System Information Card */}
              <div className="border rounded-lg p-6 bg-gradient-to-r from-gray-50 to-slate-50">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-gray-100 rounded-lg mr-3">
                    <Clock className="h-5 w-5 text-gray-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">System Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {employee.createdAt && (
                    <div className="bg-white rounded-lg p-4 border-l-4 border-slate-400">
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-600">Created</p>
                          <p className="text-gray-900 font-semibold">
                            {format(new Date(employee.createdAt), 'MMM d, yyyy HH:mm')}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(employee.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {employee.updatedAt && (
                    <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                      <div className="flex items-center space-x-3">
                        <Clock className="h-4 w-4 text-blue-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-blue-600">Last Updated</p>
                          <p className="text-gray-900 font-semibold">
                            {format(new Date(employee.updatedAt), 'MMM d, yyyy HH:mm')}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(employee.updatedAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Employee ID Card */}
                <div className="mt-4">
                  <div className="bg-white rounded-lg p-4 border-l-4 border-gray-400">
                    <div className="flex items-center space-x-3">
                      <UserCheck className="h-4 w-4 text-gray-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600">Employee ID</p>
                        <p className="text-gray-700 font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-block">
                          {employee._id}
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
