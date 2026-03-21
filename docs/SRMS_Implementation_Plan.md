# SRMS — 5-Week Multi-Tenant SaaS Foundation Implementation Plan

> **Project:** Student Records Management System (Multi-Tenant Foundation Only)  
> **Timeline:** 5 Weeks (March 17 – April 21, 2026)  
> **Team:** 2-3 Developers — BE-Lead (Backend Principal), FE-Lead (Frontend Principal), BE-Support (Optional Backend)  
> **Architecture:** Node.js 20.x + Express.js 4.x (TypeScript) | React 18.x + Vite 5.x | PostgreSQL 16.x + Redis 7.x  
> **Domain:** Multi-Tenant SaaS (Shopify model for schools)  
> **Reference:** README.md · SRMS_Database_Schema.md · SRMS_Developer_Guidelines.md  
> **Non-Negotiable:** Complete, production-ready multi-tenant foundation ships in 5 weeks. Zero institution-specific modules (students, courses, fees) in Phase 0.

---

## Table of Contents

1. [Scope & Ground Rules](#1-scope--ground-rules)
2. [What Ships in 5 Weeks](#2-what-ships-in-5-weeks)
3. [Team Allocation](#3-team-allocation)
4. [Sprint Calendar](#4-sprint-calendar)
5. [Sprint Breakdown (Detailed)](#5-sprint-breakdown-detailed)
6. [Definition of Done](#6-definition-of-done)
7. [Development Workflow](#7-development-workflow)
8. [Environment Setup](#8-environment-setup)
9. [Database Migration Execution Order](#9-database-migration-execution-order)
10. [Testing Strategy](#10-testing-strategy)
11. [Risk Register](#11-risk-register)
12. [Quality Gates](#12-quality-gates)
13. [Deployment Milestones](#13-deployment-milestones)
14. [Communication Cadence](#14-communication-cadence)

---

## 1. Scope & Ground Rules

### Non-Negotiable Scope

The **entire multi-tenant foundation** ships within 5 weeks. This foundation supports unlimited institutions with complete isolation.

| Item | Status |
|---|---|
| Phase 1: DNS & Platform Database | **In scope** |
| Phase 2: Tenant Detection & Caching | **In scope** |
| Phase 3: Connection Pooling & Security | **In scope** |
| Phase 4: Platform Admin Panel | **In scope** |
| Phase 5: Production Deployment | **In scope** |
| Institution-Specific Modules (students, courses, fees, registration) | **DEFERRED to Phase 5** |
| Multiple institutions (fuk.localhost, gsu.localhost, atbu.localhost) | **In scope** |
| Localhost development (admin.localhost) | **In scope** |
| Custom domain support (portal.gsu.edu.ng) | **In scope** |
| Tenant isolation verification (cross-tenant = 403) | **In scope** |
| Redis caching with memory fallback | **In scope** |
| Connection pooling per-tenant database | **In scope** |
| Platform admin portal (CRUD institutions) | **In scope** |
| Docker Compose local development | **In scope** |
| GitHub Actions CI/CD pipeline | **In scope** |

### Foundation First Principle

> **Why foundation before institutions?**
> 
> Once the multi-tenant infrastructure is solid:
> - Adding student modules takes 1 week (not 3)
> - All new modules automatically inherit tenant context (no isolation bugs)
> - Proven architecture supports 1000+ institutions immediately
> - Dashboard, API, and admin panel all work for any future module

### Success Criteria

| Metric | Target |
|---|---|
| Tenant detection latency | < 100ms (cached), < 500ms (DB lookup) |
| Redis cache hit rate | > 95% |
| Platform DB response time | < 50ms |
| Tenant database operations | < 200ms (typical query) |
| Uptime (LAN) | ≥ 99.5% |
| Institution creation end-to-end | < 60 seconds |
| Zero cross-tenant data leakage | Enforced via audit |
| Backend test coverage | ≥ 80% |
| Frontend test coverage | ≥ 70% |
| All 5 phases feature-complete | By Week 5 |

---

## 2. What Ships in 5 Weeks

### Complete Module Map (~12 tables, 4 modules, 5 phases)

| Phase | What | Key Tables | Sprint Window |
|---|---|---|---|
| **1 — DNS & Platform DB** | Infrastructure, TenantContext, Platform schema | `institutions`, `domains`, `subscriptions`, `platform_users`, `settings` | Sprint 1–2 |
| **2 — Tenant Detection & Caching** | Middleware, Redis, in-memory fallback, connection pool | (middleware layer) | Sprint 2–3 |
| **3 — Security & Isolation** | Tenant context validation, audit logging, security tests | `audit_logs`, `access_logs` | Sprint 3–4 |
| **4 — Platform Admin Panel** | Institution CRUD, domain management, dashboards, auth | (admin UI) | Sprint 4–5 |
| **5 — Production Deployment** | Docker production setup, monitoring, SSL, go-live | (devops) | Sprint 5 |

### What Gets Created

**Backend Services** (~4 files, ~1200 LOC):
- `src/middleware/tenant.middleware.ts` — Tenant detection from Host header
- `src/services/tenant.service.ts` — Tenant CRUD, caching, Redis integration
- `src/services/redis.service.ts` — Redis with memory fallback
- `src/services/database.service.ts` — Connection pooling per-tenant
- `src/types/express.d.ts` — TenantRequest type extension

**Frontend Components** (~8 components, ~2000 LOC):
- Admin layouts (dashboard, sidenav)
- Institution management (list, create, edit)
- Domain configuration UI
- Settings pages
- Real-time status dashboard

**Database Schemas**:
- Platform DB (institutions, domains, subscriptions, platform_users, audit_logs, settings)
- Template schema for tenant DBs (ready for institution modules)

**DevOps**:
- Docker Compose (dev + prod configs)
- GitHub Actions CI (lint, test, build)
- Nginx configuration
- Supervisor configuration (process management)

**Documentation**:
- Complete architecture guide
- Developer guidelines (multi-tenant patterns)
- API specification
- Deployment runbook

---

## 3. Team Allocation

### Developer Roles

| Role | Responsibility |
|---|---|
| **BE-Lead** | Express.js setup, middleware architecture, tenant detection logic, Redis caching strategy, connection pooling, platform DB schema, core services, security patterns, integration tests. Owns technical decisions. Reviews all backend PRs. |
| **FE-Lead** | Component library (shadcn), admin layouts, institution management pages, domain UI, feature toggles, real-time dashboards, responsive design. Owns design system. Reviews all frontend PRs. |
| **BE-Support** | (Optional) Database migrations, seeders, CRUD scaffolding, tests, monitoring setup, Docker config, CI/CD pipeline, environment configuration. Takes direction from BE-Lead. |

### Parallel Execution

```
┌───────────────────────────────────────────────────────────────────────────┐
│                  5-WEEK TEAM EXECUTION MAP                                │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  BACKEND LEAD — BE-Lead                 FRONTEND LEAD — FE-Lead          │
│  ──────────────────────────              ──────────────────────           │
│  Week 1: Express scaffold,                Week 1: Component library,      │
│          TenantContext service,                   Theme setup,            │
│          Middleware skeleton                      Admin layouts           │
│  Week 2: Redis service,                   Week 2: Institution list,       │
│          Connection pooling,                      Create/edit forms       │
│          Platform DB schema                      Login/logout             │
│  Week 3: Tenant detection logic,          Week 3: Domain management UI,  │
│          Caching layer,                           Settings pages,         │
│          Audit logging                           Real-time dashboard     │
│  Week 4: Security validation,             Week 4: Dashboard refinement,  │
│          Integration tests,                       Mobile responsive       │
│          Error handling                          Accessibility audit     │
│  Week 5: Production config,              Week 5: UAT support,           │
│          Docker optimization,                    Visual polish,          │
│          Deployment setup                        Bug fixes               │
│                                                                           │
│  BACKEND SUPPORT (Optional)                                              │
│  ──────────────────────────                                              │
│  Takes direction from BE-Lead                                            │
│  Week 1: DB migrations, seeders, .env setup                              │
│  Week 2: CRUD endpoints scaffolding, tests                               │
│  Week 3: Audit system, monitoring, SMS (Termii)                          │
│  Week 4: Docker config, CI/CD, env vars                                  │
│  Week 5: Deployment, performance tuning, go-live support                 │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

### PR Flow

- **BE-Support PRs** → Reviewed by BE-Lead (architectural fit, multi-tenant safety)
- **FE PRs** → Reviewed by FE-Lead
- **BE-Lead architectural PRs** → Cross-review with FE-Lead (API contracts)
- **All PRs** → CI green before merge

---

## 4. Sprint Calendar

> **Sprint Duration:** 1 week (Monday–Friday)  
> **Local Dev:** `admin.localhost:3000`, `fuk.localhost:3000`, `gsu.localhost:3000`  
> **Start:** Monday, March 17, 2026  
> **End:** Friday, April 21, 2026

| Sprint | Dates | Phase | Theme | Exit Criteria |
|---|---|---|---|---|
| **1** | Mar 17–21 | 1 | **Platform DB & Express Scaffold** | Node/Express running, TypeScript configured, platform DB migrated, super admin created |
| **2** | Mar 24–28 | 1→2 | **Tenant Detection & Redis** | Tenant detection middleware working, Redis caching verified, subdomain routing tested |
| **3** | Mar 31–Apr 4 | 2→3 | **Connection Pooling & Security** | Per-tenant connection pools working, audit logging live, cross-tenant access blocked (403) |
| **4** | Apr 7–11 | 3→4 | **Admin Panel & Auth** | Institution CRUD operational, domain management UI, user management, login/logout |
| **5** | Apr 14–21 | 4→5 | **Production & Go-Live** | Docker production setup, monitoring active, all tests green, pilot facility live |

---

## 5. Sprint Breakdown (Detailed)

### Sprint 1 — Platform DB & Express Scaffold (Mar 17–21)

**Goal:** Running Express application with TypeScript, platform database created, landing page operational.

| Task | Owner | Priority | Est. |
|---|---|---|---|
| Initialize Node.js 20 + npm project | BE-Lead | P0 | 1h |
| Install Express, TypeScript, dotenv, cors, helmet | BE-Lead | P0 | 1h |
| Configure TypeScript (strict mode, paths, output) | BE-Lead | P0 | 2h |
| Install database drivers (pg, redis) | BE-Lead | P0 | 1h |
| Create `.env.example` with all SRMS variables | BE-Lead | P0 | 1h |
| Configure database connection (PostgreSQL) | BE-Lead | P0 | 2h |
| Build Platform database migrations (institutions, domains, subscriptions, platform_users, settings) | BE-Lead | P0 | 6h |
| Create `SuperAdminSeeder` (create test super admin) | BE-Lead | P0 | 1h |
| Build `TenantContext` service (singleton) | BE-Lead | P0 | 3h |
| Build `ExpressRequest` type extension (req.tenant) | BE-Lead | P0 | 1h |
| Set up Docker Compose (PostgreSQL, Redis, Node) | BE-Lead | P0 | 3h |
| Configure GitHub repository + CI skeleton | BE-Lead | P0 | 2h |
| Install npm frontend packages: React, Vite, TailwindCSS, shadcn/ui | FE-Lead | P0 | 2h |
| Configure Vite development server | FE-Lead | P0 | 2h |
| Set up TailwindCSS 4.1 + dark mode (CSS variables) | FE-Lead | P0 | 2h |
| Install shadcn/ui component library | FE-Lead | P0 | 1h |
| Build `ThemeProvider` + mode toggle + FOUC prevention | FE-Lead | P0 | 3h |
| Build landing page (description of multi-tenant system) | FE-Lead | P0 | 2h |
| Initialize Vite → Express integration (dev server + API proxy) | FE-Lead | P0 | 2h |
| Set up Git workflow: branches, conventional commits, PR template | All | P0 | 1h |

**Exit Criteria:**
- [ ] `npm run dev` → Express app runs on `localhost:3000`, React on `localhost:5173`
- [ ] Platform database: `institutions`, `domains`, `subscriptions`, `platform_users`, `settings` tables exist
- [ ] Super admin user created via seeder
- [ ] TypeScript strict mode enforced
- [ ] `.env.example` complete with all variables
- [ ] Docker Compose brings up full stack
- [ ] GitHub Actions CI pipeline triggers on PR

---

### Sprint 2 — Tenant Detection & Redis (Mar 24–28)

**Goal:** Tenant detection working from Host header. Redis cache + memory fallback. Multiple test institutions accessible.

| Task | Owner | Priority | Est. |
|---|---|---|---|
| Build `tenant.middleware.ts` (extract subdomain/custom domain, detect tenant) | BE-Lead | P0 | 5h |
| Build Redis service (`redis.service.ts`) with connection pooling | BE-Lead | P0 | 4h |
| Implement in-memory fallback cache (if Redis unavailable) | BE-Lead | P1 | 2h |
| Build `TenantService.findByDomain()` (check cache → Redis → platform DB) | BE-Lead | P0 | 3h |
| Implement cache invalidation on institution update | BE-Lead | P0 | 2h |
| Build institution CRUD endpoints (scaffold: POST/GET/PUT/DELETE) | BE-Lead | P0 | 4h |
| Create test institutions via endpoint (gsu, fuk, atbu) | BE-Lead | P0 | 1h |
| Build `ConnectionPoolManager` (per-tenant DB connections, pg-pool) | BE-Lead | P0 | 5h |
| Write integration tests: tenant detection, caching, cross-facility blocking | BE-Lead | P0 | 5h |
| Build Login page (basic auth) | FE-Lead | P0 | 3h |
| Build Dashboard home (skeleton with tenant info) | FE-Lead | P0 | 2h |
| Build Institution list page (show current tenant) | FE-Lead | P0 | 2h |
| Build Create institution form (submit to backend) | FE-Lead | P0 | 3h |
| Implement client-side tenant detection (read from Host) | FE-Lead | P0 | 1h |
| Build API client with tenant context headers | FE-Lead | P0 | 2h |
| Test localhost routing: `admin.localhost` → admin panel, `gsu.localhost` → institution portal | All | P0 | 2h |

**Exit Criteria:**
- [ ] Tenant detected from Host header (subdomain or custom)
- [ ] Redis cache hit rate > 90% on repeated requests
- [ ] Memory fallback works if Redis unavailable
- [ ] Institution created via API → domain cached → immediately accessible
- [ ] `admin.localhost:3000/login` → super admin login
- [ ] `gsu.localhost:3000/login` → GSU institution portal
- [ ] Cross-institution API call returns 403 (isolation verified)
- [ ] All integration tests passing

---

### Sprint 3 — Connection Pooling & Security (Mar 31–Apr 4)

**Goal:** Per-tenant connection pools working. Tenant context mandatory on all queries. Audit logging. Security isolation verified.

| Task | Owner | Priority | Est. |
|---|---|---|---|
| Implement `BelongsToFacility` query scope (tenant_id filter mandatory) | BE-Lead | P0 | 3h |
| Build `SetTenantContext` middleware (enforces req.tenant exists) | BE-Lead | P0 | 2h |
| Build `checkTenantAccess()` helper (verify req.tenant owns resource) | BE-Lead | P0 | 2h |
| Implement audit logging on all institutional operations | BE-Lead | P0 | 4h |
| Build `AuditService` + `audit_logs` table schema | BE-Lead | P0 | 3h |
| Verify connection pool reuse (pool.query() doesn't create new connections) | BE-Lead | P0 | 3h |
| Build security test suite (attempt cross-tenant access → 403) | BE-Lead | P0 | 4h |
| Build admin API endpoints with auth checks | BE-Lead | P0 | 3h |
| Configure error handling middleware (sanitize tenant exposure) | BE-Lead | P0 | 2h |
| Build Institution detail page (view/edit settings) | FE-Lead | P0 | 3h |
| Build Settings page (database config, subscription tier) | FE-Lead | P0 | 2h |
| Build Audit log viewer (recent activity) | FE-Lead | P1 | 2h |
| Build User management page (admin users per institution) | FE-Lead | P0 | 3h |
| Implement error boundary component (graceful degradation) | FE-Lead | P0 | 2h |
| Write E2E test: login → create institution → verify isolation | All | P0 | 3h |

**Exit Criteria:**
- [ ] All queries use BelongsToFacility scope (audit confirms)
- [ ] SetTenantContext runs on every request
- [ ] Cross-tenant API call returns 403 with audit log
- [ ] Audit logs capture: institution creation, config changes, user actions
- [ ] Connection pool reusing connections (< 1 new connection per 100 requests)
- [ ] All security tests passing
- [ ] E2E test: isolation verified from UI

---

### Sprint 4 — Admin Panel & Authentication (Apr 7–11)

**Goal:** Platform admin portal fully operational. Institution CRUD, domain management, user management, login/logout.

| Task | Owner | Priority | Est. |
|---|---|---|---|
| Build JWT authentication (issue, verify, refresh tokens) | BE-Lead | P0 | 4h |
| Implement password hashing + reset flow | BE-Lead | P0 | 3h |
| Build 2FA setup (optional TOTP via speakeasy) | BE-Lead | P1 | 3h |
| Build role/permission system (super_admin, facility_admin, viewer) | BE-Lead | P0 | 3h |
| Build `RequireRole` middleware | BE-Lead | P0 | 1h |
| Finalize institution CRUD (all edge cases) | BE-Lead | P0 | 2h |
| Build domain management API (add, verify, test subdomain) | BE-Lead | P0 | 3h |
| Implement subscription tier enforcement (free tier = 1 institution) | BE-Lead | P1 | 2h |
| Build dashboard API (KPIs: institution count, active users, traffic) | BE-Lead | P0 | 3h |
| Build authentication pages (login, register, password reset, 2FA setup) | FE-Lead | P0 | 5h |
| Build admin dashboard (overview cards, institution grid) | FE-Lead | P0 | 4h |
| Build institution management pages (list, create, edit, delete) | FE-Lead | P0 | 5h |
| Build domain configuration UI (add custom domains, test DNS) | FE-Lead | P0 | 3h |
| Build user management pages (create admin users, assign roles) | FE-Lead | P0 | 3h |
| Build settings page (subscription, billing, API keys) | FE-Lead | P0 | 2h |
| Implement role-based UI (hide/show based on permission) | FE-Lead | P0 | 2h |
| Add loading states, error messages, success notifications | FE-Lead | P0 | 3h |
| Write unit tests: JWT, roles, permission checks | BE-Lead | P0 | 4h |

**Exit Criteria:**
- [ ] Super admin logs in → views all institutions
- [ ] Super admin creates institution → generates domain → accessible immediately
- [ ] Institution admin logs in → sees their own portal
- [ ] JWT tokens issue and verify correctly
- [ ] Role-based access control enforced
- [ ] Custom domain setup instructions provided in UI
- [ ] All authentication flows tested
- [ ] No hardcoded colors (CSS variables only)

---

### Sprint 5 — Production Deployment & Go-Live (Apr 14–21)

**Goal:** Production environment ready. Monitoring active. All tests passing. Pilot facility live.

| Task | Owner | Priority | Est. |
|---|---|---|---|
| Build production Docker image (multi-stage, optimized) | BE-Lead | P0 | 3h |
| Configure production `.env` (secrets, database replicas, logging) | BE-Lead | P0 | 2h |
| Set up Nginx reverse proxy + self-signed SSL | BE-Lead | P0 | 3h |
| Configure Supervisor for process management (Node.js, Redis, Meilisearch) | BE-Lead | P0 | 3h |
| Implement logging (Winston, structured JSON) | BE-Lead | P0 | 2h |
| Set up health check endpoint (`/health`) | BE-Lead | P0 | 1h |
| Build backup strategy (daily PG dumps → local + S3) | BE-Lead | P1 | 3h |
| Configure read replica (optional, for high availability) | BE-Lead | P2 | 4h |
| Load test (concurrent institutions, 1000 users) | BE-Lead | P1 | 4h |
| Performance optimization: query caching, index tuning | BE-Lead | P1 | 3h |
| Final security audit: SQL injection, XSS, CSRF checks | BE-Lead | P0 | 3h |
| Write deployment runbook (step-by-step) | BE-Lead | P0 | 2h |
| Build production UI: status page, incident dashboard | FE-Lead | P1 | 2h |
| Accessibility audit (WCAG AA) | FE-Lead | P0 | 2h |
| Mobile responsiveness check (all pages) | FE-Lead | P0 | 2h |
| Fix all accessibility violations | FE-Lead | P0 | 3h |
| Write end-to-end test: full institution lifecycle (create → use → monitor) | All | P0 | 3h |
| Run final test suite (unit, integration, E2E) | All | P0 | 2h |
| Fix any failing tests | All | P0 | 3h |
| Deploy to staging → 48-hour stability verification | BE-Lead | P0 | 8h |
| UAT with stakeholders (institution creation, domain setup, login) | All | P0 | 4h |
| Deploy to production → pilot facility go-live | BE-Lead | P0 | 4h |
| Monitor production health (first 72 hours) | All | P0 | 2h per day |

**Exit Criteria:**
- [ ] Production environment deployed and stable
- [ ] All services running via Supervisor
- [ ] Logs centralized (JSON format)
- [ ] Health check returns 200 OK
- [ ] Performance: P95 < 500ms
- [ ] Load test passes (1000 concurrent users)
- [ ] Backup runs daily (verified restore)
- [ ] Security audit: zero P0/P1 findings
- [ ] Accessibility: WCAG AA compliant
- [ ] All unit + integration + E2E tests green
- [ ] Staging stable for 48+ hours
- [ ] UAT signed off
- [ ] Pilot facility LIVE
- [ ] Zero critical incidents for 72 hours post-go-live

---

## 6. Definition of Done

Every task is "done" only when ALL of the following are true:

| # | Criterion |
|---|---|
| 1 | Code follows SRMS Developer Guidelines (naming, structure, patterns) |
| 2 | All queries with `institution_id` use `BelongsToFacility` scope (audit confirms) |
| 3 | All URL-exposed models use UUID (getRouteKeyName() returns 'uuid') |
| 4 | Multi-table writes wrapped in database transactions |
| 5 | Unit tests exist for happy path + at least 1 error path |
| 6 | TypeScript strict mode — zero `any` types |
| 7 | All components use theme-aware CSS variables (no hard-coded colors) |
| 8 | All data tables use shared `DataTable` component |
| 9 | PR reviewed and approved (BE-Support → BE-Lead; all PRs cross-reviewed) |
| 10 | CI pipeline green (lint, test, build) |
| 11 | Dark mode renders correctly |
| 12 | Tenant isolation verified (cross-tenant access = 403) |
| 13 | Audit log captures the operation (if user-facing) |

---

## 7. Development Workflow

### Git Branch Strategy

```
main                          ← Production releases only (tagged v1.0, v1.1)
  └── develop                 ← Integration branch (all PRs merge here)
       ├── feat/sprint-1-platform-db
       ├── feat/sprint-2-tenant-detection
       ├── feat/sprint-3-security
       ├── feat/sprint-4-admin-panel
       └── feat/sprint-5-production
```

### Branch Naming

```
feat/sprint-{N}-{short-description}
fix/sprint-{N}-{short-description}
refactor/sprint-{N}-{short-description}
```

### Commit Convention

```
feat(tenant): implement tenant detection middleware
fix(auth): correct JWT refresh token expiry
refactor(cache): extract Redis service logic
test(security): add cross-tenant isolation tests
chore(deps): update Express to 4.20
```

### PR Rules

1. Every PR targets `develop`
2. PR description: what changed, why, how to test, key architecture decisions
3. BE-Support PRs → reviewed by BE-Lead
4. FE PRs → reviewed by FE-Lead
5. CI must be green before merge
6. No `console.log()` or comments like `// TODO` in production code
7. Squash merge to keep history clean

### Daily Workflow

```
09:00  Stand-up (10 min)
09:15  Code — morning focus (3.5 hours)
12:45  Lunch
13:45  PR reviews (30 min)
14:15  Code — afternoon focus (3 hours)
17:15  Push, update tasks, plan next day
17:30  End of day
```

---

## 8. Environment Setup

### Prerequisites (Every Developer Machine)

| Software | Version | Purpose |
|---|---|---|
| Node.js | 20 LTS | Runtime |
| npm | 10+ | Package manager |
| PostgreSQL | 16+ | Database |
| Redis | 7+ | Cache |
| Docker | 24+ | Containerization |
| Git | 2.x | Version control |
| VS Code (optional) | latest | Editor |

### Local Setup Script

```bash
# 1. Clone
git clone <repo-url> srms && cd srms

# 2. Install
npm install

# 3. Environment
cp .env.example .env
# Edit .env: set DB_HOST, DB_USER, DB_PASSWORD, REDIS_URL

# 4. Database
createdb srms_platform
npx prisma migrate dev --name init

# 5. Seed super admin
npx ts-node scripts/seed.ts

# 6. Start services (separate terminals)
# Terminal 1: PostgreSQL (if local) or docker-compose up db redis
docker compose up -d

# Terminal 2: Node.js app
npm run dev

# Terminal 3: Frontend
npm run dev:frontend

# 7. Test
curl -X GET http://localhost:3000/health
# Should return { status: "ok" }
```

### Configure Hosts File (Windows)

Add to `C:\Windows\System32\drivers\etc\hosts`:
```
127.0.0.1 admin.localhost
127.0.0.1 fuk.localhost
127.0.0.1 gsu.localhost
127.0.0.1 atbu.localhost
```

### Verify Setup

```bash
npm run test              # Unit tests
npm run test:integration # Integration tests
npm run build            # TypeScript check
npm run lint             # ESLint
```

---

## 9. Database Migration Execution Order

### Platform Database (~12 tables, created Sprint 1)

```sql
-- Phase 1: Foundation
CREATE TABLE institutions (
  id UUID PRIMARY KEY,
  subdomain VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  database_name VARCHAR(255) UNIQUE NOT NULL,
  admin_email VARCHAR(255) NOT NULL,
  database_url TEXT,
  status ENUM('active', 'inactive', 'suspended'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE domains (
  id UUID PRIMARY KEY,
  institution_id UUID REFERENCES institutions(id),
  domain_name VARCHAR(255) UNIQUE NOT NULL,
  domain_type ENUM('subdomain', 'custom'),
  verified BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  institution_id UUID UNIQUE REFERENCES institutions(id),
  tier ENUM('free', 'starter', 'professional', 'enterprise') DEFAULT 'free',
  max_users INT DEFAULT 10,
  max_institutions INT DEFAULT 1,
  expires_at TIMESTAMP,
  status ENUM('active', 'expired', 'cancelled'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE platform_users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  institution_id UUID REFERENCES institutions(id),
  role ENUM('super_admin', 'facility_admin', 'accountant') DEFAULT 'facility_admin',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  institution_id UUID REFERENCES institutions(id),
  user_id UUID REFERENCES platform_users(id),
  action VARCHAR(255),
  entity_type VARCHAR(255),
  entity_id UUID,
  changes JSON,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE settings (
  id UUID PRIMARY KEY,
  institution_id UUID REFERENCES institutions(id),
  key VARCHAR(255),
  value TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_institutions_subdomain ON institutions(subdomain);
CREATE INDEX idx_domains_domain_name ON domains(domain_name);
CREATE INDEX idx_domains_institution_id ON domains(institution_id);
CREATE INDEX idx_audit_logs_institution_id ON audit_logs(institution_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

### Tenant Database Template

**Deferred to Phase 5+ (Institution-Specific Modules)** — Each institution will define their own modules based on needs.

Institution may choose to implement any of the following post-foundation:

- **Phase 5: Student Management** — Registration, profiles, enrollment numbers, bulk import, academic history tracking
- **Phase 6: Course Management** — Course catalogs per department, prerequisites, curriculum mapping, level assignment
- **Phase 7: Fee Processing & Billing** — Fee structures, invoicing, payment tracking, exemptions, waivers per institution
- **Phase 8: Enrollment & Registration** — Course selection, registration periods, add/drop deadlines, registration confirmations
- **Phase 9: Grade Entry & Management** — Lecturer grade entry, transcripts (PDF), GPA calculations, grade disputes, grade scales per institution
- **Phase 10: Payment Gateway Integration** — Paystack/Flutterwave online payments, receipts, payment settlements per institution

All institution-specific modules inherit the multi-tenant foundation and automatically get:
- ✅ Tenant context (logged-in institution)
- ✅ Database isolation (separate schema per tenant)
- ✅ Cross-tenant protection (403 Forbidden)
- ✅ Audit logging (all changes tracked)
- ✅ Admin dashboard integration
- ✅ Role-based access control (RBAC) ready
- ✅ API versioning (v1, v2, etc.)

**Why skip institution modules in Phase 0?** The foundation is the hardest part. Once it's solid, building student modules takes 1 week, not a month. Each new module gets institutional customization immediately.

---

## 10. Testing Strategy

### Test Pyramid

```
          ┌──────────────┐
          │   E2E (10%)  │  Playwright — institution lifecycle
      ┌───┤ Integration  │  (Sprint 5)
      │   │   (30%)      │
      │   ├──────────────┤
      │   │  Unit (60%)  │  Jest — services, utilities
      └───┴──────────────┘
```

### Test Coverage Targets

| Sprint | Backend | Frontend | E2E |
|---|---|---|---|
| Sprint 1–2 | ≥ 60% | ≥ 50% | — |
| Sprint 3–4 | ≥ 70% | ≥ 60% | — |
| Sprint 5 | ≥ 80% | ≥ 70% | Full suite |

### Test Commands

```bash
# Backend
npm run test                    # All tests
npm run test -- TenantService  # Specific file
npm run test:coverage          # With coverage

# Frontend
npm run test:frontend          # Vitest
npm run test:frontend -- --ui  # Interactive

# E2E (Sprint 5)
npm run test:e2e               # Playwright
```

### Key Test Scenarios

**Backend**:
1. Tenant detection (subdomain → correct institution)
2. Redis caching (cache hit rate > 95%)
3. Cross-tenant blocking (attempt access to other institution's DB → 403)
4. Institution CRUD (create → retrieve → update → delete)
5. Connection pooling (pools reused, not recreated)

**Frontend**:
1. Login → dashboard navigation
2. Institution creation form validation
3. Tenant context preserved throughout session
4. Dark/light mode toggle
5. Responsive design (mobile/tablet/desktop)

**E2E (Sprint 5)**:
1. Super admin logs in → creates institution → domain accessible
2. Multiple institutions coexist without cross-talk
3. End-to-end encryption (if applicable)

---

## 11. Risk Register

| # | Risk | Impact | Probability | Mitigation |
|---|---|---|---|---|
| R1 | Scope creep (want to add students in Phase 0) | Critical | High | Track all requests in Phase 5 backlog; strict scope enforcement via sprint review |
| R2 | Redis unavailable on production | High | Medium | In-memory fallback provides graceful degradation; switch happens automatically |
| R3 | PostgreSQL connection limit exhausted | High | Low | Connection pooling limits connections; test with 1000 concurrent users (Sprint 5) |
| R4 | Subdomain DNS resolution fails | Medium | Low | Custom domain fallback; test DNS before production deployment |
| R5 | Developer unavailability | Medium | Low | Code documented; CI/CD reproducible; BE-Support can continue if BE-Lead unavailable |
| R6 | Integration bugs in final week | High | Medium | Continuous integration from Sprint 2; don't wait until Sprint 5 |
| R7 | Tenant detection logic has race condition | High | Low | Test with concurrent requests; use database locks if needed |
| R8 | Docker image build fails in production | Medium | Low | Test image build locally; CI pipeline catches issues before deployment |
| R9 | Audit logs fill disk (high volume writes) | Medium | Medium | Archive old logs quarterly; set retention policy (90 days) |
| R10 | Team member is unfamiliar with multi-tenant architecture | Medium | High | Pair programming in Sprint 1–2; enforce developer guidelines; code review rigorously |

---

## 12. Quality Gates

### Gate 1: Tenant Detection Working (End of Sprint 2 — March 28)

- [ ] Tenant detected from Host header (gsu.localhost → gsu institution)
- [ ] Redis cache hit rate > 90%
- [ ] Memory fallback works if Redis unavailable
- [ ] Institution CRUD operational
- [ ] Admin and institution portals accessible
- [ ] Integration tests passing
- [ ] CI pipeline green

### Gate 2: Security Isolation Verified (End of Sprint 3 — April 4)

- [ ] Cross-tenant API call returns 403 (verified via test)
- [ ] All queries use BelongsToFacility scope (audit confirms)
- [ ] Audit logs capture all operations
- [ ] Connection pooling working (< 1 new connection per 100 requests)
- [ ] SetTenantContext middleware enforced
- [ ] Security tests passing

### Gate 3: Admin Panel Complete (End of Sprint 4 — April 11)

- [ ] Institution CRUD fully operational (all edge cases)
- [ ] Domain management UI working
- [ ] User authentication (JWT) working
- [ ] Role-based access control enforced
- [ ] Dashboard showing KPIs
- [ ] All frontend tests passing
- [ ] Dark mode working

### Gate 4: Production Ready (End of Sprint 5 — April 21)

- [ ] Docker production image built and tested
- [ ] Nginx + SSL configured
- [ ] Supervisor managing Node processes
- [ ] Logging active (structured JSON)
- [ ] Health check endpoint works
- [ ] Performance: P95 < 500ms
- [ ] Load test passed (1000 concurrent users)
- [ ] Security audit: zero P0/P1 findings
- [ ] All tests green (unit, integration, E2E)
- [ ] Backup running daily (restore tested)
- [ ] Staging stable for 48+ hours
- [ ] UAT signed off
- [ ] **Pilot facility LIVE**

---

## 13. Deployment Milestones

| Milestone | Date | Target | What |
|---|---|---|---|
| **M1: Platform DB Live** | Mar 21 (Sprint 1) | Local | Institutions table, super admin, Express running |
| **M2: Multi-Tenant Verified** | Mar 28 (Sprint 2) | Local | Tenant detection, caching, multiple institutions accessible |
| **M3: Security Hardened** | Apr 4 (Sprint 3) | Local | Isolation verified, audit logging, connection pooling |
| **M4: Admin Portal Ready** | Apr 11 (Sprint 4) | Local | All CRUD operational, authentication working |
| **M5: Production Deployed** | Apr 18 (Sprint 5) | Staging | Full stack on production server |
| **M6: Go-Live** | Apr 21 (Sprint 5) | Production | **Pilot facility LIVE** |

### Production Server Checklist

- [ ] Ubuntu 24.04 LTS installed
- [ ] PostgreSQL 16+, Redis 7+ installed
- [ ] Docker installed (process management)
- [ ] Nginx + reverse proxy configured
- [ ] SSL certificate (self-signed or purchased)
- [ ] Supervisor configured (manage Node.js process)
- [ ] Cron job for daily backups
- [ ] Static IP assigned to server
- [ ] Firewall rules: port 80, 443 open; 3000 closed to WAN
- [ ] Monitor disk space (alerts at 80%)
- [ ] Logging centralized (check diskspace for logs)

---

## 14. Communication Cadence

| Event | Frequency | Duration | Who | Purpose |
|---|---|---|---|---|
| **Daily Stand-up** | 09:00 | 10 min | All | Blockers, progress, plan day |
| **Sprint Planning** | Monday 09:15 | 45 min | All + PM | Scope, assign, capacity |
| **Sprint Review** | Friday 16:00 | 30 min | All + stakeholders | Demo, metrics |
| **Sprint Retro** | Friday 16:30 | 15 min | All | Improve process |
| **Gate Review** | End of Gates 1-4 | 30 min | All + PM | Pass/fail criteria |
| **Code Review** | Async | — | All | PR feedback, architectural fit |

### Escalation Path

```
Blocker (mid-sprint) → Stand-up → PM resolves < 2 hours → Escalate < 4 hours
```

---

## Quick Reference Card

```
┌────────────────────────────────────────────────────────────────────────┐
│             SRMS MULTI-TENANT FOUNDATION — QUICK REFERENCE             │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  TIMELINE:     5 sprints × 1 week = Mar 17 – Apr 21, 2026            │
│  TEAM:         BE-Lead + FE-Lead (+ optional BE-Support)              │
│  SCOPE:        Multi-tenant foundation ONLY (no institution modules)   │
│  GATES:        G1(Mar 28) G2(Apr 4) G3(Apr 11) G4(Apr 21)             │
│                                                                        │
│  STACK:        Node.js 20 + Express 4 + React 18 + Vite 5             │
│                PostgreSQL 16 + Redis 7                                │
│                Docker Compose + Nginx                                 │
│                                                                        │
│  TABLES:       12 (platform DB only) in ~6 migrations                 │
│  ENDPOINTS:    ~20 REST APIs (institution CRUD, auth)                 │
│  COMPONENTS:   ~8 React components (admin panel, auth pages)          │
│                                                                        │
│  LOCAL DEV:    admin.localhost, fuk.localhost, gsu.localhost          │
│  PRODUCTION:   admin.yusrms.com, fuk.yusrms.com, etc. (future)        │
│                                                                        │
│  KEY RULES:                                                            │
│    1. Every query includes institution_id filter (audit confirms)     │
│    2. Tenant detected from Host header (subdomain or custom domain)   │
│    3. Redis cache with memory fallback (> 95% hit rate target)        │
│    4. Per-tenant connection pools (reused, not recreated)             │
│    5. Cross-tenant access = 403 (verified via test)                   │
│    6. Audit log captures all operations                               │
│    7. TypeScript strict mode (zero `any` types)                       │
│    8. Theme-aware CSS (no hard-coded colors)                          │
│    9. PR reviewed before merge (architectural fit)                    │
│    10. CI green before deployment (lint, test, build)                 │
│                                                                        │
│  NEXT PHASE:   Phase 5 — Institution Modules (students, courses, etc) │
│                (Not started until this foundation is proven solid)    │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Appendix A: Environment Variables

```bash
# Server
PORT=3000
NODE_ENV=development

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=srms_platform
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-secret-key-here-min-32-chars
JWT_EXPIRY=24h

# Logging
LOG_LEVEL=debug
LOG_FORMAT=json

# Email (optional)
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=noreply@example.com
MAIL_PASSWORD=

# Frontend
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=SRMS
```

---

## Appendix B: Deployment Checklist

```bash
# Pre-deployment
[ ] All tests passing locally
[ ] CI pipeline green on develop branch
[ ] Code reviewed and merged
[ ] Database migrations tested
[ ] .env.production configured
[ ] Docker image builds without errors

# Staging deployment
[ ] docker build -t srms:latest .
[ ] docker run -d -p 3000:3000 --env-file .env.production srms:latest
[ ] Health check: curl http://localhost:3000/health
[ ] Smoke tests: create institution → verify domain → login

# Production deployment
[ ] Backup current production database
[ ] Deploy image to production server
[ ] Run database migrations: npm run migrate:prod
[ ] Check logs for errors
[ ] Monitor CPU, memory, disk
[ ] Verify all services running: ps aux | grep node
[ ] Test with real users (UAT)

# Post-go-live
[ ] Monitor for 72 hours
[ ] Collect user feedback
[ ] Fix any critical bugs
[ ] Document lessons learned
```

---

**Document Version:** 2.0 (IHMS-Style Complete Rewrite)  
**Last Updated:** March 16, 2026  
**Status:** Ready for Sprint 1 execution  
**Next Review:** March 21, 2026 (Sprint 1 Gate Review)
