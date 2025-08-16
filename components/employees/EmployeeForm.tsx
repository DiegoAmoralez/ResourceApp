'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Employee, LegalEntity } from '@/types'
import { X, CheckCircle, AlertCircle, Loader2, UserCheck } from 'lucide-react'
import { useRealTimeValidation } from '@/hooks/useRealTimeValidation'
import { cn } from '@/lib/utils'

interface EmployeeFormProps {
  employee?: Employee | null
  onSubmit: (employee: Omit<Employee, '_id'>) => void
  onCancel: () => void
}

const currencies = ['USD', 'EUR', 'RUB', 'GBP']

const offices = [
  'New York Office',
  'Los Angeles Office',
  'London Office',
  'Moscow Office',
  'Remote',
]

export const EmployeeForm = ({ employee, onSubmit, onCancel }: EmployeeFormProps) => {
  const [legalEntities, setLegalEntities] = useState<LegalEntity[]>([])
  const [employees, setEmployees] = useState<{_id: string, name: string, email: string}[]>([])
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    email: '',
    phone: '',
    salary: '',
    currency: 'USD',
    office: '',
    legalEntity: '',
    role: '',
    department: '',
    supervisor: 'none',
    hiringEmployee: 'none'
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  
  // Real-time validation for duplicates
  const {
    validationStatus,
    checkDuplicate,
    clearValidation,
    hasAnyErrors,
    isAnyChecking
  } = useRealTimeValidation({
    endpoint: '/api/employees/check-duplicate',
    debounceMs: 800,
    excludeId: employee?._id
  })

  useEffect(() => {
    fetchLegalEntities()
    fetchEmployees()
    
    // Listen for stats update events to refresh data
    const handleStatsUpdate = () => {
      fetchLegalEntities()
      fetchEmployees()
    }
    
    if (typeof window !== 'undefined') {
      window.addEventListener('statsUpdated', handleStatsUpdate)
    }
    
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('statsUpdated', handleStatsUpdate)
      }
    }
  }, [])

  useEffect(() => {
    if (employee) {
      const newFormData = {
        name: employee.name || '',
        surname: employee.surname || '',
        email: employee.email || '',
        phone: employee.phone || '',
        salary: employee.salary?.toString() || '',
        currency: employee.currency || 'USD',
        office: employee.office || '',
        legalEntity: employee.legalEntity || '',
        role: employee.role || '',
        department: employee.department || '',
        supervisor: employee.supervisor || 'none',
        hiringEmployee: employee.hiringEmployee || 'none',
      }
      setFormData(newFormData)
    } else {
      // Reset form when creating new employee
      setFormData({
        name: '',
        surname: '',
        email: '',
        phone: '',
        salary: '',
        currency: 'USD',
        office: '',
        legalEntity: '',
        role: '',
        department: '',
        supervisor: 'none',
        hiringEmployee: 'none'
      })
    }
  }, [employee])

  const fetchLegalEntities = async () => {
    try {
      const response = await fetch('/api/legal-entities')
      if (response.ok) {
        const data = await response.json()
        setLegalEntities(data)
      }
    } catch (error) {
      console.error('Error fetching legal entities:', error)
    }
  }

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/employees/list')
      if (response.ok) {
        const data = await response.json()
        // Filter out current employee if editing
        const filteredEmployees = employee 
          ? data.filter((emp: any) => emp._id !== employee._id)
          : data
        setEmployees(filteredEmployees)
      }
    } catch (error) {
      console.error('Error fetching employees:', error)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'First name is required'
    }

    if (!formData.surname.trim()) {
      newErrors.surname = 'Last name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required'
    }

    if (!formData.salary.trim()) {
      newErrors.salary = 'Salary is required'
    } else if (isNaN(Number(formData.salary)) || Number(formData.salary) < 0) {
      newErrors.salary = 'Salary must be a positive number'
    }

    if (!formData.office.trim()) {
      newErrors.office = 'Office is required'
    }

    if (!formData.legalEntity.trim()) {
      newErrors.legalEntity = 'Legal entity is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Check if real-time validation is still in progress
    if (isAnyChecking()) {
      return
    }

    // Check if there are any duplicate errors
    if (hasAnyErrors()) {
      return
    }

    if (!validateForm()) {
      return
    }

    onSubmit({
      name: formData.name.trim(),
      surname: formData.surname.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      salary: Number(formData.salary),
      currency: formData.currency,
      office: formData.office.trim(),
      legalEntity: formData.legalEntity.trim(),
      role: formData.role.trim() || undefined,
      department: formData.department.trim() || undefined,
      supervisor: formData.supervisor === 'none' ? undefined : formData.supervisor || undefined,
      hiringEmployee: formData.hiringEmployee === 'none' ? undefined : formData.hiringEmployee || undefined,
    })
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }

    // Trigger real-time validation for email and phone
    if (field === 'email' || field === 'phone') {
      if (value.trim()) {
        checkDuplicate(field, value.trim())
      } else {
        clearValidation(field)
      }
    }
  }

  const getValidationIcon = (field: string) => {
    const status = validationStatus[field]
    if (!status) return null

    if (status.isChecking) {
      return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
    }

    if (status.hasError) {
      return <AlertCircle className="h-4 w-4 text-red-500" />
    }

    if (formData[field as keyof typeof formData] && !status.hasError) {
      return <CheckCircle className="h-4 w-4 text-green-500" />
    }

    return null
  }

  const getValidationMessage = (field: string) => {
    const status = validationStatus[field]
    if (!status) return null

    if (status.isChecking) {
      return <p className="text-xs text-blue-500 mt-1">Checking availability...</p>
    }

    if (status.hasError && status.errorMessage) {
      return <p className="text-xs text-red-500 mt-1">{status.errorMessage}</p>
    }

    if (formData[field as keyof typeof formData] && !status.hasError && !status.isChecking) {
      return <p className="text-xs text-green-500 mt-1">Available ✓</p>
    }

    return null
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-white" key={employee?._id || 'new'}>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              {employee ? 'Edit Employee' : 'Add Employee'}
            </CardTitle>
            <CardDescription>
              Fill in all required fields
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name *
                </label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={errors.name ? 'border-red-500' : ''}
                  placeholder="First Name"
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="surname" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name *
                </label>
                <Input
                  id="surname"
                  type="text"
                  value={formData.surname}
                  onChange={(e) => handleInputChange('surname', e.target.value)}
                  className={errors.surname ? 'border-red-500' : ''}
                  placeholder="Last Name"
                />
                {errors.surname && <p className="text-xs text-red-500 mt-1">{errors.surname}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={cn(
                    errors.email ? 'border-red-500' : '',
                    validationStatus.email?.hasError ? 'border-red-500' : '',
                    validationStatus.email && !validationStatus.email.hasError && formData.email ? 'border-green-500' : '',
                    'pr-10'
                  )}
                  placeholder="email@example.com"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  {getValidationIcon('email')}
                </div>
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              {getValidationMessage('email')}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone *
              </label>
              <div className="relative">
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className={cn(
                    errors.phone ? 'border-red-500' : '',
                    validationStatus.phone?.hasError ? 'border-red-500' : '',
                    validationStatus.phone && !validationStatus.phone.hasError && formData.phone ? 'border-green-500' : '',
                    'pr-10'
                  )}
                  placeholder="+1 (555) 123-4567"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  {getValidationIcon('phone')}
                </div>
              </div>
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
              {getValidationMessage('phone')}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="salary" className="block text-sm font-medium text-gray-700 mb-1">
                  Salary *
                </label>
                <Input
                  id="salary"
                  type="number"
                  value={formData.salary}
                  onChange={(e) => handleInputChange('salary', e.target.value)}
                  className={errors.salary ? 'border-red-500' : ''}
                  placeholder="50000"
                  min="0"
                />
                {errors.salary && <p className="text-xs text-red-500 mt-1">{errors.salary}</p>}
              </div>

              <div>
                <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-1">
                  Currency *
                </label>
                <Select 
                  key={`currency-${employee?._id || 'new'}-${formData.currency}`}
                  value={formData.currency || 'USD'} 
                  onValueChange={(value) => handleInputChange('currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((currency) => (
                      <SelectItem key={currency} value={currency}>
                        {currency}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label htmlFor="office" className="block text-sm font-medium text-gray-700 mb-1">
                Office *
              </label>
                                            <Select 
                key={`office-${employee?._id || 'new'}-${formData.office}`}
                value={formData.office || ''} 
                onValueChange={(value) => handleInputChange('office', value)}
              >
                <SelectTrigger className={errors.office ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select office" />
                </SelectTrigger>
                  <SelectContent>
                    {offices.map((office) => (
                      <SelectItem key={office} value={office}>
                        {office}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              {errors.office && <p className="text-xs text-red-500 mt-1">{errors.office}</p>}
            </div>

            <div>
              <label htmlFor="legalEntity" className="block text-sm font-medium text-gray-700 mb-1">
                Legal Entity *
              </label>
              <Select 
                key={`legalEntity-${employee?._id || 'new'}-${formData.legalEntity}`}
                value={formData.legalEntity || ''} 
                onValueChange={(value) => handleInputChange('legalEntity', value)}
              >
                <SelectTrigger className={errors.legalEntity ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select legal entity" />
                </SelectTrigger>
                <SelectContent>
                  {legalEntities.map((entity) => (
                    <SelectItem key={entity._id} value={entity.name}>
                      {entity.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.legalEntity && <p className="text-xs text-red-500 mt-1">{errors.legalEntity}</p>}
            </div>

            {/* Management Section */}
            <div className="col-span-2">
              <div className="bg-gray-50 p-4 rounded-lg border">
                <h3 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
                  <UserCheck className="h-4 w-4 mr-2" />
                  Management & Role Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Role */}
                  <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                      Role
                    </label>
                    <Input
                      id="role"
                      name="role"
                      type="text"
                      placeholder="e.g. Software Engineer, Manager"
                      value={formData.role}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                    />
                  </div>

                  {/* Department */}
                  <div>
                    <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
                      Department
                    </label>
                    <Input
                      id="department"
                      name="department"
                      type="text"
                      placeholder="e.g. Engineering, Marketing"
                      value={formData.department}
                      onChange={(e) => handleInputChange('department', e.target.value)}
                    />
                  </div>

                  {/* Supervisor */}
                  <div>
                    <label htmlFor="supervisor" className="block text-sm font-medium text-gray-700 mb-1">
                      Supervisor
                    </label>
                    <Select 
                      value={formData.supervisor || ''} 
                      onValueChange={(value) => handleInputChange('supervisor', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select supervisor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No supervisor</SelectItem>
                        {employees.map((emp) => (
                          <SelectItem key={emp._id} value={emp._id}>
                            {emp.name} ({emp.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Hiring Employee */}
                  <div>
                    <label htmlFor="hiringEmployee" className="block text-sm font-medium text-gray-700 mb-1">
                      Hiring Employee
                    </label>
                    <Select 
                      value={formData.hiringEmployee || ''} 
                      onValueChange={(value) => handleInputChange('hiringEmployee', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select hiring employee" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not specified</SelectItem>
                        {employees.map((emp) => (
                          <SelectItem key={emp._id} value={emp._id}>
                            {emp.name} ({emp.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-2 pt-4">
              <Button 
                type="submit" 
                className="flex-1"
                disabled={isAnyChecking() || hasAnyErrors()}
              >
                {isAnyChecking() && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {employee ? 'Save' : 'Add'}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
            </div>
            
            {hasAnyErrors() && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">
                  Please fix the duplicate entries before saving.
                </p>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
