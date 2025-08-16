'use client'

import React from 'react'
import { Notification, NotificationType } from '@/types'
import { cn } from '@/lib/utils'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { Button } from './button'

interface NotificationItemProps {
  notification: Notification
  onRemove: (id: string) => void
}

const getNotificationStyles = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return {
        container: 'bg-green-50 border-green-200 text-green-800',
        icon: CheckCircle,
        iconColor: 'text-green-400',
      }
    case 'error':
      return {
        container: 'bg-red-50 border-red-200 text-red-800',
        icon: AlertCircle,
        iconColor: 'text-red-400',
      }
    case 'warning':
      return {
        container: 'bg-yellow-50 border-yellow-200 text-yellow-800',
        icon: AlertTriangle,
        iconColor: 'text-yellow-400',
      }
    case 'info':
      return {
        container: 'bg-blue-50 border-blue-200 text-blue-800',
        icon: Info,
        iconColor: 'text-blue-400',
      }
    default:
      return {
        container: 'bg-gray-50 border-gray-200 text-gray-800',
        icon: Info,
        iconColor: 'text-gray-400',
      }
  }
}

export const NotificationItem = ({ notification, onRemove }: NotificationItemProps) => {
  const styles = getNotificationStyles(notification.type)
  const IconComponent = styles.icon

  return (
    <div
      className={cn(
        'max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden',
        'animate-in slide-in-from-top-2 duration-300'
      )}
    >
      <div className={cn('p-4 border-l-4', styles.container)}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <IconComponent className={cn('h-5 w-5', styles.iconColor)} />
          </div>
          <div className="ml-3 w-0 flex-1">
            <p className="text-sm font-medium">{notification.title}</p>
            {notification.message && (
              <p className="mt-1 text-sm opacity-90">{notification.message}</p>
            )}
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(notification.id)}
              className="h-6 w-6 p-0 hover:bg-transparent"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

interface NotificationContainerProps {
  notifications: Notification[]
  onRemove: (id: string) => void
}

export const NotificationContainer = ({ notifications, onRemove }: NotificationContainerProps) => {
  if (notifications.length === 0) return null

  return (
    <div
      aria-live="assertive"
      className="fixed inset-0 flex items-start justify-end px-4 py-6 pointer-events-none sm:p-6 z-50"
      suppressHydrationWarning
    >
      <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onRemove={onRemove}
          />
        ))}
      </div>
    </div>
  )
}
