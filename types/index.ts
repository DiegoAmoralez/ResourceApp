export type UserRole = 'admin' | 'manager' | 'employee';

export interface User {
  _id?: string;
  email: string;
  name: string;
  role: UserRole;
  password?: string;
}

export interface Employee {
  _id?: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  salary: number;
  currency: string;
  office: string;
  legalEntity: string;
  position?: string; // Renamed from role
  department?: string;
  supervisor?: string;
  hiringManager?: string; // Renamed from hiringEmployee
  hireDate?: Date; // New field
  contractDuration?: string; // New field
  contractEndDate?: Date; // New field
  userId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ProjectStatus = 'active' | 'paused' | 'cancelled' | 'done' | 'planning' | 'on-hold';

export interface Project {
  _id?: string;
  name: string;
  startDate: Date;
  description?: string;
  status: ProjectStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LegalEntity {
  _id?: string;
  name: string;
  taxId: string;
  address: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
}

export interface DuplicateCheck {
  field: string;
  value: string;
  exists: boolean;
}

export interface ValidationStatus {
  isChecking: boolean;
  hasError: boolean;
  errorMessage?: string;
}

export interface AuditEntry {
  _id?: string;
  entityType: 'employee' | 'project' | 'legalEntity';
  entityId: string;
  action: 'create' | 'update' | 'delete';
  changes: {
    field: string;
    oldValue?: any;
    newValue?: any;
  }[];
  userId?: string;
  userName: string;
  timestamp: Date;
  ipAddress?: string;
}
