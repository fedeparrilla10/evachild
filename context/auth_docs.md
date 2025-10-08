# Authentication & Authorization System

## Overview

This document describes the authentication and role-based access control (RBAC) implementation for the application. The system supports two roles: **ADMIN** and **TEACHER**, each with different permission levels.

## Project Structure

```
src/
├── components/
│   ├── common/          # Buttons, inputs, modals, etc.
│   ├── layout/          # Header, Sidebar, Footer
│   ├── forms/           # Specific forms
│   └── auth/            # ProtectedRoute component only
├── pages/
│   ├── auth/            # Login, Register
│   ├── children/        # Children list and detail
│   ├── evaluations/
│   ├── milestones/
│   ├── dashboard/       # Single adaptive Dashboard
│   └── users/           # User management (admin only)
├── services/
│   ├── api.js           # Axios instance with interceptors
│   ├── authService.js
│   ├── childService.js
│   └── evaluationService.js
├── hooks/
│   ├── useAuth.js       # Main hook with user, isAdmin, isTeacher variables
│   └── useChildren.js
├── context/
│   └── AuthContext.js   # Authentication context provider
├── utils/
│   ├── constants.js
│   ├── helpers.js
│   └── permissions.js   # Simple RBAC system
└── App.jsx
```

## Implementation Steps

### Step 1: Simple Permission System

Create a centralized permission system in `utils/permissions.js`:

```javascript
// utils/permissions.js
const PERMISSIONS = {
  ADMIN: {
    children: ['view', 'create', 'edit', 'delete', 'move'],
    evaluations: ['view', 'create', 'edit', 'delete'],
    users: ['view', 'create', 'edit', 'delete'],
    classes: ['view', 'create', 'edit', 'delete']
  },
  TEACHER: {
    children: ['view', 'edit', 'move'],
    evaluations: ['view', 'create', 'edit'],
    users: [],
    classes: ['view']
  }
};

export const canUser = (userRole, resource, action) => {
  return PERMISSIONS[userRole]?.[resource]?.includes(action) || false;
};
```

### Step 2: Authentication Context

Create the authentication context in `context/AuthContext.js`:

```javascript
// context/AuthContext.js
import { createContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for token on load
    const token = localStorage.getItem('token');
    if (token) {
      // Validate token or fetch user data
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    setUser(response.user);
    return response;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Step 3: useAuth Hook with Variables (not methods)

Create the main authentication hook in `hooks/useAuth.js`:

```javascript
// hooks/useAuth.js
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { canUser } from '../utils/permissions';

export const useAuth = () => {
  const { user, login, logout, loading } = useContext(AuthContext);

  // Simple variables, not methods
  const isAuthenticated = !!user;
  const isAdmin = user?.role?.name === 'ADMIN';
  const isTeacher = user?.role?.name === 'TEACHER';
  const userRole = user?.role?.name || null;

  // Helper function for permissions
  const can = (resource, action) => {
    if (!user) return false;
    return canUser(user.role.name, resource, action);
  };

  return {
    user,
    login,
    logout,
    loading,
    isAuthenticated,
    isAdmin,
    isTeacher,
    userRole,
    can
  };
};
```

### Step 4: Simple ProtectedRoute Component

Create the route protection component in `components/auth/ProtectedRoute.jsx`:

```javascript
// components/auth/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const ProtectedRoute = ({
  children,
  requireAdmin = false,
  requirePermission = null
}) => {
  const { isAuthenticated, isAdmin, can } = useAuth();

  // Not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Requires admin
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" />;
  }

  // Requires specific permission
  if (requirePermission) {
    const [resource, action] = requirePermission.split(':');
    if (!can(resource, action)) {
      return <Navigate to="/dashboard" />;
    }
  }

  return children;
};
```

### Step 5: Configure Routes in App.jsx

Set up the routing structure:

```javascript
// App.jsx
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected - All authenticated users */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/children" element={
          <ProtectedRoute>
            <ChildrenList />
          </ProtectedRoute>
        } />

        {/* Admin only */}
        <Route path="/users" element={
          <ProtectedRoute requireAdmin>
            <UserManagement />
          </ProtectedRoute>
        } />

        {/* Specific permission required */}
        <Route path="/evaluations/create" element={
          <ProtectedRoute requirePermission="evaluations:create">
            <CreateEvaluation />
          </ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  );
}
```

### Step 6: Usage in Components

Example of using auth in a component:

```javascript
// pages/children/ChildrenList.jsx
import { useAuth } from '../../hooks/useAuth';

const ChildrenList = () => {
  const { isAdmin, can } = useAuth();
  const [children, setChildren] = useState([]);

  useEffect(() => {
    // Admin sees all, teacher only their class
    const fetchChildren = async () => {
      const data = isAdmin
        ? await childService.getAll()
        : await childService.getByTeacher();
      setChildren(data);
    };
    fetchChildren();
  }, [isAdmin]);

  return (
    <div>
      <h1>Children List</h1>

      {can('children', 'create') && (
        <button>Add Child</button>
      )}

      {children.map(child => (
        <Card key={child.id}>
          <h3>{child.name}</h3>
          {can('children', 'edit') && (
            <button>Edit</button>
          )}
          {can('children', 'delete') && (
            <button>Delete</button>
          )}
        </Card>
      ))}
    </div>
  );
};
```

### Step 7: API Service with Token

Set up axios with authentication interceptors:

```javascript
// services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
});

// Interceptor to include token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor to handle errors
api.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

## Summary

The authentication system provides:

- **Clear permissions** in a single file (`permissions.js`)
- **Simple context** that manages login/logout
- **useAuth hook** with boolean variables (not methods)
- **Single flexible ProtectedRoute** component
- **Simple usage** in components with `isAdmin`, `isTeacher`, `can()`

## Role Permissions

### ADMIN
- Full access to all resources
- Can manage users
- Can create, edit, delete all records

### TEACHER
- Limited access to children and evaluations
- Can only view their assigned classes
- Cannot manage users or delete records
