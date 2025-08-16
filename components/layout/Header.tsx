'use client'

import { Button } from '@/components/ui/button'
import { UserRole } from '@/types'
import { LogOut, User } from 'lucide-react'
import GlobalSearch from '@/components/search/GlobalSearch'

interface HeaderProps {
  userRole?: UserRole
  userName?: string
}

export const Header = ({ userRole, userName }: HeaderProps) => {
  const handleLogout = () => {
    // TODO: Implement logout
    console.log('Logout clicked')
  }

  const getRoleDisplayName = (role?: UserRole) => {
    switch (role) {
      case 'admin':
        return 'Administrator'
      case 'manager':
        return 'Manager'
      case 'employee':
        return 'Employee'
      default:
        return 'Guest'
    }
  }

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
      {/* Left - Global Search */}
      <div className="flex-1 max-w-lg">
        <GlobalSearch />
      </div>
      
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <User className="h-4 w-4" />
          <span>{userName || 'User'}</span>
          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
            {getRoleDisplayName(userRole)}
          </span>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="text-gray-600 hover:text-gray-900"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </header>
  )
}
