# Sunshine Frontend - React + Vite + Tailwind CSS

React frontend for Sunshine Motorcycle Management System using Vite, React Router, and Tailwind CSS.

##  Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Docker Deployment

```bash
# Build image
docker build -t sunshine-frontend .

# Run container
docker run -p 3009:3000 sunshine-frontend
```

##  Project Structure

```
src/
 components/        # Common UI components (Button, Modal, Loading)
 hooks/            # Custom hooks (useLocalStorage, useDebounce)
 services/         # Main API configuration (Axios instance, base URL)
 types/            # Global types (User, CommonResponse, etc.)
 utils/            # Helper functions (formatDate, validation)

 features/         # Feature-based modules
    auth/        # Authentication module
       components/  # Login, ProtectedRoute
       hooks/      # useAuth
       services/   # authApi
       types.ts    # Auth types
   
    motorcycles/ # Motorcycles management
       components/  # MotorcycleList
       hooks/      # useMotorcycles
       services/   # motorcyclesApi
       types.ts    # Motorcycle types
   
    dashboard/   # Dashboard module
       components/
   
    layout/      # Layout module
       components/  # Main layout
   
    administration/  # NEW: Administration features
       Administration.tsx       # Hub page with 5 nav cards
       RoutePolicyBuilder.tsx   # CRUD for route policies
       SystemOpsProgram.tsx     # System operations config
       index.ts
   
    permissions/  # NEW: RBAC management
       components/
          PermissionManagement.tsx      # Main page
          PermissionUsersPanel.tsx      # User search
          UserRolesSection.tsx          # Role assignment
          EffectivePermissionsTable.tsx # Read-only permissions
       services/permissionsApi.ts       # API calls
       hooks/usePermissionManagement.ts # State management
       types.ts
       index.ts
   
    accounts/    # NEW: User accounts view
       AccountManagement.tsx    # Read-only user list
       index.ts
   
    [other features]...

 App.tsx          # Main routing
 main.tsx         # Entry point
```

##  Technologies

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **TypeScript** - Type safety

##  Configuration

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_BACKEND_URL=
VITE_APP_TITLE=Sunshine - ระบบจัดการมอเตอร์ไซค์
```

### Backend API Connection

If `VITE_BACKEND_URL` is empty, the frontend falls back to the current browser host on port `3008`. For local development, the Vite `/api` proxy also falls back to `http://localhost:3008`.

##  Available Scripts

- `npm run dev` - Start development server (http://localhost:3009)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Administration Features (New)

### Overview

5 administration pages accessible via `/administration` hub:

1. **Permissions** (`/permissions`)
   - Manage user roles and effective permissions
   - Search users, view/assign/remove roles
   - Read-only display of what each user can do (ดู/เพิ่ม/แก้/ยกเลิก/Export/พิมพ์)
   - Components: PermissionManagement, PermissionUsersPanel, UserRolesSection, EffectivePermissionsTable

2. **Accounts** (`/accounts`)
   - View-only list of all users and their assigned roles
   - Search by username or full name
   - Components: AccountManagement

3. **Menu Management** (`/menu-management`)
   - Coming soon - manage menu hierarchy and content

4. **Route Policies** (`/route-policy-builder`)
   - CRUD for API route authorization policies
   - Set auth_mode (PUBLIC, AUTH_ONLY, RBAC)
   - Link routes to menu_code + permission_code for RBAC
   - Components: RoutePolicyBuilder

5. **System Operations** (`/system-ops-program`)
   - Configuration form for system operations (backend_url, role_code, environment, dry_run, etc.)
   - Components: SystemOpsProgram

### Shared Utilities

**`src/shared/constants.ts`** - Centralized utilities to eliminate duplication:
- `unwrap()` - Extract nested data from API responses
- `ROLE_COLORS` - Color mapping for role badges (ADMIN=red, DEVOPS=purple, etc.)
- `ROLE_COLORS_WITH_BORDER` - Same with border styling

Used by: permissionsApi, PermissionUsersPanel, UserRolesSection, AccountManagement, RoutePolicyBuilder, SystemOpsProgram

### Routes Configuration

Routes in `src/routes/appRoutes.tsx`:
- `/administration` → Administration hub
- `/permissions` → PermissionManagement
- `/accounts` → AccountManagement
- `/menu-management` → MenuManagement
- `/route-policy-builder` → RoutePolicyBuilder
- `/system-ops-program` → SystemOpsProgram

All protected with `ProtectedMenuRoute` (requires `/administration` menu access)

