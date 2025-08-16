import { useState, useCallback, useRef } from 'react'
import { DuplicateCheck, ValidationStatus } from '@/types'

interface UseRealTimeValidationProps {
  endpoint: string
  debounceMs?: number
  excludeId?: string
}

export const useRealTimeValidation = ({ 
  endpoint, 
  debounceMs = 500,
  excludeId 
}: UseRealTimeValidationProps) => {
  const [validationStatus, setValidationStatus] = useState<Record<string, ValidationStatus>>({})
  const timeoutRef = useRef<Record<string, NodeJS.Timeout>>({})

  const checkDuplicate = useCallback(async (field: string, value: string) => {
    if (!value || value.trim().length === 0) {
      setValidationStatus(prev => ({
        ...prev,
        [field]: { isChecking: false, hasError: false }
      }))
      return
    }

    // Clear existing timeout for this field
    if (timeoutRef.current[field]) {
      clearTimeout(timeoutRef.current[field])
    }

    // Set checking state
    setValidationStatus(prev => ({
      ...prev,
      [field]: { isChecking: true, hasError: false }
    }))

    // Debounced check
    timeoutRef.current[field] = setTimeout(async () => {
      try {
        const requestBody: any = { [field]: value }
        if (excludeId) {
          requestBody.excludeId = excludeId
        }

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        })

        if (response.ok) {
          const data = await response.json()
          const duplicates: DuplicateCheck[] = data.duplicates || []
          
          const fieldDuplicate = duplicates.find(d => d.field === field)
          
          setValidationStatus(prev => ({
            ...prev,
            [field]: {
              isChecking: false,
              hasError: fieldDuplicate?.exists || false,
              errorMessage: fieldDuplicate?.exists 
                ? `This ${field} is already registered in the system`
                : undefined
            }
          }))
        } else {
          setValidationStatus(prev => ({
            ...prev,
            [field]: { isChecking: false, hasError: false }
          }))
        }
      } catch (error) {
        console.error('Error checking duplicate:', error)
        setValidationStatus(prev => ({
          ...prev,
          [field]: { isChecking: false, hasError: false }
        }))
      }
    }, debounceMs)
  }, [endpoint, debounceMs, excludeId])

  const clearValidation = useCallback((field: string) => {
    if (timeoutRef.current[field]) {
      clearTimeout(timeoutRef.current[field])
    }
    setValidationStatus(prev => ({
      ...prev,
      [field]: { isChecking: false, hasError: false }
    }))
  }, [])

  const hasAnyErrors = useCallback(() => {
    return Object.values(validationStatus).some(status => status.hasError)
  }, [validationStatus])

  const isAnyChecking = useCallback(() => {
    return Object.values(validationStatus).some(status => status.isChecking)
  }, [validationStatus])

  return {
    validationStatus,
    checkDuplicate,
    clearValidation,
    hasAnyErrors,
    isAnyChecking,
  }
}


