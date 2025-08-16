import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
  key: string;
  value: any;
  type: 'string' | 'number' | 'boolean' | 'object';
  description?: string;
  updatedAt: Date;
  createdAt: Date;
}

const SettingsSchema: Schema = new Schema(
  {
    key: {
      type: String,
      required: [true, 'Settings key is required'],
      unique: true,
      index: true,
    },
    value: {
      type: Schema.Types.Mixed,
      required: [true, 'Settings value is required'],
    },
    type: {
      type: String,
      enum: ['string', 'number', 'boolean', 'object'],
      required: [true, 'Settings type is required'],
    },
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Create default settings ONLY if they don't exist
SettingsSchema.statics.initializeDefaults = async function() {
  const defaultSettings = [
    {
      key: 'app_name',
      value: 'Cinema Resource',
      type: 'string',
      description: 'Application name displayed in header and other UI elements'
    },
    {
      key: 'app_full_name',
      value: 'Cinema Resource Management',
      type: 'string',
      description: 'Full application name displayed in footer and auth pages'
    }
  ];

  for (const setting of defaultSettings) {
    // Only create if doesn't exist - do NOT overwrite existing values
    const existingSetting = await this.findOne({ key: setting.key });
    if (!existingSetting) {
      await this.create(setting);
    }
  }
};

// Clear the model from cache to ensure schema updates
if (mongoose.models.Settings) {
  delete mongoose.models.Settings;
}

export default mongoose.model<ISettings>('Settings', SettingsSchema);
