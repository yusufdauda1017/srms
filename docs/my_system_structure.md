# SRMS (Student Records Management System) - Complete System Structure

**Date**: March 20, 2026  
**Version**: 1.0  
**Status**: Phase 0-4 Complete | Phase 5+ Pending Implementation

---

## 🎯 System Overview

**SRMS** is a **Production-Grade Multi-Tenant SaaS Platform** for managing academic records across unlimited educational institutions with complete data isolation.

### Core Architecture
- **Multi-Tenant**: One system, unlimited institutions
- **Technology Stack**: Node.js + Express + React + PostgreSQL + Redis
- **Deployment Ready**: Docker Compose configuration included
- **Data Isolation**: Each institution has isolated database
- **Two-Portal Design**: Platform Admin Portal + Institution Admin Portal

---

## 📁 Complete Directory Structure

```
srms/
├── 📄 README.md                          # Project overview & setup guide
├── 📄 package.json                       # Root dependencies
│
├── 📂 backend/                           # Node.js/Express API Server
│   ├── 📄 package.json                   # Backend dependencies (Express, Prisma, TypeScript)
│   ├── 📄 tsconfig.json                  # TypeScript configuration
│   ├── 📄 jest.config.js                 # Testing configuration
│   ├── 📄 check-logos.ts                 # Logo validation utility
│   │
│   ├── 📂 prisma/                        # Database schema & migrations
│   │   ├── 📄 schema.prisma              # Platform database schema (Phases 1-4)
│   │   ├── 📄 schema-tenant.prisma       # Tenant database schema (Phases 5-10)
│   │   ├── 📄 migration_lock.toml        # Migration lock file
│   │   └── 📂 migrations/                # Database migrations
│   │       ├── 📂 20260315140322_init/
│   │       ├── 📂 20260315140323_add_subscription_dates/
│   │       ├── 📂 20260317135657_add_brand_colors/
│   │       ├── 📂 20260317143014_add_address_institution_type/
│   │       ├── 📂 add_institution_admins/
│   │       └── 📂 tenant_template_init_users/
│   │
│   ├── 📂 src/                           # Source code
│   │   ├── 📄 index.ts                   # Server entry point
│   │   │
│   │   ├── 📂 config/                    # Configuration
│   │   │   └── 📄 database.ts            # Database connection manager
│   │   │
│   │   ├── 📂 middleware/                # Express middleware
│   │   │   ├── 📄 errorHandler.ts        # Global error handler
│   │   │   ├── 📄 setTenantContext.ts    # Set tenant in request context
│   │   │   └── 📄 tenantDetection.ts     # Detect tenant from subdomain
│   │   │
│   │   ├── 📂 routes/                    # API routes
│   │   │   ├── 📄 index.ts               # Route aggregator
│   │   │   ├── 📄 audit.ts               # Audit logs endpoints
│   │   │   ├── 📄 auth.ts                # Authentication endpoints
│   │   │   ├── 📄 institution.ts         # Institution management
│   │   │   └── 📄 institution-users.ts   # Institution users management
│   │   │
│   │   ├── 📂 services/                  # Business logic
│   │   │   ├── 📄 auditService.ts        # Audit logging service
│   │   │   ├── 📄 connectionPoolManager.ts   # Database connection pooling
│   │   │   ├── 📄 redis.ts               # Redis client & caching
│   │   │   ├── 📄 tenantContext.ts       # Tenant context management
│   │   │   └── 📄 emailService.ts        # Email notifications (planned)
│   │   │
│   │   ├── 📂 types/                     # TypeScript definitions
│   │   │   └── 📄 express.d.ts           # Express type extensions
│   │   │
│   │   ├── 📂 utils/                     # Utility functions
│   │   │   ├── 📄 jwt.ts                 # JWT token management
│   │   │   ├── 📄 logger.ts              # Logging utility
│   │   │   └── 📄 tenantDbManager.ts     # Tenant database manager
│   │   │
│   │   └── 📂 tests/                     # Testing
│   │       ├── 📄 e2e.test.ts            # End-to-end tests
│   │       ├── 📄 security.test.ts       # Security tests
│   │       ├── 📄 setup.ts               # Test setup
│   │       └── 📄 README.md              # Testing documentation
│   │
│   ├── 📂 public/                        # Static assets
│   │   └── 📂 uploads/
│   │       └── 📂 logos/                 # Institution logos storage
│   │
│   └── 📂 scripts/                       # Database & utility scripts
│       ├── 📄 init-tenant-databases.ts   # Initialize tenant databases
│       ├── 📄 init-tenant-users-tables.ts  # Initialize user tables
│       ├── 📄 seed-institutions.ts       # Seed institution data
│       └── 📄 seed-subscriptions.ts      # Seed subscription data
│
├── 📂 frontend/                          # React/Vite Frontend
│   ├── 📄 package.json                   # Frontend dependencies (React, Tailwind)
│   ├── 📄 tsconfig.json                  # TypeScript configuration
│   ├── 📄 vite.config.ts                 # Vite build configuration
│   ├── 📄 tailwind.config.ts             # Tailwind CSS configuration
│   ├── 📄 postcss.config.cjs             # PostCSS configuration
│   ├── 📄 components.json                # Component library config
│   ├── 📄 index.html                     # HTML entry point
│   ├── 📄 vite-env.d.ts                  # Vite environment types
│   │
│   ├── 📂 src/                           # React source code
│   │   ├── 📄 main.tsx                   # React entry point
│   │   ├── 📄 App.tsx                    # Root component with routing
│   │   ├── 📄 index.css                  # Global styles
│   │   ├── 📄 vite-env.d.ts              # Vite types
│   │   │
│   │   ├── 📂 components/                # Reusable React components
│   │   │   ├── 📄 AdminLayout.tsx        # Admin portal layout wrapper
│   │   │   ├── 📄 AuthLayout.tsx         # Authentication layout
│   │   │   ├── 📄 LandingLayout.tsx      # Landing page layout
│   │   │   ├── 📄 TenantLayout.tsx       # Institution portal layout
│   │   │   ├── 📄 Sidebar.tsx            # Navigation sidebar (with all admin routes)
│   │   │   ├── 📄 Header.tsx             # Top header component
│   │   │   ├── 📄 Footer.tsx             # Footer component
│   │   │   ├── 📄 Button.tsx             # Reusable button component
│   │   │   ├── 📄 Modal.tsx              # Reusable modal component
│   │   │   ├── 📄 Dropdown.tsx           # Dropdown selector
│   │   │   ├── 📄 DatePicker.tsx         # Date picker component
│   │   │   ├── 📄 Tooltip.tsx            # Tooltip component
│   │   │   ├── 📄 ThemeProvider.tsx      # Dark/Light theme provider
│   │   │   ├── 📄 ThemeToggle.tsx        # Theme switcher button
│   │   │   ├── 📄 CreateInstitutionModal.tsx  # Institution creation modal
│   │   │   ├── 📄 InstitutionDetailModal.tsx  # Institution detail modal
│   │   │   ├── 📄 ReAuthModal.tsx        # Re-authentication modal
│   │   │   ├── 📄 InactivityWarningModal.tsx  # Inactivity warning
│   │   │   └── 📄 useActivityTracker.tsx # Activity tracking hook
│   │   │
│   │   ├── 📂 pages/                     # Page components (routes)
│   │   │   ├── 📂 public/                # Public pages (no auth required)
│   │   │   │   ├── 📄 LandingPage.tsx    # Main landing page
│   │   │   │   └── 📄 LoginPage.tsx      # Multi-portal login page
│   │   │   │
│   │   │   ├── 📂 admin/                 # Platform admin portal pages
│   │   │   │   ├── 📄 Dashboard.tsx      # Admin dashboard [✅ COMPLETED]
│   │   │   │   ├── 📄 Institutions.tsx   # Manage institutions [✅ COMPLETED]
│   │   │   │   ├── 📄 Users.tsx          # Platform users [✅ COMPLETED]
│   │   │   │   ├── 📄 InstitutionUsers.tsx  # Manage institution admins [✅ COMPLETED]
│   │   │   │   └── 📄 Settings.tsx       # Platform settings [✅ COMPLETED]
│   │   │   │
│   │   │   └── 📂 institution/           # Institution admin portal pages
│   │   │       ├── 📄 Dashboard.tsx      # Institution dashboard [✅ COMPLETED - MODERNIZED]
│   │   │       ├── 📄 Users.tsx          # Institution users [✅ COMPLETED]
│   │   │       │
│   │   │       ├── 📄 Students.tsx       # 🔄 [PENDING - Phase 5]
│   │   │       ├── 📄 Courses.tsx        # 🔄 [PENDING - Phase 6]
│   │   │       ├── 📄 Departments.tsx    # 🔄 [PENDING - Phase 6]
│   │   │       ├── 📄 Enrollment.tsx     # 🔄 [PENDING - Phase 8]
│   │   │       ├── 📄 Registration.tsx   # 🔄 [PENDING - Phase 8]
│   │   │       ├── 📄 Grades.tsx         # 🔄 [PENDING - Phase 9]
│   │   │       ├── 📄 Transcripts.tsx    # 🔄 [PENDING - Phase 9]
│   │   │       ├── 📄 GradeReports.tsx   # 🔄 [PENDING - Phase 9]
│   │   │       ├── 📄 Fees.tsx           # 🔄 [PENDING - Phase 7]
│   │   │       ├── 📄 Invoices.tsx       # 🔄 [PENDING - Phase 7]
│   │   │       ├── 📄 Payments.tsx       # 🔄 [PENDING - Phase 10]
│   │   │       ├── 📄 Billing.tsx        # 🔄 [PENDING - Phase 10]
│   │   │       ├── 📄 Institution.tsx    # 🔄 [PENDING - Institution settings]
│   │   │       ├── 📄 Settings.tsx       # 🔄 [PENDING - Institution settings]
│   │   │       ├── 📄 AuditLogs.tsx      # 🔄 [PENDING - Audit tracking]
│   │   │       └── 📄 Activity.tsx       # 🔄 [PENDING - Activity monitoring]
│   │   │
│   │   ├── 📂 contexts/                  # React context providers
│   │   │   └── 📄 SidebarContext.tsx     # Sidebar open/close state
│   │   │
│   │   ├── 📂 hooks/                     # Custom React hooks
│   │   │   └── 📄 useSessionValidator.ts # Session validation logic
│   │   │
│   │   ├── 📂 stores/                    # Zustand state management
│   │   │   └── 📄 authStore.ts           # Authentication & user state
│   │   │
│   │   ├── 📂 services/                  # API client & services
│   │   │   └── 📄 apiClient.ts           # Axios-based API client with interceptors
│   │   │
│   │   ├── 📂 utils/                     # Utility functions
│   │   │   ├── 📄 tenantDetection.ts     # Detect tenant from URL
│   │   │   ├── 📄 tokenUtils.ts          # Token management
│   │   │   ├── 📄 toastHelper.ts         # Toast notification helper
│   │   │   └── 📄 utils.ts               # General utilities
│   │   │
│   │   ├── 📂 lib/                       # Library exports
│   │   │   └── 📄 utils.ts               # Exported utilities
│   │   │
│   │   └── 📂 data/                      # Static data files
│   │       └── 📄 lgas.ts                # Local Government Areas (Nigeria)
│   │
│   ├── 📂 public/                        # Static assets
│   │   └── [favicon, images, etc.]
│   │
│   └── 📂 node_modules/                  # Dependencies (not in repo)
│
├── 📂 docs/                              # Documentation
│   ├── 📄 README.md                      # This file
│   ├── 📄 SRMS_PRD_TypeScript.md         # Product Requirements Document
│   ├── 📄 SRMS_Implementation_Plan.md    # Implementation roadmap & phases
│   ├── 📄 SRMS_Database_Schema.md        # Complete database schema (Phases 1-10)
│   ├── 📄 SRMS_Developer_Guidelines.md   # Development best practices
│   ├── 📄 IHMS_to_SRMS_Replacement_Mapping.md  # Legacy system mapping
│   └── 📄 my_system_structure.md         # THIS FILE - System structure overview
│
└── 📂 scripts/                           # Root-level scripts
    └── 📄 init-databases.sql             # Database initialization SQL


```

