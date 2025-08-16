'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AppSettings {
  app_name: string;
  app_full_name: string;
}

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  loading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
}

const defaultSettings: AppSettings = {
  app_name: 'Cinema Resource',
  app_full_name: 'Cinema Resource Management',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  // Initialize with cached values if available
  const [settings, setSettings] = useState<AppSettings>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('app_settings');
      if (cached) {
        try {
          return JSON.parse(cached);
        } catch {
          // If parsing fails, use defaults
        }
      }
    }
    return defaultSettings;
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/settings');
      if (!response.ok) {
        throw new Error('Failed to fetch settings');
      }
      
      const data = await response.json();
      const settingsData = {
        app_name: data.app_name || defaultSettings.app_name,
        app_full_name: data.app_full_name || defaultSettings.app_full_name,
      };
      
      setSettings(settingsData);
      
      // Cache the settings in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('app_settings', JSON.stringify(settingsData));
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Use default settings on error
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    try {
      setError(null);
      
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSettings),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update settings');
      }
      
      const data = await response.json();
      
      // Force immediate update of state with the new values
      const updatedSettings = {
        app_name: data.app_name || newSettings.app_name || defaultSettings.app_name,
        app_full_name: data.app_full_name || newSettings.app_full_name || defaultSettings.app_full_name,
      };
      
      // Force re-render by creating new object reference
      setSettings({...updatedSettings});
      
      // Cache the updated settings immediately
      if (typeof window !== 'undefined') {
        localStorage.setItem('app_settings', JSON.stringify(updatedSettings));
        window.dispatchEvent(new CustomEvent('settingsUpdated', { 
          detail: updatedSettings 
        }));
      }
    } catch (err) {
      console.error('Error updating settings:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err; // Re-throw to allow caller to handle
    }
  };

  const refreshSettings = async () => {
    await fetchSettings();
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const value: SettingsContextType = {
    settings,
    updateSettings,
    loading,
    error,
    refreshSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
