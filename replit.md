# Oracle Reporting Platform

A dynamic web-based Oracle reporting and procedure execution platform with role-based access control and comprehensive data management capabilities.

## Overview

This is an enterprise-grade admin dashboard that connects to Oracle databases and provides:
- Dynamic reporting from Oracle Views with filtering and export capabilities
- Stored procedure execution with parameter auto-detection
- User and role management with granular permissions
- Audit logging for all database operations
- Customizable report branding

## Tech Stack

**Frontend:**
- React 18 with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components with Tailwind CSS
- Dark mode support

**Backend:**
- Express.js with TypeScript
- In-memory storage (MemStorage) for user/role/permission data
- Mock Oracle integration (ready for oracledb library integration)
- bcrypt for password hashing

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/ (Shadcn components)
│   │   │   ├── app-sidebar.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── pages/
│   │   │   ├── dashboard.tsx
│   │   │   ├── reports.tsx
│   │   │   ├── procedures.tsx
│   │   │   ├── users.tsx
│   │   │   ├── settings.tsx
│   │   │   └── login.tsx
│   │   └── App.tsx
├── server/
│   ├── routes.ts (API endpoints)
│   ├── storage.ts (Data layer)
│   └── index.ts
├── shared/
│   └── schema.ts (Shared types and schemas)
└── design_guidelines.md (UI/UX specifications)
```

## Features

### Dashboard
- Connection status indicator
- Statistics cards (views, procedures, users, executions)
- Recent activity feed

### Reports Module
- View list with search
- Dynamic data table with pagination
- Column-based filtering
- Export to PDF/CSV

### Procedures Module
- Procedure list with search
- Dynamic parameter form generation
- Execution history timeline
- Real-time status feedback

### User & Role Management
- User CRUD operations
- Role-based access control
- Permission matrix for Views and Procedures
- Active/Inactive user toggle

### Settings
- Oracle connection configuration
- Connection testing
- Report branding (header/footer customization)
- Export settings (page size, paper format)

## Default Credentials

Username: `admin`
Password: `admin`

## API Endpoints

### Authentication
- POST `/api/login` - User authentication

### Dashboard
- GET `/api/stats` - Dashboard statistics
- GET `/api/connection/status` - Connection status

### Oracle Connection
- GET `/api/connection` - Get connection config
- POST `/api/connection` - Save connection config
- POST `/api/connection/test` - Test connection

### Reports
- GET `/api/views` - List available views
- GET `/api/views/:viewName` - Get view data with filters

### Procedures
- GET `/api/procedures` - List available procedures
- GET `/api/procedures/:procedureName` - Get procedure details
- POST `/api/procedures/execute` - Execute procedure
- GET `/api/execution-history` - Get execution logs

### Users & Roles
- GET/POST `/api/users` - User management
- PATCH/DELETE `/api/users/:id` - Update/delete user
- GET/POST `/api/roles` - Role management
- GET/POST `/api/permissions` - Permission management

### Settings
- GET/POST `/api/settings` - Application settings

## Design System

The application follows Material Design principles with:
- Primary color: Blue (#4A90E2)
- Dark mode as default
- Enterprise-focused data tables
- Minimal animations for performance
- Consistent spacing (4, 6, 8, 12, 16px rhythm)
- Monospace fonts for database objects

## Future Enhancements

- Real Oracle database integration using oracledb
- Excel export with formatting
- Scheduled report generation
- Email notifications
- Data visualization dashboards
- Bulk user import
- Advanced filter builder with drag-and-drop
