import mongoose, { Schema, Document } from 'mongoose';

export interface ILegalEntity extends Document {
  name: string;
  taxId: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}

const LegalEntitySchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Legal entity name is required'],
      unique: true,
    },
    taxId: {
      type: String,
      required: [true, 'Tax ID is required'],
      unique: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.LegalEntity || mongoose.model<ILegalEntity>('LegalEntity', LegalEntitySchema);
