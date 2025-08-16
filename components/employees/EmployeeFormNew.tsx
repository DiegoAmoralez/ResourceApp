'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Employee, LegalEntity } from '@/types'
import { X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { useRealTimeValidation } from '@/hooks/useRealTimeValidation'
import { cn } from '@/lib/utils'
import EmployeeSearchInput from './EmployeeSearchInput'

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

const contractDurations = [
  '1 year',
  '2 years',
  '3 years',
  '5 years',
  'Permanent',
  'Temporary',
  'Project-based'
]

export const EmployeeForm = ({ employee, onSubmit, onCancel }: EmployeeFormProps) => {
  const [legalEntities, setLegalEntities] = useState<LegalEntity[]>([])
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    email: '',
    phone: '',
    salary: '',
    currency: 'USD',
    office: '',
    legalEntity: '',
    position: '',
    department: '',
    supervisor: undefined as string | undefined,
    hiringManager: undefined as string | undefined,
    hireDate: '',
    contractDuration: '',
    contractEndDate: ''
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
  }, [])

  // Initialize form data when employee prop changes
  useEffect(() => {
    if (employee) {
      setFormData({
        name: employee.name || '',
        surname: employee.surname || '',
        email: employee.email || '',
        phone: employee.phone || '',
        salary: employee.salary?.toString() || '',
        currency: employee.currency || 'USD',
        office: employee.office || '',
        legalEntity: employee.legalEntity || '',
        position: employee.position || '',
        department: employee.department || '',
        supervisor: employee.supervisor,
        hiringManager: employee.hiringManager,
        hireDate: employee.hireDate ? new Date(employee.hireDate).toISOString().split('T')[0] : '',
        contractDuration: employee.contractDuration || '',
        contractEndDate: employee.contractEndDate ? new Date(employee.contractEndDate).toISOString().split('T')[0] : ''
      })
    } else {
      // Reset form for new employee
      setFormData({
        name: '',
        surname: '',
        email: '',
        phone: '',
        salary: '',
        currency: 'USD',
        office: '',
        legalEntity: '',
        position: '',
        department: '',
        supervisor: undefined,
        hiringManager: undefined,
        hireDate: '',
        contractDuration: '',
        contractEndDate: ''
      })
    }
    // Clear validation when employee changes
    clearValidation()
  }, [employee, clearValidation])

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

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear field-specific error
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }

    // Real-time validation for email and phone
    if (field === 'email' && value) {
      checkDuplicate('email', value)
    } else if (field === 'phone' && value) {
      checkDuplicate('phone', value)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.surname.trim()) newErrors.surname = 'Surname is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required'
    if (!formData.salary.trim()) newErrors.salary = 'Salary is required'
    if (!formData.office.trim()) newErrors.office = 'Office is required'
    if (!formData.legalEntity.trim()) newErrors.legalEntity = 'Legal entity is required'

    // Validate salary is a number
    if (formData.salary && isNaN(Number(formData.salary))) {
      newErrors.salary = 'Salary must be a valid number'
    }

    // Validate email format
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email format is invalid'
    }

    // Validate contract end date is after hire date
    if (formData.hireDate && formData.contractEndDate) {
      if (new Date(formData.contractEndDate) <= new Date(formData.hireDate)) {
        newErrors.contractEndDate = 'Contract end date must be after hire date'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || hasAnyErrors() || isAnyChecking()) {
      return
    }

    const employeeData: Omit<Employee, '_id'> = {
      name: formData.name.trim(),
      surname: formData.surname.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      salary: Number(formData.salary),
      currency: formData.currency,
      office: formData.office,
      legalEntity: formData.legalEntity,
      position: formData.position.trim() || undefined,
      department: formData.department.trim() || undefined,
      supervisor: formData.supervisor,
      hiringManager: formData.hiringManager,
      hireDate: formData.hireDate ? new Date(formData.hireDate) : undefined,
      contractDuration: formData.contractDuration || undefined,
      contractEndDate: formData.contractEndDate ? new Date(formData.contractEndDate) : undefined,
    }

    onSubmit(employeeData)
  }

  const getValidationIcon = (field: string) => {
    const status = validationStatus[field]
    if (!status) return null

    switch (status.status) {
      case 'checking':
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
      case 'valid':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'invalid':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  const getValidationMessage = (field: string) => {
    const status = validationStatus[field]
    if (!status) return null

    switch (status.status) {
      case 'checking':
        return <span className="text-blue-600">Checking availability...</span>
      case 'valid':
        return <span className="text-green-600">✓ Available</span>
      case 'invalid':
        return <span className="text-red-600">{status.message}</span>
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{employee ? 'Edit Employee' : 'Add New Employee'}</CardTitle>
            <CardDescription>
              {employee ? 'Update employee information' : 'Fill in the employee details'}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name *
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={cn(errors.name && "border-red-500")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Surname *
                  </label>
                  <Input
                    value={formData.surname}
                    onChange={(e) => handleInputChange('surname', e.target.value)}
                    className={cn(errors.surname && "border-red-500")}
                  />
                  {errors.surname && (
                    <p className="mt-1 text-sm text-red-600">{errors.surname}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <div className="relative">
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={cn(
                        validationStatus.email?.status === 'invalid' && "border-red-500",
                        validationStatus.email?.status === 'valid' && "border-green-500",
                        errors.email && "border-red-500"
                      )}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      {getValidationIcon('email')}
                    </div>
                  </div>
                  {getValidationMessage('email') || (errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone *
                  </label>
                  <div className="relative">
                    <Input
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className={cn(
                        validationStatus.phone?.status === 'invalid' && "border-red-500",
                        validationStatus.phone?.status === 'valid' && "border-green-500",
                        errors.phone && "border-red-500"
                      )}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      {getValidationIcon('phone')}
                    </div>
                  </div>
                  {getValidationMessage('phone') || (errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                  ))}
                </div>
              </div>
            </div>

            {/* Employment Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Employment Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Position
                  </label>
                  <Input
                    value={formData.position}
                    onChange={(e) => handleInputChange('position', e.target.value)}
                    placeholder="e.g. Software Developer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <Input
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    placeholder="e.g. Engineering"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hire Date
                  </label>
                  <Input
                    type="date"
                    value={formData.hireDate}
                    onChange={(e) => handleInputChange('hireDate', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contract Duration
                  </label>
                  <Select
                    value={formData.contractDuration}
                    onValueChange={(value) => handleInputChange('contractDuration', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      {contractDurations.map((duration) => (
                        <SelectItem key={duration} value={duration}>
                          {duration}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contract End Date
                  </label>
                  <Input
                    type="date"
                    value={formData.contractEndDate}
                    onChange={(e) => handleInputChange('contractEndDate', e.target.value)}
                    className={cn(errors.contractEndDate && "border-red-500")}
                  />
                  {errors.contractEndDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.contractEndDate}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Management Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Management & Reporting</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Supervisor
                  </label>
                  <EmployeeSearchInput
                    value={formData.supervisor}
                    onChange={(id, name) => handleInputChange('supervisor', id)}
                    placeholder="Search for supervisor..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hiring Manager
                  </label>
                  <EmployeeSearchInput
                    value={formData.hiringManager}
                    onChange={(id, name) => handleInputChange('hiringManager', id)}
                    placeholder="Search for hiring manager..."
                  />
                </div>
              </div>
            </div>

            {/* Compensation & Location */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Compensation & Location</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Salary *
                  </label>
                  <Input
                    type="number"
                    value={formData.salary}
                    onChange={(e) => handleInputChange('salary', e.target.value)}
                    className={cn(errors.salary && "border-red-500")}
                  />
                  {errors.salary && (
                    <p className="mt-1 text-sm text-red-600">{errors.salary}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Currency *
                  </label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => handleInputChange('currency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Office *
                  </label>
                  <Select
                    value={formData.office}
                    onValueChange={(value) => handleInputChange('office', value)}
                  >
                    <SelectTrigger className={cn(errors.office && "border-red-500")}>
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
                  {errors.office && (
                    <p className="mt-1 text-sm text-red-600">{errors.office}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Legal Entity *
                  </label>
                  <Select
                    value={formData.legalEntity}
                    onValueChange={(value) => handleInputChange('legalEntity', value)}
                  >
                    <SelectTrigger className={cn(errors.legalEntity && "border-red-500")}>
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
                  {errors.legalEntity && (
                    <p className="mt-1 text-sm text-red-600">{errors.legalEntity}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={hasAnyErrors() || isAnyChecking()}
              >
                {employee ? 'Update Employee' : 'Create Employee'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