---

## 📊 Implementation Status

### ✅ Completed (Phase 0-4: Foundation)

#### Frontend Pages (7/12 Core Pages Completed)
| Portal | Page | Status | Features |
|--------|------|--------|----------|
| **Public** | Landing | ✅ | Home page with features |
| **Public** | Login | ✅ | Multi-portal login (Admin/Institution) |
| **Admin** | Dashboard | ✅ | Admin overview, metrics, quick actions |
| **Admin** | Institutions | ✅ | Create/Edit/Delete institutions |
| **Admin** | Users | ✅ | Platform user management |
| **Admin** | InstitutionUsers | ✅ | Institution admin assignment |
| **Admin** | Settings | ✅ | Platform configuration |
| **Institution** | Dashboard | ✅ | Modernized with glassmorphism, 2026 design |
| **Institution** | Users | ✅ | Institution user management |

#### Backend Features (Phase 1-4)
- ✅ Multi-tenant architecture with automatic tenant detection
- ✅ Database connection pooling for performance
- ✅ Redis caching for session management
- ✅ JWT authentication with refresh tokens
- ✅ Comprehensive audit logging
- ✅ Error handling & validation middleware
- ✅ Role-based access control (RBAC)
- ✅ Subscription management (free/premium/enterprise)
- ✅ Institutional branding (colors, logos)
- ✅ Domain management (custom + subdomain)

