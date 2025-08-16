'use client'

import { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import Footer from './Footer'
import { UserRole } from '@/types'
import { useNotifications } from '@/contexts/NotificationContext'
import { NotificationContainer } from '@/components/ui/notification'

interface MainLayoutProps {
  children: ReactNode
  userRole?: UserRole
  userName?: string
}

export const MainLayout = ({ children, userRole, userName }: MainLayoutProps) => {
  const { notifications, removeNotification } = useNotifications()

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header userRole={userRole} userName={userName} />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
        <Footer />
      </div>
      <NotificationContainer 
        notifications={notifications} 
        onRemove={removeNotification}
      />
    </div>
  )
}
