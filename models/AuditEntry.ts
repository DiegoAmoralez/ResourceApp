import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditEntry extends Document {
  entityType: 'employee' | 'project' | 'legalEntity';
  entityId: mongoose.Types.ObjectId;
  action: 'create' | 'update' | 'delete';
  changes: {
    field: string;
    oldValue?: any;
    newValue?: any;
  }[];
  userId?: mongoose.Types.ObjectId;
  userName: string;
  timestamp: Date;
  ipAddress?: string;
}

const AuditEntrySchema: Schema = new Schema(
  {
    entityType: {
      type: String,
      enum: ['employee', 'project', 'legalEntity'],
      required: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['create', 'update', 'delete'],
      required: true,
    },
    changes: [{
      field: {
        type: String,
        required: true,
      },
      oldValue: Schema.Types.Mixed,
      newValue: Schema.Types.Mixed,
    }],
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    userName: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
    },
    ipAddress: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
AuditEntrySchema.index({ entityType: 1, entityId: 1, timestamp: -1 });

export default mongoose.models.AuditEntry || mongoose.model<IAuditEntry>('AuditEntry', AuditEntrySchema);


