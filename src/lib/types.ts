import { ObjectId } from "mongodb";

export type Role = 'ADMIN' | 'SECRETARY' | 'DISCIPLINARIAN' | 'PRESIDENT' | 'SINGER' | 'SECTION_LEADER';

// ============================================
// ROLE DUTIES AND PERMISSIONS DEFINITIONS
// ============================================

/**
 * Permission categories for system actions
 */
export type PermissionCategory =
  // User Management
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'users:activate'
  | 'users:deactivate'
  // Announcement Management
  | 'announcements:read'
  | 'announcements:write'
  | 'announcements:delete'
  | 'announcements:publish'
  // Event Management
  | 'events:read'
  | 'events:write'
  | 'events:delete'
  // Rehearsal Management
  | 'rehearsals:read'
  | 'rehearsals:write'
  | 'rehearsals:delete'
  // Service Management
  | 'services:read'
  | 'services:write'
  | 'services:delete'
  // Attendance Management
  | 'attendance:read'
  | 'attendance:write'
  | 'attendance:mark'
  | 'attendance:reports'
  // Claims Management
  | 'claims:read'
  | 'claims:write'
  | 'claims:resolve'
  // Reports & Analytics
  | 'reports:read'
  | 'reports:export'
  | 'reports:attendance'
  // System Administration
  | 'system:settings'
  | 'system:logs';

/**
 * Admin role duties - Full system access and oversight
 */
export const ADMIN_DUTIES: {
  name: string;
  description: string;
  permissions: PermissionCategory[];
  categories: string[];
}[] = [
  {
    name: 'User Management',
    description: 'Full control over user accounts including registration, activation, deactivation, and deletion',
    permissions: ['users:read', 'users:write', 'users:delete', 'users:activate', 'users:deactivate'],
    categories: ['User Management']
  },
  {
    name: 'Announcement Management',
    description: 'Create, publish, edit, and delete announcements for all members',
    permissions: ['announcements:read', 'announcements:write', 'announcements:delete', 'announcements:publish'],
    categories: ['Communication']
  },
  {
    name: 'Event Oversight',
    description: 'View and manage all events including rehearsals and services',
    permissions: ['events:read', 'events:write', 'events:delete'],
    categories: ['Event Management']
  },
  {
    name: 'Rehearsal Oversight',
    description: 'View all rehearsals and manage attendance records',
    permissions: ['rehearsals:read', 'rehearsals:write'],
    categories: ['Event Management']
  },
  {
    name: 'Service Oversight',
    description: 'View all church services and manage service-related records',
    permissions: ['services:read', 'services:write'],
    categories: ['Event Management']
  },
  {
    name: 'Attendance Management',
    description: 'Mark, view, and manage attendance for all events and generate attendance reports',
    permissions: ['attendance:read', 'attendance:write', 'attendance:mark', 'attendance:reports'],
    categories: ['Attendance']
  },
  {
    name: 'Reports & Analytics',
    description: 'Access and export various reports including attendance analytics',
    permissions: ['reports:read', 'reports:export', 'reports:attendance'],
    categories: ['Reports']
  },
  {
    name: 'Claims Review',
    description: 'View and review claims submitted by members',
    permissions: ['claims:read', 'claims:resolve'],
    categories: ['Discipline']
  },
  {
    name: 'System Administration',
    description: 'Access system settings and view system logs',
    permissions: ['system:settings', 'system:logs'],
    categories: ['Administration']
  }
];

/**
 * Secretary role duties - Administrative and coordination tasks
 */