#### Database (Phase 1-4 - Platform DB)
| Table | Purpose | Status |
|-------|---------|--------|
| `institutions` | Core institution data | ✅ |
| `domains` | Institution domains & subdomains | ✅ |
| `subscriptions` | Plan & billing info | ✅ |
| `subscription_features` | Feature flags per plan | ✅ |
| `platform_users` | Platform admin users | ✅ |
| `institution_users` | Institution admin users | ✅ |
| `institution_admins` | Admin assignments | ✅ |
| `audit_logs` | System audit trail | ✅ |
| `settings` | System configuration | ✅ |
| `roles` | Role definitions | ✅ |
| `permissions` | Permission definitions | ✅ |
| `role_permissions` | Role-permission mapping | ✅ |

#### Technology Stack
- **Frontend**: React 18.x, Vite 5.x, Tailwind CSS, Zustand, Lucide Icons
- **Backend**: Node.js 20.x, Express.js, TypeScript
- **Database**: PostgreSQL 16.x (Platform) + PostgreSQL 16.x (Tenants)
- **Caching**: Redis 7.x
- **ORM**: Prisma Client
- **Testing**: Jest
- **Deployment**: Docker Compose

---

### 🔄 Pending Implementation (Phase 5-10 + Role Dashboards)

#### Phase 5: Student Management (4 Pages)
```
Students.tsx → List all students, create/edit student profiles
├── Student List (sortable, filterable)
├── Student Profile (details, contact, academic history)
├── Bulk Upload (CSV import)
└── Search & Filter (by name, ID, department)
```

