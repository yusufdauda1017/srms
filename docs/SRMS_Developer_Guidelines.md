# SRMS Developer Guidelines

> **Multi-Tenant Architecture Development Guide**  
> **School Records Management System (SaaS Platform)**  
> **Express.js + React + TypeScript + PostgreSQL + Redis**

---

## 1. Introduction

This guide covers **multi-tenant development standards** for SRMS.

We are building the **Shopify of school management systems** — one application that securely serves unlimited institutions.

**Target Audience**: All developers  
**Last Updated**: March 15, 2026

---

## 2. Multi-Tenant Architecture At a Glance

### The Architecture

```
User Request to gsu.yusrms.com/api/students
                    │
                    ▼
         Tenant Detection Middleware
         Extract subdomain: "gsu"
                    │
                    ▼
         Redis Cache Lookup
         tenant:gsu → {database: gsu_db}
                    │
                    ▼
         Use gsu_db for ALL subsequent queries
                    │
                    ▼
         Query returns ONLY GSU students
```

### Why This Matters

One small mistake = **data leak between institutions**.

Examples of mistakes:
- ❌ Forgetting to add `WHERE tenant_id = ?`
- ❌ Querying wrong database
- ❌ Mixing platform DB with tenant DB
- ❌ Not validating tenant ownership before access

**Your job**: Prevent these mistakes.

---

## 3. The Golden Rule

**NEVER query without tenant context.**

Every single database access must include:

```typescript
// ❌ WRONG - Could expose data from ALL institutions
async getStudents() {
  return db.query("SELECT * FROM students");
}

// ✅ CORRECT - Only returns tenant's students
async getStudents(tenantId: string) {
  return db.query(
    "SELECT * FROM students WHERE tenant_id = ?",
    [tenantId]
  );
}
```

**In Express routes**:

```typescript
// ✅ CORRECT - Tenant already validated by middleware
router.get('/students', (req, res) => {
  const students = await db.query(
    "SELECT * FROM students WHERE tenant_id = ?",
    [req.tenant.id]  // ← From middleware
  );
  res.json(students);
});
```

---

## 4. Request Flow (What Happens)

When a request comes in:

**Local Development Example** (using `gsu.localhost:3000`):
```
Step 1: Browser sends request to gsu.localhost:3000
Step 2: Hosts file resolves localhost to 127.0.0.1
Step 3: Express receives request with Host: gsu.localhost
Step 4: Tenant Detection Middleware runs
        - Extracts "gsu" from Host header
        - Checks Redis cache: tenant:gsu
        - If not found: queries platform DB
        - Sets req.tenant = {id: 1, database: gsu_db}
Step 5: Your route handler receives request WITH req.tenant
Step 6: You query gsu_db using req.tenant.id
Step 7: Response is guaranteed GSU-only
```

**Production Example** (using `gsu.yusrms.com`):
```
Same flow, request comes with Host: gsu.yusrms.com
Rest is identical
```

---

## 5. Project Structure

**Multi-tenant files marked with ⭐**:

```
backend/
├── src/
│   ├── common/
│   │   └── middleware/
│   │       └── tenant.middleware.ts ⭐ (Detects tenant)
│   │
│   ├── services/
│   │   ├── tenant.service.ts ⭐ (Tenant lookup + caching)
│   │   ├── redis.service.ts ⭐ (Redis operations)
│   │   └── database.service.ts ⭐ (Connection pooling)
│   │
│   ├── modules/
│   │   └── [future modules]
│   │
│   └── app.ts (Express app entry)
│
├── prisma/
│   └── platform/
│       └── schema.prisma ⭐ (Platform database schema)
│
├── Dockerfile
└── package.json

frontend/
├── src/
│   ├── pages/ (Institution pages - come later)
│   ├── admin/ (Platform admin panel)
│   └── services/
│       └── api.ts (Tenant-aware API client)
├── Dockerfile
└── package.json
```

---

## 6. Coding Standards

### TypeScript

```typescript
// ⭐ REQUIRED: Define types with tenant context
interface TenantRequest extends Request {
  tenant: {
    id: string;
    name: string;
    database_name: string;
    platform_subdomain: string;
  };
}

// ⭐ REQUIRED: Type all service methods with tenant parameter
class StudentService {
  async getStudents(tenantId: string): Promise<Student[]> {
    // ... implementation
  }
}
```

### Express Routes

```typescript
// ✅ GOOD
router.get('/students', (req: TenantRequest, res) => {
  // req.tenant is guaranteed to exist (verified by middleware)
  const students = await this.studentService.getStudents(req.tenant.id);
  res.json(students);
});

// ❌ BAD
router.get('/students', (req, res) => {
  const students = await db.query("SELECT * FROM students");
  // ^ Missing tenant filter! Data leak risk!
});
```

### Database Queries

```typescript
// ✅ GOOD - Uses parameterized queries + tenant filter
const students = await db.query(
  "SELECT * FROM students WHERE tenant_id = ? AND status = ?",
  [req.tenant.id, 'active']
);

// ❌ BAD - Could be SQL injection + missing tenant filter
const students = await db.query(
  `SELECT * FROM students WHERE status = '${req.body.status}'`
);

// ❌ BAD - Missing tenant filter
const students = await db.query(
  "SELECT * FROM students WHERE status = ?",
  [req.body.status]
);
```

