'use client'

import React, { useState } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSettings } from '@/contexts/SettingsContext'
import { useNotifications } from '@/contexts/NotificationContext'

const tabs = [
  { id: 'label', name: 'Label', description: 'Application names and branding' },
  { id: 'system', name: 'System', description: 'System configuration' },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('label')
  const { settings, updateSettings, loading } = useSettings()
  const { addNotification } = useNotifications()
  
  const [formData, setFormData] = useState({
    app_name: settings.app_name,
    app_full_name: settings.app_full_name,
  })
  const [saving, setSaving] = useState(false)

  // Update form data when settings change
  React.useEffect(() => {
    setFormData({
      app_name: settings.app_name,
      app_full_name: settings.app_full_name,
    })
  }, [settings])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSaveLabel = async () => {
    try {
      setSaving(true)
      await updateSettings(formData)
      addNotification('success', 'Success', 'Application labels updated successfully')
    } catch (error) {
      console.error('Error saving label settings:', error)
      addNotification('error', 'Error', 'Failed to update application labels')
    } finally {
      setSaving(false)
    }
  }

  const renderLabelTab = () => (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>Application Labels</CardTitle>
        <CardDescription>
          Configure the application name displayed throughout the system
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="app_name">Application Name</Label>
          <Input
            id="app_name"
            value={formData.app_name}
            onChange={(e) => handleInputChange('app_name', e.target.value)}
            placeholder="Cinema Resource"
            className="max-w-md"
          />
          <p className="text-sm text-gray-500">
            Displayed in the header and other compact areas
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="app_full_name">Full Application Name</Label>
          <Input
            id="app_full_name"
            value={formData.app_full_name}
            onChange={(e) => handleInputChange('app_full_name', e.target.value)}
            placeholder="Cinema Resource Management"
            className="max-w-md"
          />
          <p className="text-sm text-gray-500">
            Displayed in the footer, authentication pages, and official documents
          </p>
        </div>

        <div className="pt-4">
          <Button
            onClick={handleSaveLabel}
            disabled={saving || loading}
            className="w-32"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )

  const renderSystemTab = () => (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>System Settings</CardTitle>
        <CardDescription>
          Additional system configuration options
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <p className="text-gray-500">Additional settings will be added later</p>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <MainLayout userRole="admin" userName="Administrator">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-600">
            System configuration and preferences
          </p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group inline-flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'label' && renderLabelTab()}
        {activeTab === 'system' && renderSystemTab()}
      </div>
    </MainLayout>
  )
}
