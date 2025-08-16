'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { User } from 'lucide-react';

interface Employee {
  _id: string;
  name: string;
  surname: string;
  position?: string;
  email: string;
}

interface EmployeeSearchInputProps {
  value?: string;
  onChange: (employeeId: string | undefined, employeeName: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const EmployeeSearchInput: React.FC<EmployeeSearchInputProps> = ({
  value,
  onChange,
  placeholder = "Search employee by name...",
  disabled = false,
  className = ""
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Employee[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimeout = useRef<NodeJS.Timeout>();

  // Load employee name if value (ID) is provided
  useEffect(() => {
    if (value && value !== 'none') {
      // Find employee name by ID
      fetchEmployeeName(value);
    } else {
      setQuery('');
    }
  }, [value]);

  const fetchEmployeeName = async (employeeId: string) => {
    try {
      const response = await fetch(`/api/employees/list?id=${employeeId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          const employee = data[0];
          setQuery(`${employee.name} ${employee.surname}${employee.position ? ` (${employee.position})` : ''}`);
        }
      }
    } catch (error) {
      console.error('Error fetching employee name:', error);
    }
  };

  const performSearch = useCallback(async (searchQuery: string) => {
    if (searchQuery.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/employees/list?search=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      setResults(data || []);
      setIsOpen(data.length > 0);
    } catch (error) {
      console.error('Employee search error:', error);
      setResults([]);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setQuery(inputValue);
    setSelectedIndex(-1);

    // Clear previous timeout
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    // If input is cleared, reset selection
    if (!inputValue.trim()) {
      onChange(undefined, '');
      setResults([]);
      setIsOpen(false);
      return;
    }

    // Set new timeout for search
    debounceTimeout.current = setTimeout(() => {
      performSearch(inputValue);
    }, 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleEmployeeSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  const handleEmployeeSelect = (employee: Employee) => {
    const displayName = `${employee.name} ${employee.surname}${employee.position ? ` (${employee.position})` : ''}`;
    setQuery(displayName);
    setIsOpen(false);
    setResults([]);
    onChange(employee._id, displayName);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
          disabled={disabled}
          className="pr-8"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
          {results.map((employee, index) => (
            <div
              key={employee._id}
              className={`p-3 cursor-pointer transition-colors ${
                index === selectedIndex
                  ? 'bg-blue-50 border-l-2 border-blue-500'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleEmployeeSelect(employee)}
            >
              <div className="flex items-center space-x-3">
                <User className="h-4 w-4 text-gray-400" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">
                    {employee.name} {employee.surname}
                  </div>
                  {employee.position && (
                    <div className="text-sm text-gray-600">
                      {employee.position}
                    </div>
                  )}
                  <div className="text-xs text-gray-500">
                    {employee.email}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {isOpen && !isLoading && query.length >= 2 && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 p-4 text-center text-gray-500">
          <User className="h-8 w-8 mx-auto mb-2 text-gray-300" />
          <div className="text-sm">No employees found for "{query}"</div>
        </div>
      )}
    </div>
  );
};

export default EmployeeSearchInput;