#### Phase 6: Course Management (6 Pages)
```
Courses.tsx → Manage courses & curriculum
Departments.tsx → Manage academic departments
├── Department List/Management
├── Course List/Management
├── Course Units/Components
└── Course Prerequisites
```

#### Phase 7: Fee Management (5 Pages)
```
Fees.tsx → Fee structure management
Invoices.tsx → Student fee invoices
├── Fee Categories
├── Fee Structures (by level/program)
├── Fee Exceptions (scholarships, waivers)
├── Bulk Invoicing
└── Fee Policies
```

#### Phase 8: Enrollment & Registration (4 Pages)
```
Enrollment.tsx → Enrollment period setup
Registration.tsx → Course registration by students
├── Enrollment Periods (open/close dates)
├── Course Registration (with form validation)
├── Course Capacity Management
└── Registration History
```

#### Phase 9: Grade Management (5 Pages)
```
Grades.tsx → Grade entry by lecturers
Transcripts.tsx → Student transcripts
GradeReports.tsx → Grade analytics
├── Grade Entry (item analysis)
├── Grade Policies (GPA calc, grading scale)
├── Grade Disputes (appeals handling)
├── Transcripts (official & unofficial)
└── Grade Reports (class performance)
```

#### Phase 10: Payment Processing (5 Pages)
```
Payments.tsx → Payment gateway integration
Billing.tsx → Billing & revenue management
├── Payment Gateway Config
├── Online Payments (Paystack, Flutterwave)
├── Payment Settlements
├── Payment History
└── Revenue Dashboard
```