---

## 7. Multi-Tenant Checklist

Before committing code, verify:

### Route Level
- [ ] Route has tenant middleware applied
- [ ] Never forget: `(req: TenantRequest, res)`
- [ ] All database queries use `req.tenant.id`

### Service Level
- [ ] All methods accept `tenantId` parameter
- [ ] All database queries filter by `tenant_id`
- [ ] No cross-tenant queries possible

### Database Level
- [ ] Every table has `tenant_id` column (if institution-specific)
- [ ] Indexes on `tenant_id` for performance
- [ ] Never query without `WHERE tenant_id = ?`

### Security
- [ ] Validate user belongs to tenant before access
- [ ] Check JWT token is valid for that tenant
- [ ] Log all data access and modifications
- [ ] Test for cross-tenant access vulnerability

```typescript
// Example: Security check before accessing student
router.get('/students/:id', async (req: TenantRequest, res) => {
  const student = await db.query(
    "SELECT * FROM students WHERE id = ? AND tenant_id = ?",
    [req.params.id, req.tenant.id]
  );
  
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
    // Or access denied for security
  }
  
  res.json(student);
});
```

---

## 8. Common Mistakes

### Mistake 1: Using Prisma without tenant filter
```typescript
// ❌ WRONG - Ignores tenant_id
const students = await prisma.students.findMany();

// ✅ CORRECT - Filters by tenant
const students = await prisma.students.findMany({
  where: { tenant_id: req.tenant.id }
});
```

### Mistake 2: Forgetting tenant context in service
```typescript
// ❌ WRONG - Service doesn't know which tenant
class StudentService {
  async getAll() {
    return db.query("SELECT * FROM students");
  }
}

// ✅ CORRECT - Service receives tenant context
class StudentService {
  async getAll(tenantId: string) {
    return db.query(
      "SELECT * FROM students WHERE tenant_id = ?",
      [tenantId]
    );
  }
}
```

### Mistake 3: Not validating JWT token belongs to institution
```typescript
// ❌ WRONG - Token could be from different tenant
const decoded = jwt.verify(token, secret);
const user = await db.query("SELECT * FROM users WHERE id = ?", [decoded.id]);

// ✅ CORRECT - Verify user belongs to this tenant
const decoded = jwt.verify(token, secret);
const user = await db.query(
  "SELECT * FROM users WHERE id = ? AND tenant_id = ?",
  [decoded.id, req.tenant.id]
);

if (!user) {
  return res.status(401).json({ error: "Unauthorized" });
}
```

---

## 9. Testing Multi-Tenant Code

### Test Isolation Between Tenants
```typescript
test('should NOT allow access to other tenant data', async () => {
  // Create 2 test tenants
  const tenant1 = await createTestTenant('gsu');
  const tenant2 = await createTestTenant('fuk');
  
  // Login as tenant1 user
  const token1 = await login('gsu_user@gsu.edu.ng');
  
  // Try accessing tenant2 data
  const res = await request(app)
    .get('/api/students')
    .set('Host', 'fuk.yusrms.com')
    .set('Authorization', `Bearer ${token1}`);
  
  // Should fail
  expect(res.status).toBe(401);  // Unauthorized
});
```

### Test Tenant Detection
```typescript
test('should detect tenant from subdomain', async () => {
  const res = await request(app)
    .get('/api/tenants/current')
    .set('Host', 'gsu.yusrms.com');
  
  expect(res.body.name).toBe('Gombe State University');
  expect(res.body.database_name).toBe('gsu_db');
});

test('should detect tenant from custom domain', async () => {
  const res = await request(app)
    .get('/api/tenants/current')
    .set('Host', 'portal.gsu.edu.ng');
  
  expect(res.body.name).toBe('Gombe State University');
});
```

---

## 10. Redis Caching Best Practices

### Cache Keys Pattern
```typescript
// ✅ GOOD - Clear, namespaced keys
redis.set('tenant:gsu.yusrms.com', {...})
redis.set('tenant:portal.gsu.edu.ng', {...})
redis.set('user:123:tenant:1', {...})

// ❌ BAD - Ambiguous keys
redis.set('gsu', {...})
redis.set('user123', {...})
```

### Cache Invalidation
```typescript
// When institution is updated, invalidate cache
async function updateInstitution(id: string, data: any) {
  await db.update(id, data);
  
  // Invalidate all cache references
  await redis.del(`tenant:${data.platform_subdomain}`);
  if (data.custom_domain) {
    await redis.del(`tenant:${data.custom_domain}`);
  }
}
```

---

## 11. Environment Variables

Required for multi-tenant setup:

```bash
# Platform (Master) Database
PLATFORM_DB_HOST=localhost
PLATFORM_DB_PORT=5432
PLATFORM_DB_NAME=srms_platform
PLATFORM_DB_USER=postgres
PLATFORM_DB_PASSWORD=password

# Default Tenant Database (for testing)
TENANT_DB_HOST=localhost
TENANT_DB_PORT=5432
TENANT_DB_USER=postgres
TENANT_DB_PASSWORD=password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_TTL=3600

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRY=24h

# Application
NODE_ENV=development
PORT=3000
```

