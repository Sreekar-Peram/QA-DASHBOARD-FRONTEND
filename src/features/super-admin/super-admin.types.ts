export interface AdminUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  isSuperadmin: boolean;
  roles: string[];
}

export interface AdminProject {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
}

export interface AdminPermission {
  id: string;
  userId: string;
  projectId: string;
  projectName?: string;
  userEmail?: string;
  permissionId?: string;
  isAdmin: boolean;
  canManage: boolean;
  isRead: boolean;
  isCreate: boolean;
  isUpdate: boolean;
  isDelete: boolean;
}

export interface CreateUserDTO {
  email: string;
  password?: string;
  firstName?: string;
  lastName?: string;
}

export interface UpdateUserDTO {
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
}

export interface CreateProjectDTO {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface UpsertPermissionDTO {
  userId: string;
  projectId: string;
  isAdmin?: boolean;
  canManage?: boolean;
  isRead?: boolean;
  isCreate?: boolean;
  isUpdate?: boolean;
  isDelete?: boolean;
}