#### Institutional Settings (3 Pages)
```
Institution.tsx → Institution profile & branding
Settings.tsx → Institution-level settings
AuditLogs.tsx → Institutional audit trail
Activity.tsx → Real-time activity monitoring
```

#### Role-Specific Dashboards (6 Dashboards)
- Admin Dashboard (institutional admin view)
- HOD Dashboard (department head view)
- Lecturer Dashboard (teaching staff view)
- Student Dashboard (student portal view)
- Accountant Dashboard (finance officer view)
- Admission Officer Dashboard (admissions view)

---

## 🗄️ Database Schema Overview

### Platform Database (Shared across all institutions)
```
Platform DB (yusrms_main)
├── institutions (id, name, subdomain, email, website_url, description, is_active)
├── domains (id, institution_id, domain_url, is_custom, is_active)
├── subscriptions (id, institution_id, plan, start_date, end_date, status)
├── subscription_features (id, subscription_id, feature_name, is_enabled)
├── platform_users (id, email, password_hash, first_name, last_name, is_active)
├── institution_users (id, institution_id, email, password_hash, first_name, last_name, role_id)
├── institution_admins (id, institution_id, platform_user_id, institution_user_id, role)
├── audit_logs (id, user_id, action, table_name, record_id, old_value, new_value, timestamp)
├── settings (id, key, value, description)
├── roles (id, name, description)
├── permissions (id, name, description)
└── role_permissions (id, role_id, permission_id)
```

### Tenant Database (Isolated per institution - e.g., gsu_main)
```
Tenant DB (gsu_main, fuk_main, atbu_main, etc.)
├── students (id, first_name, last_name, email, student_id, date_of_birth, admission_date, status)
├── departments (id, name, code, head_id, description, is_active)
├── courses (id, code, name, description, credit_units, department_id, semester)
├── course_units (id, course_id, unit_name, description, credit_hours)
├── course_prerequisites (id, course_id, prerequisite_course_id)
├── enrollments (id, student_id, course_id, semester, status, grade, gpa)
├── fees (id, fee_type, amount, description, is_active)
├── fee_structures (id, program_id, level, fee_id, amount)
├── fee_exceptions (id, student_id, fee_id, amount, reason, status)
├── invoices (id, student_id, amount_due, amount_paid, due_date, status)
├── grades (id, student_id, course_id, assessment_score, exam_score, total_score, grade_point)
├── grade_policies (id, program_id, grading_scale, gpa_calculation_method)
├── transcripts (id, student_id, generated_date, content)
├── payments (id, invoice_id, student_id, amount, payment_method, payment_date, status)
├── payment_gateways (id, provider, api_key, secret_key, is_active)
└── audit_logs (id, user_id, action, table_name, record_id, timestamp)
```

---

## 🚀 Technology Stack

### Frontend
```
React 18.3.1          - UI rendering
Vite 5.x              - Build tool
TypeScript 5.x        - Type safety
Tailwind CSS 3.x      - Styling
Zustand 4.x           - State management
Axios                 - HTTP client
React Router 6.x      - Routing
Lucide React          - Icons (45+ icons)
Sonner                - Toast notifications
```

### Backend
```
Node.js 20.x          - Runtime
Express.js 4.x        - Web framework
TypeScript 5.x        - Type safety
Prisma Client         - ORM
PostgreSQL 16.x       - Database
Redis 7.x             - Caching
JWT                   - Authentication
Bcrypt                - Password hashing
```

### DevOps
```
Docker                - Containerization
Docker Compose        - Orchestration
Jest                  - Testing
```

---

## 🔐 Security Features

✅ **Authentication & Authorization**
- JWT-based authentication with refresh tokens
- Password hashing with bcrypt
- Session management with Redis
- Role-based access control (RBAC)

✅ **Data Protection**
- Complete tenant isolation (no cross-tenant data leaks)
- Encrypted database connections
- Audit logging for all actions
- SQL injection prevention (Prisma)

✅ **Error Handling**
- Global error handlers
- Graceful error responses
- Security-aware logging (no sensitive data logged)

✅ **Rate Limiting** (Planned)
- Request rate limiting per user
- DDoS protection ready

---

## 📈 Performance Optimizations

