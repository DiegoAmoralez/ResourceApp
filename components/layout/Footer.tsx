'use client';

import React, { useEffect, useState } from 'react';
import { useSettings } from '@/contexts/SettingsContext';

const Footer: React.FC = () => {
  const { settings, loading } = useSettings()
  const [appFullName, setAppFullName] = useState(settings.app_full_name)

  // Force update on settings change
  useEffect(() => {
    setAppFullName(settings.app_full_name)
  }, [settings.app_full_name])

  // Listen for custom settings update events
  useEffect(() => {
    const handleSettingsUpdate = (event: CustomEvent) => {
      setAppFullName(event.detail.app_full_name)
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('settingsUpdated', handleSettingsUpdate as EventListener)
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('settingsUpdated', handleSettingsUpdate as EventListener)
      }
    }
  }, [])
  
  return (
    <footer className="bg-white border-t border-gray-200 sticky bottom-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-4">
          <div className="flex items-center justify-between">
            {/* Left side - Company info */}
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600" key={appFullName}>
                © 2025 {loading ? 'Loading...' : appFullName}
              </div>
            </div>

            {/* Right side - Version/Status */}
            <div className="flex items-center space-x-4">
              <div className="text-xs text-gray-500">
                v1.0.0
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-500">Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
