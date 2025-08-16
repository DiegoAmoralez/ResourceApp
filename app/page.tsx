'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Briefcase, Building2, Activity } from 'lucide-react'
import { useClientOnly } from '@/hooks/useClientOnly'

export default function HomePage() {
  const [stats, setStats] = useState([
    {
      name: 'Total Employees',
      value: '0',
      icon: Users,
      description: 'Active employees in system',
    },
    {
      name: 'Active Projects',
      value: '0',
      icon: Briefcase,
      description: 'Projects in progress',
    },
    {
      name: 'Legal Entities',
      value: '0',
      icon: Building2,
      description: 'Registered organizations',
    },
    {
      name: 'Activity',
      value: '100%',
      icon: Activity,
      description: 'Resource utilization',
    },
  ])
  const isClient = useClientOnly()

  useEffect(() => {
    if (isClient) {
      fetchStats()
    }
    
    // Listen for stats update events
    const handleStatsUpdate = () => {
      fetchStats()
    }
    
    if (isClient) {
      window.addEventListener('statsUpdated', handleStatsUpdate)
    }
    
    return () => {
      if (isClient) {
        window.removeEventListener('statsUpdated', handleStatsUpdate)
      }
    }
  }, [isClient])

  // Prevent hydration mismatch
  if (!isClient) {
    return (
      <MainLayout userRole="admin" userName="Administrator">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-gray-600">
              Welcome to the company resource management system
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="bg-white">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Loading...
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">-</div>
                  <CardDescription className="text-xs text-gray-500">
                    Loading data...
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </MainLayout>
    )
  }

  const fetchStats = async () => {
    try {
      // Fetch employees count
      const employeesResponse = await fetch('/api/employees')
      const employees = employeesResponse.ok ? await employeesResponse.json() : []
      
      // Fetch legal entities count
      const entitiesResponse = await fetch('/api/legal-entities')
      const entities = entitiesResponse.ok ? await entitiesResponse.json() : []

      setStats([
        {
          name: 'Total Employees',
          value: employees.length.toString(),
          icon: Users,
          description: 'Active employees in system',
        },
        {
          name: 'Active Projects',
          value: '0',
          icon: Briefcase,
          description: 'Projects in progress',
        },
        {
          name: 'Legal Entities',
          value: entities.length.toString(),
          icon: Building2,
          description: 'Registered organizations',
        },
        {
          name: 'Activity',
          value: '100%',
          icon: Activity,
          description: 'Resource utilization',
        },
      ])
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }
  return (
    <MainLayout userRole="admin" userName="Administrator">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome to the company resource management system
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.name} className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.name}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <CardDescription className="text-xs text-gray-500">
                  {stat.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>
                Recent changes in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <p className="text-sm text-gray-600">
                    System initialized
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                  <p className="text-sm text-gray-600">
                    Database connected
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Frequently used operations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <a
                  href="/employees"
                  className="block rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-blue-500" />
                    <span className="text-sm font-medium">Employee Management</span>
                  </div>
                </a>
                <a
                  href="/projects"
                  className="block rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Briefcase className="h-5 w-5 text-green-500" />
                    <span className="text-sm font-medium">Project Management</span>
                  </div>
                </a>
                <a
                  href="/legal-entities"
                  className="block rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Building2 className="h-5 w-5 text-purple-500" />
                    <span className="text-sm font-medium">Legal Entities</span>
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}
