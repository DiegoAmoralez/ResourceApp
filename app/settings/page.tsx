'use client'

import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <MainLayout userRole="admin" userName="Administrator">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-600">
            System configuration
          </p>
        </div>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>System Settings</CardTitle>
            <CardDescription>
              Page under development
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-gray-500">Settings will be added later</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
