import mongoose, { Schema, Document } from 'mongoose';

export interface IEmployee extends Document {
  name: string;
  surname: string;
  email: string;
  phone: string;
  salary: number;
  currency: string;
  office: string;
  legalEntity: string;
  role?: string;
  department?: string;
  supervisor?: mongoose.Types.ObjectId;
  hiringEmployee?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EmployeeSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
    },
    surname: {
      type: String,
      required: [true, 'Surname is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: 0,
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      enum: ['USD', 'EUR', 'RUB', 'GBP'],
      default: 'USD',
    },
    office: {
      type: String,
      required: [true, 'Office is required'],
    },
    legalEntity: {
      type: String,
      required: [true, 'Legal entity is required'],
    },
    role: {
      type: String,
    },
    department: {
      type: String,
    },
    supervisor: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
    },
    hiringEmployee: {
      type: Schema.Types.ObjectId,
      ref: 'Employee',
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Employee || mongoose.model<IEmployee>('Employee', EmployeeSchema);
