import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Settings from '@/models/Settings';

export async function GET() {
  try {
    await connectDB();
    
    // Initialize default settings if they don't exist
    await Settings.initializeDefaults();
    
    // Get all settings
    const settings = await Settings.find({}).lean();
    
    // Convert to key-value object
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, any>);
    
    return NextResponse.json(settingsObj);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    
    const updates = await request.json();
    
    // Update each setting
    const updatePromises = Object.entries(updates).map(async ([key, value]) => {
      return Settings.findOneAndUpdate(
        { key },
        { 
          value,
          type: typeof value,
        },
        { 
          upsert: true, 
          new: true 
        }
      );
    });
    
    await Promise.all(updatePromises);
    
    // Return updated settings
    const settings = await Settings.find({}).lean();
    const settingsObj = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, any>);
    
    return NextResponse.json(settingsObj);
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