---

## 12. Deployment

### Docker Multi-Stage Build
```dockerfile
# Stage 1: Build
FROM node:20 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Runtime
FROM node:20-slim
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

### Database Migration Strategy
```bash
# 1. Migrate platform database
npm run migrate:platform

# 2. Migrate all tenant databases
npm run migrate:tenants
```

---

## 13. Monitoring & Debugging

### Log Tenant Context
```typescript
logger.info('Processing request', {
  tenant_id: req.tenant.id,
  tenant_name: req.tenant.name,
  user_id: req.user?.id,
  path: req.path,
  method: req.method,
  ip: req.ip,
});
```

### Monitor Cache Hits
```typescript
// Track cache efficiency
metrics.recordCacheHit(key, true);
metrics.recordCacheHit(key, false);

// Check cache hit rate in dashboard
console.log('Cache hit rate:', metrics.getCacheHitRate()); // Should be > 95%
```

---

## 14. Git Workflow

### Branch Naming
```
feature/tenant-isolation       → Multi-tenant features
feature/cache-optimization     → Performance features
fix/data-leak-prevention       → Security fixes
```

### Commit Messages
```
✅ GOOD
"feat: add tenant context validation middleware"
"fix: ensure all student queries filter by tenant_id"

❌ BAD
"fix bug"
"update code"
```

---

## 15. Code Review Checklist

Reviewers: Check for multi-tenant safety.

- [ ] All routes have tenant middleware?
- [ ] All DB queries have `WHERE tenant_id = ?`?
- [ ] Service methods accept `tenantId` parameter?
- [ ] No hard-coded institution IDs?
- [ ] JWT validation includes tenant check?
- [ ] Tests verify cross-tenant isolation?
- [ ] Audit logs created for sensitive operations?
- [ ] Request validation (no SQL injection)?

---

## 16. Troubleshooting

### "Institution not found" Error
```
Check:
1. Is DNS wildcard record configured? (* → your IP)
2. Is request Host header correct?
3. Is institution in platform DB?
4. Is Redis cache stale? (Clear: redis-cli FLUSHALL)
```

### "Unauthorized" on Valid Token
```
Check:
1. Is user's tenant_id in JWT?
2. Does request Host match user's tenant?
3. Is JWT secret correct?
4. Has token expired?
```

### Slow Requests
```
Check:
1. Is Redis running? (Cache should hit > 95%)
2. Are indexes created on tenant_id?
3. Are connection pools reusing connections?
4. Any N+1 queries in code?
```

---

## 17. Resources

- [README.md](../README.md) - Architecture overview
- [SRMS_Database_Schema.md](SRMS_Database_Schema.md) - Database design
- [SRMS_Implementation_Plan.md](SRMS_Implementation_Plan.md) - Development
 roadmap
async getStudents(@Req() req: Request) {
  const tenantDb = getTenantPrismaClient(req.tenant.database_url);
  return tenantDb.students.findMany();  // Only THIS tenant's data
}
```

---

## 3. Project Structure

### Backend Directory Layout (NestJS + Multi-Tenant)

