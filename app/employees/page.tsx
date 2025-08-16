'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Trash2, Mail, Phone } from 'lucide-react'
import { Employee } from '@/types'
import { EmployeeForm } from '@/components/employees/EmployeeForm'
import { EmployeeDetailModal } from '@/components/employees/EmployeeDetailModal'
import { useNotifications } from '@/contexts/NotificationContext'

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const { addNotification } = useNotifications()

  useEffect(() => {
    fetchEmployees()
  }, [])

  // Listen for global search events
  useEffect(() => {
    const handleOpenEntityDetail = (event: CustomEvent) => {
      const { type, id } = event.detail;
      if (type === 'employee') {
        const employee = employees.find(emp => emp._id === id);
        if (employee) {
          setSelectedEmployee(employee);
          setIsDetailModalOpen(true);
        }
      }
    };

    window.addEventListener('openEntityDetail', handleOpenEntityDetail as EventListener);
    return () => {
      window.removeEventListener('openEntityDetail', handleOpenEntityDetail as EventListener);
    };
  }, [employees])

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/employees')
      if (response.ok) {
        const data = await response.json()
        setEmployees(data)
      }
    } catch (error) {
      console.error('Error fetching employees:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddEmployee = () => {
    setEditingEmployee(null)
    setIsFormOpen(true)
  }

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee)
    setIsFormOpen(true)
  }

  const handleRowClick = (employee: Employee) => {
    setSelectedEmployee(employee)
    setIsDetailModalOpen(true)
  }

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false)
    setSelectedEmployee(null)
  }

  const handleEditFromDetail = () => {
    if (selectedEmployee) {
      setEditingEmployee(selectedEmployee)
      setIsDetailModalOpen(false)
      setIsFormOpen(true)
    }
  }

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm('Are you sure you want to delete this employee?')) {
      return
    }

    try {
      const response = await fetch(`/api/employees/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchEmployees()
        // Trigger dashboard refresh by dispatching a custom event
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('statsUpdated'))
        }
        addNotification('success', 'Employee Deleted', 'Employee has been successfully removed from the system')
      } else {
        addNotification('error', 'Delete Failed', 'Failed to delete employee. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting employee:', error)
      addNotification('error', 'Delete Failed', 'An error occurred while deleting the employee')
    }
  }

  const handleFormSubmit = async (employeeData: Omit<Employee, '_id'>) => {
    try {
      const url = editingEmployee ? `/api/employees/${editingEmployee._id}` : '/api/employees'
      const method = editingEmployee ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(employeeData),
      })

      if (response.ok) {
        setIsFormOpen(false)
        await fetchEmployees()
        
        // Update selected employee if it was being edited
        if (editingEmployee && selectedEmployee && editingEmployee._id === selectedEmployee._id) {
          // Fetch updated employee data
          const updatedEmployee = employees.find(emp => emp._id === editingEmployee._id)
          if (updatedEmployee) {
            setSelectedEmployee(updatedEmployee)
          }
        }
        
        // Trigger dashboard refresh by dispatching a custom event
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('statsUpdated'))
        }
        
        const actionType = editingEmployee ? 'updated' : 'created'
        const actionTitle = editingEmployee ? 'Employee Updated' : 'Employee Created'
        const actionMessage = editingEmployee 
          ? 'Employee information has been successfully updated'
          : 'New employee has been successfully added to the system'
        
        addNotification('success', actionTitle, actionMessage)
      } else {
        const actionType = editingEmployee ? 'update' : 'create'
        addNotification('error', `Failed to ${actionType} employee`, 'Please check the form and try again.')
      }
    } catch (error) {
      console.error('Error saving employee:', error)
      const actionType = editingEmployee ? 'updating' : 'creating'
      addNotification('error', 'Save Failed', `An error occurred while ${actionType} the employee`)
    }
  }

  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('en-US').format(salary)
  }

  return (
    <MainLayout userRole="admin" userName="Administrator">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employees</h1>
            <p className="mt-2 text-gray-600">
              Company employee management
            </p>
          </div>
          <Button onClick={handleAddEmployee} className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Employee</span>
          </Button>
        </div>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Employee List</CardTitle>
            <CardDescription>
              Total employees: {employees.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No employees found</p>
                <p className="text-sm text-gray-400 mt-2">
                  Click "Add Employee" button to create your first employee
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Contacts</TableHead>
                    <TableHead>Salary</TableHead>
                    <TableHead>Office</TableHead>
                    <TableHead>Legal Entity</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((employee) => (
                    <TableRow 
                      key={employee._id}
                      className="cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => handleRowClick(employee)}
                    >
                      <TableCell className="font-medium">
                        <div>
                          <div>{employee.name} {employee.surname}</div>
                          {employee.position && (
                            <div className="text-sm text-gray-500 italic">{employee.position}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2 text-sm">
                            <Mail className="h-3 w-3 text-gray-400" />
                            <span>{employee.email}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <Phone className="h-3 w-3 text-gray-400" />
                            <span>{employee.phone}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatSalary(employee.salary)} {employee.currency || 'USD'}
                      </TableCell>
                      <TableCell>{employee.office || 'Not specified'}</TableCell>
                      <TableCell>{employee.legalEntity || 'Not specified'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleEditEmployee(employee)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteEmployee(employee._id!)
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
        <EmployeeForm
          employee={editingEmployee}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsFormOpen(false)}
        />
      )}

      {isDetailModalOpen && selectedEmployee && (
        <EmployeeDetailModal
          employee={selectedEmployee}
          onClose={handleCloseDetailModal}
          onEdit={handleEditFromDetail}
        />
      )}
    </MainLayout>
  )
}
