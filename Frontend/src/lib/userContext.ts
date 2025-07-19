// User context and authentication utilities

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: 'platform_owner' | 'admin' | 'farmer';
  permissions: string[];
}

// Mock current user - in a real app this would come from authentication
export const getCurrentUser = (): CurrentUser => {
  return {
    id: 'user-platform-owner-1',
    name: 'John Connors',
    email: 'john.connors@waqti.com',
    role: 'platform_owner',
    permissions: [
      'manage_users',
      'manage_platform',
      'view_analytics',
      'manage_settings',
      'approve_requests'
    ]
  };
};

// Check if current user can delete a specific user
export const canDeleteUser = (targetUserId: string, targetUserRole: string): boolean => {
  const currentUser = getCurrentUser();
  
  // Platform owners cannot delete themselves
  if (currentUser.id === targetUserId) {
    return false;
  }
  
  // Platform owners cannot delete other platform owners
  if (currentUser.role === 'platform_owner' && targetUserRole === 'platform_owner') {
    return false;
  }
  
  // Only platform owners and admins can delete users
  return currentUser.role === 'platform_owner' || currentUser.role === 'admin';
};

// Check if current user can perform specific actions
export const hasPermission = (permission: string): boolean => {
  const currentUser = getCurrentUser();
  return currentUser.permissions.includes(permission);
};

// Check if user is platform owner
export const isPlatformOwner = (): boolean => {
  const currentUser = getCurrentUser();
  return currentUser.role === 'platform_owner';
};

// Get protection message for self-deletion attempts
export const getSelfProtectionMessage = (): string => {
  return "As the platform owner, your account is protected and cannot be deleted for security reasons.";
};