```
backend/
├── src/
│   ├── config/              # Configuration modules
│   │   ├── database.config.ts       # Platform + Tenant DB config
│   │   ├── redis.config.ts          # Cache configuration
│   │   ├── app.config.ts
│   │   └── mail.config.ts
│   ├── constants/           # Application constants
│   │   ├── roles.ts
│   │   ├── http-status.ts
│   │   └── messages.ts
│   ├── database/            # Database services (IMPORTANT FOR MULTI-TENANCY)
│   │   ├── platform.prisma.service.ts    # Platform DB client
│   │   ├── tenant.prisma.service.ts      # Dynamic tenant DB client
│   │   └── database.service.ts           # Connection pool management
│   ├── common/              # Common resources (decorators, guards, interceptors)
│   │   ├── decorators/
│   │   │   └── tenant.decorator.ts       # @Tenant() to inject req.tenant
│   │   ├── guards/
│   │   │   ├── auth.guard.ts             # JWT verification
│   │   │   └── tenant.guard.ts           # Verify req.tenant exists
│   │   ├── interceptors/
│   │   │   ├── tenant.interceptor.ts     # Tenant detection from hostname
│   │   │   └── logging.interceptor.ts
│   │   ├── middleware/
│   │   │   └── tenant.middleware.ts      # Extract tenant from Host header
│   │   ├── filters/
│   │   └── pipes/
│   ├── modules/             # Feature modules (NestJS modules)
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/
│   │   │   ├── strategies/  # JWT, Local, etc.
│   │   │   └── test/
│   │   ├── platform-admin/  # ⭐ MULTI-TENANT: Admin for creating institutions
│   │   │   ├── institutions/
│   │   │   ├── subscriptions/
│   │   │   └── domains/
│   │   ├── students/        # ⭐ MULTI-TENANT: Uses tenant DB
│   │   │   ├── students.controller.ts
│   │   │   ├── students.service.ts
│   │   │   ├── students.module.ts
│   │   │   └── dto/
│   │   ├── courses/         # ⭐ MULTI-TENANT: Uses tenant DB
│   │   ├── grades/          # ⭐ MULTI-TENANT: Uses tenant DB
│   │   ├── billing/         # ⭐ MULTI-TENANT: Uses tenant DB
│   │   ├── practicum/       # ⭐ MULTI-TENANT: Uses tenant DB
│   │   └── [other-modules]/
│   ├── services/            # Shared services
│   │   ├── tenant.service.ts        # Tenant lookup + caching
│   │   ├── redis.service.ts         # Redis client
│   │   └── notification.service.ts
│   ├── types/               # Global TypeScript types
│   │   ├── index.ts
│   │   ├── express.d.ts             # ⭐ req.tenant, req.user types
│   │   └── tenant.ts
│   └── main.ts             # Application entry point
├── prisma/
│   ├── platform/                    # ⭐ MULTI-TENANT: Platform database schema
│   │   ├── schema.prisma            # institutions, subscriptions, domains
│   │   ├── migrations/
│   │   └── generated/
│   ├── tenant/                      # ⭐ MULTI-TENANT: Tenant database schema (template)
│   │   ├── schema.prisma            # Academic tables (no institution_id)
│   │   ├── migrations/
│   │   └── generated/
│   └── migrations/                  # Old migrations (keep for reference)
├── scripts/
│   ├── init-databases.sql           # ⭐ MULTI-TENANT: Create platform db only
│   └── seed-data.ts
├── test/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
├── .env.example
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

**⭐ Multi-Tenant Components**:
- `common/middleware/tenant.middleware.ts` - Detects tenant from hostname
- `common/guards/tenant.guard.ts` - Ensures req.tenant exists
- `services/tenant.service.ts` - Tenant lookup and caching
- `services/redis.service.ts` - Cache layer
- `database/tenant.prisma.service.ts` - Dynamic database client
- `prisma/platform/` - Platform database schema
- `prisma/tenant/` - Tenant database schema template
- `scripts/init-databases.sql` - Initialize platform DB only


### Frontend Directory Layout (React + Vite)

```
frontend/
├── src/
│   ├── assets/              # Images, fonts, icons
│   ├── components/          # Reusable React components
│   │   ├── ui/              # UI components
│   │   ├── common/          # Navbar, Sidebar, Footer
│   │   ├── forms/           # Form components
│   │   └── dashboard/       # Dashboard widgets
│   ├── hooks/               # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useFetch.ts
│   │   └── useDebounce.ts
│   ├── layouts/             # Page layouts
│   │   ├── AuthLayout.tsx
│   │   ├── DashboardLayout.tsx
│   │   └── MainLayout.tsx
│   ├── lib/                 # Utility functions
│   │   ├── api.ts           # API client configuration
│   │   ├── validators.ts
│   │   └── formatters.ts
│   ├── pages/               # Page components (routes)
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   ├── dashboard/
│   │   ├── students/
│   │   ├── admissions/
│   │   ├── courses/
│   │   └── [other-pages]/
│   ├── store/               # State management (Zustand/Redux)
│   │   ├── authStore.ts
│   │   ├── studentStore.ts
│   │   └── [other-stores]/
│   ├── styles/              # Global styles (TailwindCSS)
│   │   └── globals.css
│   ├── types/               # TypeScript types
│   │   ├── index.ts
│   │   └── api.ts
│   ├── App.tsx
│   └── main.tsx
├── public/
├── tests/
│   ├── unit/
│   └── e2e/
├── .env.example
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript configuration
└── tailwind.config.js       # TailwindCSS configuration
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

---

## 3. Code Style & Formatting

### TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020"],
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@modules/*": ["src/modules/*"],
      "@shared/*": ["src/shared/*"]
    }
  }
}
```

### Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| **Files** | kebab-case | `student-enrollment.service.ts` |
| **Classes** | PascalCase | `StudentEnrollmentService` |
| **Functions** | camelCase | `calculateGPA()` |
| **Constants** | UPPER_SNAKE_CASE | `DEFAULT_PAGE_SIZE = 20` |
| **Interfaces** | PascalCase prefixed with I | `IStudent`, `IEnrollment` |
| **Variables** | camelCase | `studentId`, `totalScore` |
| **Database fields** | snake_case | `student_id`, `total_score` |
| **URLs** | kebab-case | `/api/student-enrollments` |

### Code Formatting

```bash
# EditorConfig (.editorconfig)
[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true

[*.{ts,tsx,js,jsx}]
indent_style = space
indent_size = 2

[*.json]
indent_style = space
indent_size = 2
```

### Prettier Configuration

```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "arrowParens": "always",
  "tabWidth": 2,
  "useTabs": false
}
```

### ESLint Rules

```javascript
// .eslintrc.cjs
module.exports = {
  parser: '@typescript-eslint/parser',
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'prettier',
  ],
  rules: {
    '@typescript-eslint/no-unused-vars': 'error',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/explicit-function-return-types': 'warn',
    'no-console': ['warn', { allow: ['error', 'warn'] }],
    'eqeqeq': ['error', 'always'],
  },
};
```

---

## 4. Multi-Tenancy Architecture

### Dual Portal Custom Domain Model (Student vs. Staff Portals)

**Architecture**: Each institution has TWO custom domains — one for students, one for staff (e.g., `student.portal.gsu.edu.ng` + `staff.portal.gsu.edu.ng`). Both point to the same backend IP with role-based access control.

**Database**: Single PostgreSQL instance with `institution_id` field on all tenant-scoped tables. Portal type (`student` or `staff`) determined by which domain was used to access the system.

**Dual Portal Detection Flow**:
1. Student requests: `https://student.portal.gsu.edu.ng/api/courses`
2. Backend receives `req.hostname = 'student.portal.gsu.edu.ng'`
3. Institution Detection Middleware queries: `institutions WHERE student_portal_domain = 'student.portal.gsu.edu.ng'`
4. Returns `institution_id = 1` (GSU) & `portal_type = 'student'`
5. All subsequent queries filtered by: `WHERE institution_id = 1 AND role IN ('student', 'admin')`
6. Student only sees GSU student-relevant data (courses, results, attendance, etc.)

7. Staff requests: `https://staff.portal.gsu.edu.ng/api/courses`
8. Backend receives `req.hostname = 'staff.portal.gsu.edu.ng'`
9. Institution Detection Middleware queries: `institutions WHERE staff_portal_domain = 'staff.portal.gsu.edu.ng'`
10. Returns `institution_id = 1` (GSU) & `portal_type = 'staff'`
11. All subsequent queries filtered by: `WHERE institution_id = 1 AND role IN ('lecturer', 'admin')`
12. Staff only sees GSU staff-relevant data (course management, grading, attendance, etc.)

**Implementation - Dual Portal Institution Detection Middleware**:

```typescript
// src/middleware/institution.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '@database/prisma.service';

declare global {
  namespace Express {
    interface Request {
      institution?: { id: number; code: string; name: string };
      institutionId?: number;
      portalType?: 'student' | 'staff';
    }
  }
}

export async function detectInstitution(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const hostname = req.hostname; // e.g., 'student.portal.gsu.edu.ng' or 'staff.portal.gsu.edu.ng'
    const prisma = new PrismaService();

    // Look up institution by EITHER student OR staff portal domain
    const institution = await prisma.institutions.findFirst({
      where: {
        OR: [
          { student_portal_domain: hostname },
          { staff_portal_domain: hostname },
        ],
      },
      select: { 
        id: true, 
        code: true, 
        name: true,
        student_portal_domain: true,
        staff_portal_domain: true,
      },
    });

    if (!institution) {
      return res.status(403).json({
        success: false,
        error: 'Institution not found for this domain',
      });
    }

    // Determine portal type based on which domain matched
    const portalType = hostname === institution.student_portal_domain 
      ? 'student' 
      : 'staff';

    // Attach institution context to request
    req.institution = institution;
    req.institutionId = institution.id;
    req.portalType = portalType;

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to detect institution',
    });
  }
}

// Apply globally in app.ts
app.use(detectInstitution);
```

**Role-Based Authorization (Portal-Restricted)**:

```typescript
// src/decorators/authorize.decorator.ts
import { UseGuards, applyDecorators } from '@nestjs/common';
import { AuthGuard } from '@guards/auth.guard';

export function Authorize(allowedRoles: string[], allowedPortals: string[]) {
  return applyDecorators(
    UseGuards(
      class RoleAndPortalGuard implements CanActivate {
        canActivate(context: ExecutionContext): boolean {
          const request = context.switchToHttp().getRequest();
          const user = request.user;
          const portalType = request.portalType;

          // Check if user has allowed role
          const hasRole = allowedRoles.includes(user.role);
          if (!hasRole) return false;

          // Check if user is accessing allowed portal
          const hasPortal = allowedPortals.includes(portalType);
          if (!hasPortal) return false;

          return true;
        }
      }
    )
  );
}

// Usage examples:
@Authorize(['student', 'admin'], ['student'])     // Only students from student portal
@Authorize(['lecturer', 'admin'], ['staff'])      // Only lecturers from staff portal
@Authorize(['admin'], ['student', 'staff'])       // Admins from both portals
```

**DNS Configuration**:
```
student.portal.gsu.edu.ng          → Backend IP (e.g., 103.45.67.89)
student.portal.unilag.edu.ng       → Backend IP
student.portal.lasu.edu.ng         → Backend IP
student.portal.covenant.edu.ng     → Backend IP
```

All institutions point to **same backend server, same PostgreSQL database**, but each gets completely isolated view of data via `institution_id` filtering.

**Benefits**:
- ✅ Each institution feels like their own system (white-label)
- ✅ Professional branding (institution's own domain)
- ✅ Single backend & database (cost-effective scaling)
- ✅ Complete data isolation & security
- ✅ Automatic multi-tenancy enforcement

---

## 5. Backend Architecture Patterns

### Module Structure (DDD)

Each module follows **Domain-Driven Design (DDD)** with:

```typescript
// students/students.controller.ts
import { Router, Request, Response } from 'express';
import { StudentService } from './students.service';
import { authorize } from '@shared/middleware';

const router = Router();
const studentService = new StudentService();

/**
 * Get all students for an institution
 * @route GET /api/students
 * @param {string} institutionId - Institution ID
 * @returns {IStudent[]}
 */
