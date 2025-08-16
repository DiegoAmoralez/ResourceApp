import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  name: string;
  startDate: Date;
  description?: string;
  status: 'active' | 'paused' | 'cancelled' | 'done' | 'planning' | 'on-hold';
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    description: {
      type: String,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled', 'done', 'planning', 'on-hold'],
      default: 'planning',
      required: [true, 'Status is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Clear the model from cache to ensure schema updates
if (mongoose.models.Project) {
  delete mongoose.models.Project;
}

export default mongoose.model<IProject>('Project', ProjectSchema);