✅ **Database**
- Connection pooling (PgBouncer ready)
- Indexed queries
- Optimized migrations

✅ **Caching**
- Redis session storage
- Institution data caching
- API response caching

✅ **Frontend**
- Code splitting with Vite
- Lazy loading of pages
- Component memoization

---

## 🛠️ Development Workflow

### Local Setup
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Setup environment variables
cp .env.example .env

# Start development servers
npm run dev  # From root (runs both)
```

### Database Management
```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Seed database
npx ts-node scripts/seed-institutions.ts
```

### Testing
```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- e2e.test.ts
```

---

## 📋 API Endpoints (Current)

### Authentication
```
POST   /api/auth/login         # Login (admin/institution)
POST   /api/auth/logout        # Logout
POST   /api/auth/refresh       # Refresh token
GET    /api/auth/profile       # Current user profile
```

### Institutions
```
GET    /api/institutions              # List all institutions (admin only)
POST   /api/institutions              # Create institution (admin only)
GET    /api/institutions/{id}         # Get institution details
PUT    /api/institutions/{id}         # Update institution
DELETE /api/institutions/{id}         # Delete institution
GET    /api/institutions/current/info # Get current institution (tenant)
GET    /api/institutions/current/stats # Get institution stats
```

### Users
```
GET    /api/users                     # List users (admin/institution)
POST   /api/users                     # Create user
GET    /api/users/{id}                # Get user details
PUT    /api/users/{id}                # Update user
DELETE /api/users/{id}                # Delete user
```

### Institution Users
```
GET    /api/institutions/{id}/users           # List institution users
POST   /api/institutions/{id}/users           # Add user to institution
PUT    /api/institutions/{id}/users/{userId}  # Update institution user
DELETE /api/institutions/{id}/users/{userId}  # Remove user from institution
```

### Audit Logs
```
GET    /api/audit-logs                # List audit logs (admin)
GET    /api/audit-logs?filter=...     # Filter logs by action/user/date
```

---

## 🗺️ Project Roadmap

### Q1 2026 (Current - March)
- ✅ Phase 0: Project setup & architecture
- ✅ Phase 1-4: Multi-tenant foundation
- 🔄 Start Phase 5: Student Management

### Q2 2026 (April-June)
- 🔄 Phase 5: Student Management
- 🔄 Phase 6: Course Management
- 🔄 Phase 7: Fee Management

### Q3 2026 (July-September)
- 🔄 Phase 8: Enrollment & Registration
- 🔄 Phase 9: Grade Management

### Q4 2026 (October-December)
- 🔄 Phase 10: Payment Processing
- 🔄 Role-specific dashboards
- 🔄 Production deployment

---

## 🎯 Next Steps

### Immediate (This Week)
1. **Create Students.tsx** - Phase 5 foundation
2. **Create Courses.tsx** - Phase 6 foundation
3. **Implement student CRUD endpoints** - Backend Phase 5

### Short-term (This Month)
1. Complete Phase 5 pages (4/4)
2. Database validation & testing
3. Student import/bulk operations

### Medium-term (This Quarter)
1. Complete Phase 6-7 pages
2. Backend Phase 5-7 endpoints
3. End-to-end testing

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| [SRMS_PRD_TypeScript.md](./SRMS_PRD_TypeScript.md) | Complete product requirements |
| [SRMS_Implementation_Plan.md](./SRMS_Implementation_Plan.md) | Detailed implementation roadmap |
| [SRMS_Database_Schema.md](./SRMS_Database_Schema.md) | Full database design for all 10 phases |
| [SRMS_Developer_Guidelines.md](./SRMS_Developer_Guidelines.md) | Development standards & best practices |
| [IHMS_to_SRMS_Replacement_Mapping.md](./IHMS_to_SRMS_Replacement_Mapping.md) | Legacy system migration mapping |

---

## 📞 Support

For questions or issues:
1. Check documentation in `/docs` folder
2. Review backend tests in `/backend/src/tests`
3. Review frontend components in `/frontend/src/components`
4. Check API endpoints in `/backend/src/routes`

---

**Last Updated**: March 20, 2026  
**System Version**: 1.0-alpha  
**Production Ready**: Phase 0-4 ✅ | Phase 5-10 🔄 Pending