router.get('/', authorize(['admin', 'coordinator']), async (req: Request, res: Response) => {
  try {
    const { institutionId } = req.user;
    const students = await studentService.getAllStudents(institutionId);
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
```

### Service Layer Pattern

```typescript
// students/students.service.ts
import { PrismaService } from '@database/prisma.service';
import { IStudent } from '@types/index';

export class StudentService {
  constructor(private prismaService = new PrismaService()) {}

  /**
   * Retrieve all students for an institution
   * @param institutionId - Filter by institution
   * @returns Promise<IStudent[]>
   */
  async getAllStudents(institutionId: number): Promise<IStudent[]> {
    return this.prismaService.students.findMany({
      where: { institution_id: institutionId },
      include: {
        user: { select: { email: true, full_name: true } },
        guardians: true,
      },
    });
  }

  /**
   * Create a new student
   * @param data - Student creation data
   * @returns Promise<IStudent>
   */
  async createStudent(data: StudentCreateDTO): Promise<IStudent> {
    // Validation
    if (!data.email || !data.first_name) {
      throw new Error('Email and name are required');
    }

    // Create user first
    const user = await this.prismaService.users.create({
      data: {
        email: data.email,
        full_name: `${data.first_name} ${data.last_name}`,
        password_hash: 'temp', // Will be set on first login
        role: 'student',
      },
    });

    // Create student record
    const student = await this.prismaService.students.create({
      data: {
        user_id: user.id,
        institution_id: data.institution_id,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
      },
    });

    return student;
  }
}
```

### DTO (Data Transfer Objects) Pattern

```typescript
// students/students.dto.ts
export interface StudentCreateDTO {
  email: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  phone?: string;
  date_of_birth?: Date;
  gender?: 'male' | 'female' | 'other';
  institution_id: number;
}

export interface StudentUpdateDTO {
  phone?: string;
  date_of_birth?: Date;
  address?: string;
}

export class StudentValidator {
  static validateCreate(data: StudentCreateDTO): string[] {
    const errors: string[] = [];
    if (!data.email || !data.email.includes('@')) errors.push('Invalid email');
    if (!data.first_name || data.first_name.length < 2) errors.push('Invalid first name');
    return errors;
  }
}
```

### Error Handling

```typescript
// shared/errors/custom-error.ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

// Usage
if (!student) {
  throw new AppError(404, 'Student not found', { studentId });
}

// Middleware catches and responds
app.use((error: AppError, req, res, next) => {
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message,
    details: error.details,
  });
});
```

### Database Query Best Practices

```typescript
// ✅ Good: Efficient query
const students = await prisma.students.findMany({
  where: { institution_id: 1, status: 'active' },
  select: {
    id: true,
    email: true,
    user: { select: { full_name: true } },
  },
  take: 10,
  skip: 0,
});

// ❌ Bad: N+1 query problem
const students = await prisma.students.findMany();
students.forEach(async (student) => {
  const user = await prisma.users.findFirst({ where: { id: student.user_id } });
});

// ✅ Good: Batch load
const students = await prisma.students.findMany({
  include: { user: true },
});
```

---

## 5. Frontend Best Practices

### Component Structure

```typescript
// components/StudentCard.tsx
import React from 'react';
import { IStudent } from '@types/index';

interface StudentCardProps {
  student: IStudent;
  onView?: (id: number) => void;
  isLoading?: boolean;
}

/**
 * StudentCard displays a single student's basic information
 * @component
 * @example
 * const student = { id: 1, email: 'john@example.com', ... }
 * return <StudentCard student={student} onView={handleView} />
 */
export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  onView,
  isLoading = false,
}) => {
  return (
    <div className="p-4 border rounded-lg bg-white hover:shadow-lg transition">
      <h3 className="text-lg font-semibold">{student.email}</h3>
      <p className="text-gray-600">{student.first_name} {student.last_name}</p>
      <button
        onClick={() => onView?.(student.id)}
        disabled={isLoading}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {isLoading ? 'Loading...' : 'View'}
      </button>
    </div>
  );
};
```

### Custom Hooks

```typescript
// hooks/useFetch.ts
import { useState, useEffect } from 'react';

interface UseFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: Record<string, any>;
  skip?: boolean;
}

