import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  name: string;
  startDate: Date;
  description?: string;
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
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