export const SECRETARY_DUTIES: {
  name: string;
  description: string;
  permissions: PermissionCategory[];
  categories: string[];
}[] = [
  {
    name: 'User Registration',
    description: 'Register new users and manage user profiles',
    permissions: ['users:read', 'users:write'],
    categories: ['User Management']
  },
  {
    name: 'Announcement Creation',
    description: 'Create and publish announcements for members',
    permissions: ['announcements:read', 'announcements:write', 'announcements:publish'],
    categories: ['Communication']
  },
  {
    name: 'Rehearsal Scheduling',
    description: 'Schedule, manage, and coordinate rehearsals',
    permissions: ['rehearsals:read', 'rehearsals:write', 'rehearsals:delete'],
    categories: ['Event Management']
  },
  {
    name: 'Service Coordination',
    description: 'Schedule, manage, and coordinate church services',
    permissions: ['services:read', 'services:write', 'services:delete'],
    categories: ['Event Management']
  },
  {
    name: 'Attendance Tracking',
    description: 'Track and mark attendance for rehearsals and services',
    permissions: ['attendance:read', 'attendance:write', 'attendance:mark'],
    categories: ['Attendance']
  },
  {
    name: 'Event Reports',
    description: 'View event-related reports and attendance summaries',
    permissions: ['reports:read'],
    categories: ['Reports']
  }
];

/**
 * Helper function to get all permissions for a role
 */
export function getRolePermissions(role: Role): PermissionCategory[] {
  switch (role) {
    case 'ADMIN':
      return ADMIN_DUTIES.flatMap(duty => duty.permissions);
    case 'SECRETARY':
      return SECRETARY_DUTIES.flatMap(duty => duty.permissions);
    case 'DISCIPLINARIAN':
      return ['claims:read', 'claims:write', 'claims:resolve', 'attendance:read', 'events:read'];
    case 'PRESIDENT':
      return ADMIN_DUTIES.flatMap(duty => duty.permissions);
    case 'SINGER':
      return ['announcements:read', 'attendance:write', 'claims:write', 'events:read', 'rehearsals:read'];
    case 'SECTION_LEADER':
      return ['attendance:read', 'attendance:mark', 'events:read', 'rehearsals:read'];
    default:
      return [];
  }
}

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: Role, permission: PermissionCategory): boolean {
  return getRolePermissions(role).includes(permission);
}

export interface User {
    id: string;
    firstName?: string;
    lastName?: string;
    fullName?: string;
    username?: string;
    profileImage?: string;
    email?: string;
    role?: Role;
    registrationNumber?: string;
    isActive?: boolean;
    forcePasswordChange?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface UserDocument extends Document {
  _id: ObjectId;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  username?: string;
  profileImage?: string;
  email: string;
  password?: string; 
  role: Role;
  registrationNumber?: string;
  isActive?: boolean;
  forcePasswordChange?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type AnnouncementPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Announcement {
  id: string;
  title: string;
  message: string;
  priority?: AnnouncementPriority;
  createdBy: User;
  createdAt: Date;
}

export type TUser = User;

export type EventType = 'REHEARSAL' | 'SERVICE' | 'OTHER';
export interface Event {
  id: string;
  title: string;
  type: EventType;
  date: string;
  attendees: any[];
}

export type ClaimStatus = 'PENDING' | 'IN_REVIEW' | 'RESOLVED' | 'REJECTED';
export type ClaimSeverity = 'LOW' | 'MEDIUM' | 'HIGH';
export interface Claim {
  id: string;
  title: string;
  description?: string;
  severity: ClaimSeverity;
  status: ClaimStatus;
  createdAt: string | Date;
  attachment?: string;
  isAnonymous?: boolean;
  submittedById?: string;
  submittedBy?: User;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';
export interface Attendance {
  id: string;
  userId?: string;
  eventId?: string;
  user?: User;
  event?: Event;
  status: AttendanceStatus;
}

export interface Rehearsal {
    id: string;
    title: string;
    date: string;
    time: string;
    notes?: string;
    attendees: ObjectId[];
    createdById: ObjectId;
}

export interface RehearsalDocument extends Document {
    _id: ObjectId;
    title: string;
    date: Date;
    time: string;
    notes?: string;
    attendees: ObjectId[];
    createdById: ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export type ServiceType = 'Amateraniro ya 1' | 'Amateraniro ya 2' | 'Amateraniro ya 3';

export interface Service {
    id: string;
    title: string;
    date: string;
    time: string;
    serviceType: ServiceType;
    createdById: ObjectId;
}

export interface Notification {
    id: string;
    userId: ObjectId;
    rehearsalId?: ObjectId;
    serviceId?: ObjectId;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: Date;
}