export function useFetch<T>(url: string, options?: UseFetchOptions) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (options?.skip) return;

    const fetchData = async () => {
      try {
        const response = await fetch(url, {
          method: options?.method || 'GET',
          headers: { 'Content-Type': 'application/json' },
          body: options?.body ? JSON.stringify(options.body) : undefined,
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        setData(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { data, error, loading };
}

// Usage
const StudentsList = () => {
  const { data: students, loading, error } = useFetch<IStudent[]>(
    '/api/students'
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return <div>{students?.map(s => <StudentCard key={s.id} student={s} />)}</div>;
};
```

### State Management (Zustand)

```typescript
// store/studentStore.ts
import { create } from 'zustand';
import { IStudent } from '@types/index';

interface StudentStore {
  students: IStudent[];
  selectedStudent: IStudent | null;
  loading: boolean;
  
  // Actions
  setStudents: (students: IStudent[]) => void;
  selectStudent: (student: IStudent) => void;
  removeStudent: (id: number) => void;
}

export const useStudentStore = create<StudentStore>((set) => ({
  students: [],
  selectedStudent: null,
  loading: false,

  setStudents: (students) => set({ students }),
  selectStudent: (student) => set({ selectedStudent: student }),
  removeStudent: (id) => set((state) => ({
    students: state.students.filter(s => s.id !== id),
  })),
}));

// Usage in component
const StudentSelector = () => {
  const { students, selectStudent } = useStudentStore();
  
  return (
    <select onChange={(e) => {
      const student = students.find(s => s.id === Number(e.target.value));
      if (student) selectStudent(student);
    }}>
      {students.map(s => <option key={s.id} value={s.id}>{s.email}</option>)}
    </select>
  );
};
```

### Form Handling

```typescript
// hooks/useForm.ts
import { useState, useCallback } from 'react';

interface UseFormOptions<T> {
  initialValues: T;
  onSubmit: (values: T) => Promise<void>;
  validate?: (values: T) => Record<keyof T, string>;
}

export function useForm<T extends Record<string, any>>(options: UseFormOptions<T>) {
  const [values, setValues] = useState(options.initialValues);
  const [errors, setErrors] = useState<Record<keyof T, string>>({} as any);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (options.validate) {
      const validationErrors = options.validate(values);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await options.onSubmit(values);
      setErrors({} as any);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }, [values, options]);

  return {
    values,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit,
  };
}
```

---

## 6. Database & ORM Guidelines

### Prisma Schema Conventions

```prisma
// prisma/schema.prisma

model Student {
  id              BigInt   @id @default(autoincrement())
  uuid            String   @unique @default(cuid())
  user_id         BigInt   @unique
  institution_id  BigInt
  student_id      String
  email           String   @unique
  first_name      String   @db.VarChar(100)
  last_name       String   @db.VarChar(100)
  status          String   @default("active") // 'active', 'inactive', 'graduated'
  created_at      DateTime @default(now())
  updated_at      DateTime @updatedAt
  deleted_at      DateTime?

  // Relations
  user            User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
  institution     Institution @relation(fields: [institution_id], references: [id], onDelete: Cascade)
  enrollments     CourseEnrollment[]
  grades          Grade[]
  admissions      Admission[]

  @@index([institution_id])
  @@index([user_id])
  @@unique([institution_id, student_id])
}
```

### Query Optimization

```typescript
// ✅ Good: Use select to fetch only needed fields
const students = await prisma.student.findMany({
  select: {
    id: true,
    email: true,
    student_id: true,
  },
});

// ✅ Good: Use where to filter early
const activeStudents = await prisma.student.findMany({
  where: {
    status: 'active',
    institution_id: 1,
  },
});

// ✅ Good: Use pagination
const students = await prisma.student.findMany({
  take: 10,
  skip: 0,
});
```

---

## 7. Testing Strategies

### Backend Unit Test Example

```typescript
// tests/grades.service.spec.ts
import { GradeService } from '@modules/grades/grades.service';
import { PrismaService } from '@database/prisma.service';

jest.mock('@database/prisma.service');

describe('GradeService', () => {
  let service: GradeService;
  let prisma: jest.Mocked<PrismaService>;

  beforeEach(() => {
    prisma = new PrismaService() as jest.Mocked<PrismaService>;
    service = new GradeService(prisma);
  });

  describe('calculateGPA', () => {
    it('should calculate GPA correctly for 4 courses', async () => {
      const grades = [
        { grade_points: 5.0, credit_units: 3 }, // A: 5.0 × 3 = 15.0
        { grade_points: 4.0, credit_units: 4 }, // B: 4.0 × 4 = 16.0
        { grade_points: 4.0, credit_units: 3 }, // B: 4.0 × 3 = 12.0
        { grade_points: 3.0, credit_units: 2 }, // C: 3.0 × 2 = 6.0
      ];
      // Total: (15 + 16 + 12 + 6) / (3 + 4 + 3 + 2) = 49 / 12 = 4.08

      const gpa = service.calculateGPA(grades);
      expect(gpa).toBeCloseTo(4.08, 2);
    });

    it('should handle empty grade list', () => {
      const gpa = service.calculateGPA([]);
      expect(gpa).toBe(0);
    });
  });
});
```

### Frontend Component Test Example

```typescript
// tests/StudentCard.spec.tsx
import { render, screen } from '@testing-library/react';
import { StudentCard } from '@components/StudentCard';

describe('StudentCard', () => {
  const mockStudent = {
    id: 1,
    email: 'john@example.com',
    first_name: 'John',
    last_name: 'Doe',
  };

  it('should render student information', () => {
    render(<StudentCard student={mockStudent} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('should call onView when button clicked', () => {
    const onView = jest.fn();
    render(<StudentCard student={mockStudent} onView={onView} />);
    
    screen.getByText('View').click();
    expect(onView).toHaveBeenCalledWith(1);
  });
});
```

---

## 8. API Documentation Standards

### OpenAPI/Swagger Comments

```typescript
/**
 * Get student by ID
 * @route GET /api/students/:id
 * @param {number} id - Student ID (path parameter)
 * @security BearerAuth
 * @returns {Object} 200 - Success response
 * @returns {Object} 404 - Student not found
 * @returns {Object} 401 - Unauthorized
 */
router.get('/:id', authorize(['student', 'lecturer']), async (req, res) => {
  const { id } = req.params;
  const student = await studentService.getById(Number(id));
  if (!student) return res.status(404).json({ error: 'Not found' });
  res.json({ data: student });
});
```

---

## 9. Security Best Practices

### Input Validation

```typescript
// ✅ Always validate input
import validator from 'validator';

const email = req.body.email;
if (!validator.isEmail(email)) {
  throw new AppError(400, 'Invalid email address');
}

// ✅ Sanitize inputs
const firstName = validator.trim(validator.escape(req.body.first_name));
```

### Password Security

```typescript
import bcrypt from 'bcrypt';

// Hash password before storing
const hashedPassword = await bcrypt.hash(plainPassword, 10);

// Verify password
const isValid = await bcrypt.compare(plainPassword, hashedPassword);
```

### CORS Configuration

```typescript
import cors from 'cors';

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
```

---

## 10. Performance Optimization

### Caching Strategy

```typescript
// Redis caching for student data
import redis from 'redis';

const cache = redis.createClient();

async function getStudent(id: number) {
  const cached = await cache.get(`student:${id}`);
  if (cached) return JSON.parse(cached);

  const student = await prisma.students.findUnique({ where: { id } });
  if (student) {
    await cache.setEx(`student:${id}`, 3600, JSON.stringify(student)); // 1 hour
  }
  return student;
}
```

### Database Indexing

```sql
-- Create indexes for frequently queried columns
CREATE INDEX idx_students_institution ON students(institution_id);
CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_grades_student_id ON grades(student_id);
CREATE INDEX idx_enrollments_student_id ON course_enrollments(student_id);
```

---

## 11. Version Control & Collaboration

### Git Workflow

```bash
# Feature branch naming
git checkout -b feature/student-enrollment
git checkout -b fix/gpa-calculation
git checkout -b docs/api-guidelines

# Commit message format
git commit -m "feat(grades): implement GPA calculation"
git commit -m "fix(auth): resolve JWT refresh token issue"
git commit -m "docs: update developer guidelines"

# Pull request requirements
- Minimum 2 code reviews
- All tests passing
- No merge conflicts
```

### Code Review Checklist

- ✅ Code follows style guidelines
- ✅ Comments explain non-obvious logic
- ✅ No hardcoded values
- ✅ Error handling is comprehensive
- ✅ Database queries optimized
- ✅ Tests added for changes
- ✅ Performance implications considered
- ✅ Security implications reviewed

---

## 12. Deployment & DevOps

### Environment Variables

```bash
# .env.example
DATABASE_URL=postgresql://user:password@localhost:5432/srms
JWT_SECRET=your-secret-key
JWT_EXPIRY=24h
BCRYPT_ROUNDS=10
REDIS_URL=redis://localhost:6379
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:3000
```

### Docker Setup

```dockerfile
# Dockerfile (Backend)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 13. Monitoring & Logging

### Structured Logging

```typescript
// ✅ Good: Structured logs
logger.info('Student grade entered', {
  studentId: 1,
  courseId: 5,
  score: 85,
  timestamp: new Date(),
});

// ❌ Bad: Unstructured logs
console.log('Grade entered');
```

### Error Tracking

```typescript
import Sentry from '@sentry/node';

Sentry.captureException(error);

Sentry.captureMessage('Grade approval pending', 'warning');
```

---

## 14. Code Quality Checklist

- ✅ TypeScript strict mode enabled
- ✅ ESLint configured and passing
- ✅ Prettier format applied uniformly
- ✅ Unit test coverage > 85%
- ✅ Integration tests for critical paths
- ✅ E2E tests for user workflows
- ✅ No console.logs in production code
- ✅ Error handling on all async operations
- ✅ Comments on complex logic
- ✅ README documentation up-to-date

---

## 15. Quick Reference: Common Commands

```bash
# Backend
npm run dev                 # Start development server
npm run build             # Build for production
npm run test              # Run all tests
npm run test:watch       # Watch mode testing
npm run lint             # Check code style
npm run lint:fix         # Auto-fix style issues
npm run migrate           # Run DB migrations
npm run seed             # Seed test data

# Frontend
npm run dev              # Start dev server
npm run build            # Build for production
npm run test             # Run tests
npm run test:ui          # Vitest UI
npm run e2e              # Run E2E tests
npm run lint             # Check code style

# Docker
docker-compose up -d     # Start services
docker-compose down      # Stop services
docker-compose logs -f   # View logs
```

---

## Contact & Support

- **Team Lead**: [lead-email@institution.edu]
- **Architecture Questions**: Ask in #architecture Slack channel
- **Code Review**: Create PR on GitHub
- **Issues**: Create GitHub issue with details

---

**Last Updated**: March 13, 2026  
**Version**: 2.0 — SRMS-Focused Guidelines  
**Status**: ✅ Active & Enforced for All Development
