# Student Records Management System (SRMS)

🎓 A **production-grade multi-tenant SaaS platform** for managing academic records across unlimited educational institutions.

Think of it like: **Shopify for schools** — one system, unlimited institutions, complete isolation.

[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16.x-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7.x-DC382D?logo=redis&logoColor=white)](https://redis.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

---

## 📚 What is SRMS?

SRMS is a **Multi-Tenant SaaS System** — one application that serves **hundreds of institutions simultaneously**.

### The Core Concept

```
ONE SYSTEM
   ↓
MANY INSTITUTIONS
   ↓
COMPLETE ISOLATION
```

**Example**:
```
gsu.yusrms.com       → Gombe State University (own database)
fuk.yusrms.com       → Federal University Kashere (own database)
atbu.yusrms.com      → ATBU (own database)
portal.gsu.edu.ng    → GSU custom domain (own database)
```

**Critical Rule**: Students at GSU will NEVER see FUK data. They don't even know FUK exists.

---

## 💻 Local Development vs Production

### Development (Your Local Server)
Use **localhost** for testing before buying a domain:

```
admin.localhost      → Platform admin (superadmin)
fuk.localhost        → Federal University Kashere (test institution)
gsu.localhost        → Gombe State University (test institution)
atbu.localhost       → ATBU (test institution)
```

### Production (After Buying Domain)
Once your project is complete and you've acquired a domain (e.g., `yusrms.com`):

```
admin.yusrms.com     → Platform admin (superadmin)
fuk.yusrms.com       → Federal University Kashere
gsu.yusrms.com       → Gombe State University
atbu.yusrms.com      → ATBU
portal.gsu.edu.ng    → GSU custom domain (if they bring their own domain)
```

**The code works identically** — only the domain changes. When you're ready for production:
1. Update DNS records for your domain
2. Setup SSL/TLS certificate
3. Point your domain to your production server
4. No code changes needed! ✅

---

## 🏗️ Architecture Overview

SRMS consists of **6 major components** working together:

```
┌─────────────────────────────────────────────────────────┐
│                    INTERNET (User)                       │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
   gsu.yusrms.com        portal.gsu.edu.ng
        │                         │
        └────────────┬────────────┘
                     │ DNS Resolution
                     ▼
        ┌────────────────────────┐
        │  Your Server IP         │
        │ (1.2.3.4)              │
        └────────────┬───────────┘
                     │
        ┌────────────▼───────────┐
        │  Node.js API Server     │
        │  - Tenant Detection     │
        │  - Request Routing      │
        └────────────┬───────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
    Redis Cache  Connection Pool  Platform DB
    (Caching)    (Performance)   (Metadata)
        │            │            │
        └────────────┼────────────┘
                     │
        ┌────────────▼───────────────────┐
        │  PostgreSQL Databases          │
        │ ├─ srms_platform (master)     │
        │ ├─ gsu_db (institution)       │
        │ ├─ fuk_db (institution)       │
        │ └─ atbu_db (institution)      │
        └────────────────────────────────┘
```

### The 6 Components

| Component | Purpose | Example |
|-----------|---------|---------|
| **DNS System** | Route domains to your server | `*.yusrms.com` → `1.2.3.4` |
| **Node.js Server** | Handle incoming requests | Express server on port 3000 |
| **Tenant Detection** | Identify which institution the request is for | Extract `gsu` from `gsu.yusrms.com` |
| **Redis Cache** | Store tenant metadata in memory for speed | `gsu → {db: gsu_db}` |
| **Connection Pool** | Reuse database connections efficiently | Pool of connections per tenant DB |
| **PostgreSQL Databases** | Store all data | Platform DB + N tenant DBs |

---

## 🌍 Domain Types

Your system supports **two types of domains**:

### Type 1: Platform Subdomains (Wildcard)

Universities use a subdomain on your main domain.

**Local Development Example**:
```
admin.localhost
fuk.localhost
gsu.localhost
atbu.localhost
```

**Production Example**:
```
gsu.yusrms.com
fuk.yusrms.com
atbu.yusrms.com
```

**DNS Setup**:
```
Domain: yusrms.com
Wildcard Record:
  Type: A
  Name: *
  Value: YOUR_SERVER_IP (1.2.3.4)
```

Now **any subdomain automatically works**. You don't create them manually.

### Type 2: Custom School Domains

Universities bring their own domain.

**Example**:
```
portal.gsu.edu.ng
students.atbu.edu.ng
```

**DNS Setup** (University configures):
```
DNSProvider (e.g., Cloudflare for gsu.edu.ng)
  Type: A
  Name: portal
  Value: YOUR_SERVER_IP
```

**In your system:**
```
institution: GSU
custom_domain: portal.gsu.edu.ng
platform_subdomain: gsu
```

When request arrives at `portal.gsu.edu.ng`, your system routes it to **GSU's database**.

---

## 💾 Database Design

SRMS uses **two different database types**:

### 1. Platform Database (`srms_platform`)

Master database storing **all institution metadata**.

**Tables**:
```
institutions       → List of all schools
subscriptions      → Institution billing info
domains           → Domain mappings (subdomain/custom)
platform_users    → Platform admins (your team)
audit_logs        → All system changes
settings          → Global configuration
```

**Example `institutions` table**:
```
id  | name                    | subdomain | custom_domain    | db_name   | status
1   | Gombe State University  | gsu       | portal.gsu.edu.ng| gsu_db    | active
2   | Fed Uni Kashere        | fuk       | NULL             | fuk_db    | active
3   | ATBU                   | atbu      | NULL             | atbu_db   | active
```

**Who accesses it**: Platform admins (your team) + every request (for lookups)

### 2. Institution Databases

Each institution gets **its own isolated PostgreSQL database**.

**Example databases**:
```
gsu_db
fuk_db
atbu_db
new_university_db
```

**What's inside each institution DB**:
```
students         → Student records
staff           → Lecturers, admins, etc.
courses         → Course definitions
enrollments     → Student↔Course relationships
grades          → Assessment results
payments        → Fee transactions
departments    → Organizational structure
```

**Who accesses it**: Only that institution's users

---

## 🔍 How Tenant Detection Works

When a student visits the portal:

```
Student enters: gsu.yusrms.com
                │
                ▼
Server receives request with:
  req.headers.host = "gsu.yusrms.com"
                │
                ▼
Tenant Detection Middleware:
  1. Extract subdomain: "gsu"
  2. Check Redis cache for "gsu"
  3. If found: Return {db: "gsu_db"}
  4. If not: Query platform DB
  5. Cache result in Redis
                │
                ▼
Request now has: req.tenant = {
  institution_id: 1,
  name: "Gombe State University",
  database: "gsu_db",
  subdomain: "gsu"
}
                │
                ▼
Use gsu_db for ALL queries in that request
```

**Critical**: Every request must have `req.tenant` set. Never query without knowing which institution the request is for.

---

## ⚡ Redis Caching Layer

Without caching, every request would query the platform database. Too slow.

**Solution**: Redis in-memory cache

**How it works**:
```
Request arrives: gsu.yusrms.com
   │
   ▼
Check Redis: 
   GET tenant:gsu
   │
   ├─ FOUND (99% of requests)
   │  Response: {db: gsu_db}
   │  Time: microseconds ✅
   │
   └─ NOT FOUND (new domain)
      Query platform DB
      Cache result in Redis (1-hour TTL)
      Time: milliseconds ✅
```

**Redis data structure**:
```
tenant:gsu → {id: 1, db: gsu_db, name: "Gombe State University"}
tenant:fuk → {id: 2, db: fuk_db, name: "Federal University Kashere"}
tenant:portal.gsu.edu.ng → {id: 1, db: gsu_db, ...}
```

**Benefits**:
- ✅ Sub-millisecond lookups
- ✅ Reduced database load
- ✅ Works even if platform DB is slow
- ✅ Automatic fallback to platform DB if Redis unavailable

---

## 🔄 Complete Request Flow

Here's what happens when a student logs in:

```
1. Student visits: gsu.yusrms.com/login
                │
                ▼
2. DNS Resolution
   *.yusrms.com → 1.2.3.4 (your server)
                │
                ▼
3. HTTP Request arrives at Node.js server
   Host: gsu.yusrms.com
   Path: /login
                │
                ▼
4. Tenant Detection Middleware
   Extract subdomain: "gsu"
   Redux cache lookup: "gsu" → {db: gsu_db}
                │
                ▼
5. req.tenant is set
   req.tenant = {
     id: 1,
     database: "gsu_db",
     name: "Gombe State University"
   }
                │
                ▼
6. Connection Pool Manager
   Reuse existing pool for gsu_db
   If no pool: Create pool (max 10 connections)
                │
                ▼
7. Query gsu_db
   SELECT * FROM students WHERE email = 'student@gsu.edu.ng'
                │
                ▼
8. Return response
   Login page with GSU branding
   User sees only GSU data
```

---

## 🔐 Security Isolation

**The golden rule**: Every database query must include the tenant context.

**Example - WRONG**:
```javascript
// ❌ WRONG - Could return data from other institutions
db.query("SELECT * FROM students");
```

**Example - CORRECT**:
```javascript
// ✅ CORRECT - Only GSU students returned
db.query(
  "SELECT * FROM students WHERE tenant_id = ?",
  [req.tenant.id]
);
```

**Middleware enforces this**:
```javascript
if (!req.tenant) {
  return res.status(401).send("Institution not identified");
}
```

**Defense in depth**:
- ✅ Separate databases (GSU can't access FUK database)
- ✅ Tenant ID on every table (logical isolation within DB)
- ✅ Middleware ensures req.tenant exists
- ✅ Query validations
- ✅ Audit logs track all access

---

## 🚀 Connection Pooling

Creating a new database connection for every request is slow.

**Solution**: Connection pooling

```
Request 1: gsu_db → Use connection 1
Request 2: gsu_db → Reuse connection 1
Request 3: fuk_db → Use connection 2
Request 4: gsu_db → Reuse connection 1
```

**Benefits**:
- ✅ 100x faster than creating new connections
- ✅ Prevents database connection exhaustion
- ✅ Automatic connection reuse

**Pool per institution**:
```
gsu_db pool   → max 10 connections
fuk_db pool   → max 10 connections
atbu_db pool  → max 10 connections
```

---

## 📋 Creating a New Institution

When super admin creates a new institution in platform panel:

**Local Development**:
```
Admin visits: http://admin.localhost:3000
Admin enters:
  Name: "New University"
  Subdomain: "newuni"
  Admin email: admin@newuni.edu.ng
                │
                ▼
System automatically:
  1. Create database: newuni_db
  2. Run migrations (create all tables)
  3. Insert into institutions table
  4. Create platform user (admin account)
  5. Update Redis cache
  6. Send welcome email to admin
                │
                ▼
Portal is now LIVE:
  newuni.localhost:3000 ✅
```

**Production**:
```
Admin visits: http://admin.yusrms.com
Same process, result:
  newuni.yusrms.com ✅
```

Students can now visit and log in immediately in either environment.

---

## 🛡️ Root Domain Handling

Your root domain/localhost should **not show anything public**.

**Behavior (localhost)**:
```
Visit: http://localhost:3000
Result: 404 Error
Message: "Institution not specified"
```

**Behavior (production)**:
```
Visit: yusrms.com
Result: 404 Error
Message: "Institution not specified"
```

**Why**: Security and simplicity. Hide your internal system.

**Redirect option (production)**:
```
yusrms.com → yusrms.com/platform (if logged in as admin)
or
yusrms.com → 404 (if not logged in)
```

---

## 📊 Scaling the System

As you grow to hundreds of institutions:

### Current Architecture (Development)
```
1 Server
1 Redis Instance
PostgreSQL (all databases)
```

### Scaling to Production

```
Load Balancer (Nginx)
        │
┌───────┼───────┐
│       │       │
Node    Node    Node
Server1 Server2 Server3
        │       │
        └───┬───┘
            │
        Redis Cluster
            │
    PostgreSQL Cluster
    (Primary + Replicas)
```

This architecture supports:
- ✅ **Millions** of students
- ✅ **Hundreds** of institutions
- ✅ **99.9%** uptime
- ✅ **Sub-100ms** average response time

---

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 20.x LTS
- **Framework**: Express.js 4.x
- **Language**: TypeScript 5.x
- **ORM**: Prisma 5.x
- **Caching**: Redis 7.x
- **Connection Pooling**: Built-in with PgBouncer support

### Frontend
- **Framework**: React 18.x
- **Bundler**: Vite 5.x
- **Styling**: TailwindCSS 3.x
- **UI Components**: shadcn/ui

### Database & Infrastructure
- **Database**: PostgreSQL 16.x (platform + tenant databases)
- **Cache**: Redis 7.x (tenant metadata, sessions, queues)
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Hosting**: Render, Railway, or self-hosted

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose 24.x
- Node.js 20.x (for local development)
- PostgreSQL 16.x
- Redis 7.x

### Local Development Setup (With Localhost)

**1. Clone repository**
```bash
git clone https://github.com/yourorg/srms.git
cd srms
```

**2. Configure Windows hosts file** (one-time setup)
Add these entries to `C:\Windows\System32\drivers\etc\hosts`:
```
127.0.0.1 admin.localhost
127.0.0.1 fuk.localhost
127.0.0.1 gsu.localhost
127.0.0.1 atbu.localhost
```

**On Mac/Linux**: Edit `/etc/hosts` with the same entries

**Why**: Your computer needs to know that `admin.localhost` → your local computer

**3. Configure environment**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**4. Start Docker services**
```bash
docker compose up -d
```

**5. Initialize platform database**
```bash
docker compose exec backend npx prisma migrate deploy
```

**6. Start development servers**
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```


**6. Test system**
```
1. Access platform admin (superadmin):
   http://admin.localhost:3000/login

2. Create first institution via admin panel:
   - Name: "Gombe State University"
   - Subdomain: "gsu"
   - Admin email: "admin@gsu.edu.ng"

3. Test student portal:
   http://gsu.localhost:3000/login

4. Create another test institution:
   - Name: "Federal University Kashere"
   - Subdomain: "fuk"

5. Test second institution:
   http://fuk.localhost:3000/login

Backend API: http://localhost:3000 (API server)
Frontend Dev: http://localhost:5173 (React dev server)
```

---

## 📂 Project Structure

```
srms/
├── backend/
│   ├── src/
│   │   ├── common/
│   │   │   ├── middleware/
│   │   │   │   └── tenant.middleware.ts ⭐ (tenant detection)
│   │   │   └── filters/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── students/
│   │   │   ├── courses/
│   │   │   └── payments/
│   │   ├── services/
│   │   │   ├── tenant.service.ts ⭐ (tenant lookup + caching)
│   │   │   ├── redis.service.ts ⭐ (Redis operations)
│   │   │   └── database.service.ts ⭐ (connection pooling)
│   │   ├── app.module.ts (root module)
│   │   └── main.ts (entry point)
│   ├── prisma/
│   │   ├── schema.prisma (database schema)
│   │   ├── platform/ ⭐ (platform database schema)
│   │   └── migrations/
│   ├── package.json
│   ├── Dockerfile
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   │   └── api.ts (tenant-aware API client)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── docs/
│   ├── README.md (this file) 📍
│   ├── SRMS_Database_Schema.md (database design)
│   ├── SRMS_Implementation_Plan.md (phase-by-phase roadmap)
│   ├── SRMS_Developer_Guidelines.md (coding standards)
│   └── IHMS_to_SRMS_Replacement_Mapping.md (reference guide)
│
├── scripts/
│   └── init-databases.sql (platform database initialization)
│
├── docker-compose.yml ⭐ (multi-tenant setup)
├── .env.example
└── package.json (monorepo root)
```

**⭐ = Multi-tenant foundation files**

---

## 📚 Documentation

Complete technical guidance in the `docs/` folder:

| Document | Purpose |
|----------|---------|
| [README.md](README.md) | This file - Architecture overview |
| [SRMS_Database_Schema.md](docs/SRMS_Database_Schema.md) | Database design (platform + tenant DBs) |
| [SRMS_Implementation_Plan.md](docs/SRMS_Implementation_Plan.md) | Phase-by-phase development roadmap |
| [SRMS_Developer_Guidelines.md](docs/SRMS_Developer_Guidelines.md) | Coding standards & multi-tenant best practices |
| [SRMS_PRD_TypeScript.md](docs/SRMS_PRD_TypeScript.md) | Product requirements & user workflows |

---

## 🔗 Important Links

- **Platform Admin Panel**: (Coming soon) Manage institutions, domains, subscriptions
- **API Documentation**: (Coming soon) Swagger/OpenAPI docs
- **Architecture Diagrams**: See docs/SRMS_Database_Schema.md

---

## 🚨 Critical Rules for Multi-Tenant Systems

### 1. Every Request Must Have Tenant Context
```javascript
// Middleware MUST set req.tenant on every request
if (!req.tenant) {
  return res.status(401).json({ error: "Institution not identified" });
}
```

### 2. Never Query Without Tenant Isolation
```javascript
// ❌ WRONG
const students = await Student.findAll();

// ✅ CORRECT
const students = await Student.findAll({
  where: { tenant_id: req.tenant.id }
});
```

### 3. Use Separate Databases for Complete Isolation
```
Platform: srms_platform (institution metadata)
Tenant 1: gsu_db (GSU's students, courses, grades)
Tenant 2: fuk_db (FUK's students, courses, grades - completely separate)
```

### 4. Always Verify Tenant Access Before Operations
```javascript
// Verify student belongs to requesting institution
const student = await db.student.findUnique({
  where: {
    id: studentId,
    tenant_id: req.tenant.id
  }
});
if (!student) return res.status(404).send("Student not found");
```

---

## 📦 Development Workflow

### Creating a New Feature (Multi-Tenant Safe)

```typescript
// 1. Create service with tenant_id parameter
async getStudentsByDepartment(departmentId: string, tenantId: string) {
  return db.query(
    `SELECT * FROM students WHERE department_id = ? AND tenant_id = ?`,
    [departmentId, tenantId]
  );
}

// 2. Use in controller with req.tenant
async getDepartmentStudents(req, res) {
  const students = await this.service.getStudentsByDepartment(
    req.params.departmentId,
    req.tenant.id  // ← Always pass tenant context
  );
  res.json(students);
}

// 3. Route is automatically protected by tenant middleware
router.get('/departments/:departmentId/students', getDepartmentStudents);
```

---

## 🐛 Troubleshooting

### Tenant Not Detected
```
Check: 
1. request Host header matches a known subdomain/custom domain
2. Redis cache is running
3. Platform database has institution record
```

### Slow Requests
```
Check:
1. Redis cache is working (check KEYS tenant:* in Redis)
2. Connection pools are created (check PostgreSQL connections)
3. No N+1 queries in code
```

### Institution Data Leaking
```
CRITICAL: Audit all queries for WHERE tenant_id = ?
No exception - every query must have tenant filter
```

---

## 📄 License

MIT License - See LICENSE file for details

---

## 👥 Contributing

See [SRMS_Developer_Guidelines.md](docs/SRMS_Developer_Guidelines.md) for coding standards and multi-tenant development practices.
- **Styling**: TailwindCSS 3.x
- **UI Components**: shadcn/ui
- **State Management**: Zustand
- **HTTP Client**: Axios with tenant context

### Infrastructure
- **Reverse Proxy**: Nginx 1.26.x (domain routing)
- **Containerization**: Docker
- **Orchestration**: Docker Compose (development), Kubernetes (production)
- **DNS**: Wildcard DNS for subdomains
- **Message Queue**: Bull (Redis-based, for async jobs)

## 📋 Prerequisites

- Node.js 20.x LTS
- npm or yarn
- Docker & Docker Compose
- PostgreSQL 16.x (for development without Docker)
- Redis 7.x (for development without Docker)
- A domain name with wildcard DNS support (e.g., `*.yusrms.com`)

## 🚀 Quick Start

### Option 1: Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/srms.git
cd srms

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Update backend/.env with your configuration:
# PLATFORM_DB_URL=postgresql://postgres:postgres@postgres:5432/srms_platform
# REDIS_HOST=redis
# REDIS_PORT=6379

# Start all services
docker-compose up -d

# Create platform database (first run only)
docker-compose exec backend npm run prisma:migrate:platform

# Create a test institution (optional)
docker-compose exec backend npm run seed:institution

# Access the application
# Frontend: http://localhost:5173
# Platform Admin: http://localhost:5173/admin
# Backend API: http://localhost:3000
# API Docs: http://localhost:3000/api/docs
```

### Option 2: Local Development Setup

#### Backend

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Update .env with your PostgreSQL and Redis configuration

# Install Prisma CLI
npm install @prisma/cli -D

# Create platform database
npm run prisma:migrate:platform

# Start development server
npm run start:dev

# API available at http://localhost:3000
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Update VITE_API_URL and VITE_TENANT_SUBDOMAIN if needed

# Start development server
npm run dev

# App available at http://localhost:5173
```

## 🏗️ Architecture Overview

### 1. Multi-Tenant System Design

```
┌─────────────────────────────────────────────┐
│        User Domains (via DNS)               │
├─────────────────────────────────────────────┤
│ gsu.yusrms.com                              │
│ fuk.yusrms.com                              │
│ portal.gsu.edu.ng (custom domain)           │
└─────────────┬───────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────┐
│      Nginx (Domain Routing Layer)           │
│         Wildcard DNS: *.yusrms.com          │
└─────────────┬───────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────┐
│  NestJS Backend (Tenant Detection)          │
│  ├─ Tenant Middleware                       │
│  ├─ Tenant Context Extraction               │
│  └─ Database Routing                        │
└─────────────┬───────────────────────────────┘
              │
       ┌──────┼──────┐
       │      │      │
       ▼      ▼      ▼
    Redis  Platform  Tenant
    Cache   DB       DBs
   Cache   (schemas)  (data)
```

### 2. Database Architecture

**Platform Database** (`srms_platform`)
```sql
- institutions (metadata for all schools)
- domains (subdomain and custom domain mappings)
- subscriptions (billing info)
- platform_users (system administrators)
- settings (global system configuration)
```

**Tenant Databases** (one per institution)
```sql
- users (students, lecturers, staff)
- students, courses, enrollments
- grades, transcripts, results
- payments, invoices, receipts
- departments, academic_sessions
- notifications, announcements
- (all institution-specific data)
```

### 3. Tenant Detection Flow

```
Request arrives: https://gsu.yusrms.com/api/students
       │
       ▼
Extract host from req.headers.host
       │
       ▼
Parse subdomain: 'gsu'
       │
       ▼
Check Redis cache: tenant:gsu
       │
  ┌────┴────┐
  │ Cache   │ Cache Miss
  │ Hit     │
  ▼         ▼
Return    Query Platform DB:
Tenant    institutions.subdomain = 'gsu'
Metadata      │
       ▼
   Get database connection details
       │
       ▼
   Update Redis cache (TTL: 1 hour)
       │
       ▼
   req.tenant = { id, subdomain, database_url, ... }
       │
       ▼
   Proceed to route handler
```

### 4. Connection Pooling

Each tenant gets a **dedicated connection pool**:

```javascript
// Example: Tenant detection creates dynamic pool
const tenantPool = getOrCreatePool(tenant.database_url);
// Reuses connections for subsequent requests
// Connections remain open for performance
```

### 5. File Structure

```
srms/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.config.ts        (platform + tenant DB config)
│   │   │   ├── redis.config.ts
│   │   │   └── app.config.ts
│   │   ├── common/
│   │   │   ├── decorators/
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts
│   │   │   │   └── tenant.guard.ts       (validates tenant in request)
│   │   │   ├── interceptors/
│   │   │   │   ├── tenant.interceptor.ts (detects tenant from domain)
│   │   │   │   └── logging.interceptor.ts
│   │   │   ├── middleware/
│   │   │   │   └── tenant.middleware.ts  (tenant context setup)
│   │   │   └── pipes/
│   │   ├── modules/
│   │   │   ├── auth/               (authentication)
│   │   │   ├── platform-admin/     (create institutions, manage domains)
│   │   │   ├── students/
│   │   │   ├── courses/
│   │   │   ├── grades/
│   │   │   ├── billing/
│   │   │   └── [other-modules]/
│   │   ├── services/
│   │   │   ├── tenant.service.ts          (tenant lookup & caching)
│   │   │   ├── database.service.ts        (dynamic pool management)
│   │   │   ├── redis.service.ts
│   │   │   └── notification.service.ts
│   │   ├── prisma/
│   │   │   ├── platform.prisma.service.ts (platform DB client)
│   │   │   └── tenant.prisma.service.ts   (dynamic tenant DB client)
│   │   └── main.ts
│   ├── prisma/
│   │   ├── platform/
│   │   │   └── schema.prisma              (platform schema)
│   │   ├── tenant/
│   │   │   └── schema.prisma              (tenant schema)
│   │   └── migrations/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── hooks/
│   │   │   └── useTenant.ts        (extract tenant from domain)
│   │   ├── lib/
│   │   │   └── api.ts              (API client with tenant context)
│   │   ├── pages/
│   │   │   ├── admin/              (platform admin panel)
│   │   │   ├── dashboard/
│   │   │   └── [institution-pages]/
│   │   └── store/
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── MULTI_TENANT_ARCHITECTURE.md        (NEW)
│   ├── TENANT_OPERATIONS_GUIDE.md          (NEW)
│   ├── SRMS_PRD_TypeScript.md
│   └── SRMS_Database_Schema.md
├── docker-compose.yml
└── .gitignore
```

## 🔐 Authentication

### Tenant-Aware Authentication

- **JWT-based auth** with tenant context
- **Role-based access control (RBAC)** per institution
- **Session management** with tenant isolation
- **Refresh token rotation** for security

### User Roles

Each institution has its own role structure:
```
- Super Administrator (platform-wide)
- Rector / Vice-Chancellor
- Dean / Head of Faculty  
- Head of Department
- Lecturer / Instructor
- Course Coordinator
- Student
- Finance Officer
- Administrator
```

Users belong to one primary institution but can optionally be granted access to other institutions.

## 📖 Documentation

Complete documentation is available in `/docs`:

- [SRMS Product Requirements](./docs/SRMS_PRD_TypeScript.md) - Feature specifications
- [SRMS Database Schema](./docs/SRMS_Database_Schema.md) - Entity design
- [SRMS Developer Guidelines](./docs/SRMS_Developer_Guidelines.md) - Coding standards
- [SRMS Implementation Plan](./docs/SRMS_Implementation_Plan.md) - Timeline and phases
- [Multi-Tenant Architecture Guide](./docs/MULTI_TENANT_ARCHITECTURE.md) - SaaS system design (NEW)
- [Tenant Operations Guide](./docs/TENANT_OPERATIONS_GUIDE.md) - Creating institutions, domain mapping (NEW)

## 🌐 Managing Institutions (Platform Admin)

### Creating a New Institution

```javascript
// API Endpoint: POST /api/platform/institutions
{
  "name": "Gombe State University",
  "code": "GSU",
  "subdomain": "gsu",
  "country": "Nigeria",
  "city": "Gombe",
  "contact_email": "admin@gsu.edu.ng",
  "timezone": "Africa/Lagos"
}

// System automatically:
// 1. Creates database: gsu_db
// 2. Runs migrations on new database
// 3. Caches institution in Redis
// 4. Portal becomes available: gsu.yusrms.com
```

### Custom Domain Mapping

```javascript
// Add custom domain: portal.gsu.edu.ng
// User configures DNS: portal.gsu.edu.ng → YourServerIP
// System maps: portal.gsu.edu.ng → gsu_db
```

### Scaling Considerations

**For Hundreds of Institutions**:
1. Use LoadBalancer directing to multiple NestJS instances
2. Shared Redis cluster for tenant cache
3. PostgreSQL replication for platform DB
4. Connection pooling via PgBouncer
5. Read replicas for analytics queries

**Future Optimization** (when needed):
- Separate microservice for admission portal
- Tenant-specific cache partitioning
- Database sharding by institution_id range

## 🧪 Testing

```bash
# Backend tests
npm run test              # unit tests
npm run test:e2e          # end-to-end tests
npm run test:cov          # coverage report

# Frontend tests
npm run test              # component tests
npm run test:e2e          # E2E with Playwright
```

## 🚢 Deployment

### Production Checklist

- [ ] Set up wildcard DNS: `*.yusrms.com` → Your Server IP
- [ ] Configure PostgreSQL replication for high availability
- [ ] Set up Redis cluster for caching
- [ ] Configure load balancer for multiple NestJS instances
- [ ] Enable SSL/TLS on Nginx
- [ ] Set up automated backups for all tenant databases
- [ ] Configure monitoring and alerting
- [ ] Enable rate limiting on API
- [ ] Test tenant isolation with multiple institutions
- [ ] Set up CI/CD pipeline

### Environment Variables

**Backend** (`backend/.env`):
```bash
NODE_ENV=production
PLATFORM_DB_URL=postgresql://user:pass@host:5432/srms_platform
REDIS_HOST=redis-cluster.example.com
REDIS_PORT=6379
REDIS_PASSWORD=your_secret
LOG_LEVEL=info
JWT_SECRET=your_secret_key
JWT_EXPIRE=24h
```

**Frontend** (`frontend/.env`):
```bash
VITE_API_URL=https://api.yusrms.com
VITE_MAIN_DOMAIN=yusrms.com
```

## 📊 Monitoring

Monitor critical metrics:
- Tenant lookup latency (should be < 1ms with Redis)
- Database connection pool utilization  
- API response times per tenant
- Failed authentication attempts
- System resource usage

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Follow [SRMS Developer Guidelines](./docs/SRMS_Developer_Guidelines.md)
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

For support, issues, or feature requests:
- Open an issue on GitHub
- Email: support@yusrms.com
- Documentation: https://docs.yusrms.com

---

**Built with ❤️ for educational institutions**

cd backend
npm run test              # Unit tests
npm run test:cov          # Coverage
npm run test:e2e          # E2E tests

# Frontend
cd frontend
npm run test              # Unit tests
npm run test:e2e          # E2E tests
```

## 📦 Scripts

### Backend
```bash
npm run build             # Build production bundle
npm run start             # Start production server
npm run start:dev         # Start development server
npm run lint              # Run ESLint
npm run format            # Format code with Prettier
npm run prisma:generate   # Generate Prisma client
npm run prisma:migrate    # Run database migrations
npm run prisma:seed       # Seed database
npm run prisma:studio     # Open Prisma Studio
```

### Frontend
```bash
npm run dev               # Start development server
npm run build             # Build production bundle
npm run preview           # Preview production build
npm run lint              # Run ESLint
npm run check             # Check TypeScript
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh JWT token

### Students
- `GET /api/students` - List students
- `POST /api/students` - Create student
- `GET /api/students/:id` - Get student
- `PATCH /api/students/:id` - Update student

### Admissions
- `POST /api/admissions/apply` - Submit application
- `GET /api/admissions` - List applications (Admin)
- `PATCH /api/admissions/:id/approve` - Approve application

### Courses
- `GET /api/courses` - List courses
- `POST /api/courses` - Create course (Admin)
- `GET /api/courses/:id` - Get course details

### Grades
- `POST /api/grades` - Submit grades (Lecturer)
- `GET /api/grades/student/:studentId` - Get student grades

### Payments
- `POST /api/payments` - Create payment
- `GET /api/payments` - List payments
- `GET /api/payments/:id` - Get payment details

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/feature-name`
4. Submit pull request

## 📋 Development Guidelines

See [SRMS_Developer_Guidelines.md](./docs/SRMS_Developer_Guidelines.md) for:
- Code style and naming conventions
- Git workflow and commit messages
- Architecture patterns
- Naming conventions for database fields, functions, routes

## 📄 License

MIT License - see LICENSE file for details

## 👥 Team

- **Project Manager**: Your Name
- **Backend Lead**: Backend Developer
- **Frontend Lead**: Frontend Developer
- **DevOps**: DevOps Engineer

## 📞 Support

For issues, questions, or suggestions:
1. Check existing documentation
2. Create an issue on GitHub
3. Contact the development team

## 🎯 Roadmap

- ✅ Phase 1: Foundation & Authentication (Weeks 1-3)
- ⏳ Phase 2: Student Enrollment (Weeks 4-6)
- ⏳ Phase 3: Academic Management (Weeks 7-9)
- ⏳ Phase 4: Billing & Reports (Weeks 10-14)
- ⏳ Phase 5: Scaling & Production (Weeks 15-20)

---

**Made with ❤️ for educational institutions worldwide**

---

## Overview

SRMS is a **100% digital, multi-tenant school management system** designed for health training institutions (colleges, universities, polytechnics). It delivers end-to-end digital workflows covering student admission, registration, biodata management, academic records, course management, fee processing, result handling, attendance tracking, clinical postings, examinations, timetabling, notifications, and advanced analytics.

### Key Highlights

- **AI-Powered Student Analytics** — GPT-4 driven performance analysis, weak student detection, personalized recommendations
- **Comprehensive Admission System** — Online applications, document uploads, screening, admission letter generation
- **Academic Excellence Tools** — Course registration, GPA/CGPA calculation, transcript generation, carryover tracking
- **Multi-Institution Support** — Network-of-institutions model for university systems, multi-campus institutions with cross-facility analytics
- **Nigerian Education Context** — Naira currency, local compliance, Paystack/Flutterwave payments, Termii SMS
- **Multi-Tenant Architecture** — Supports on-premise and cloud deployment with complete institution-level data isolation via `institution_id` scoping

---

## Architecture

| Layer | Technology |
|-------|-----------|
| **Backend** | Express.js 4.x (Node.js 20+) |
| **Language** | TypeScript 5.x |
| **Frontend** | React 19.x + TypeScript |
| **Styling** | TailwindCSS 4.x + shadcn/ui |
| **Database** | PostgreSQL 15+ |
| **ORM** | Prisma 5.x |
| **API** | RESTful with JWT Authentication |
| **Cache/Queue** | Redis + Bull |
| **Real-time** | Socket.io |
| **AI Engine** | OpenAI GPT-4 API |
| **File Storage** | AWS S3 / Local Storage |
| **Payments** | Paystack / Flutterwave |
| **SMS** | Termii |
| **PDF Export** | PDFKit / Puppeteer |
| **Testing** | Vitest (Frontend), Jest (Backend), Playwright (E2E) |
| **Monitoring** | Winston Logger + Sentry |

### Architecture Pattern

**Domain-Driven Modular Monolith** — All features are organized into domain modules under `src/modules/{Domain}/`, with shared cross-cutting concerns in `src/shared/`.

```
src/
├── modules/
│   ├── auth/
│   ├── student/
│   ├── admission/
│   ├── course/
│   ├── grade/
│   ├── result/
│   ├── attendance/
│   ├── clinical/
│   ├── payment/
│   ├── notification/
│   └── ... (other modules)
├── shared/
│   ├── types/
│   ├── utils/
│   ├── guards/
│   ├── middleware/
│   ├── decorators/
│   └── services/
├── core/
│   ├── database/
│   ├── config/
│   ├── logger/
│   └── errors/
└── app.ts
```

---

## Modules & Phases (20 Core Modules)

| Phase | Modules | Description |
|-------|---------|-------------|
| **1 — Foundation** | Auth, RBAC, Institution Mgmt, User Mgmt, Audit | Core infrastructure, multi-institution tenant setup, role-based access |
| **2 — Student & Admission** | Admission, Student Profile, Course & Programme | Application system, student biodata, program management |
| **3 — Academic Core** | Course Registration, Academic Records, Attendance | Enrollment, transcripts, GPA/CGPA, attendance tracking |
| **4 — Assessment** | Grade Management, Result Processing, CBT/Exams | Grading, result entry/approval, online examinations |
| **5 — Clinical (Health Schools)** | Clinical Posting, Practical Labs | Hospital assignments, logbooks, assessments |
| **6 — Operations** | Timetabling, Notifications, Reports & Analytics | Schedule generation, messaging, dashboards |
| **7 — Finance & Billing** | Fees & Payments, Invoicing, Receipt Generation | Fee setup, payment processing, financial reporting |
| **8 — AI & Support** | AI Chatbot, Help Desk, Student Analytics | Intelligent assistance, ticketing system, performance analysis |

---

## Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x  
- **PostgreSQL** >= 15.x
- **Redis** >= 7.x (optional, for caching/queues)
- **Git** >= 2.x

---

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd srms

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Environment configuration - Backend
cd ../backend
cp .env.example .env.development
# Configure: DATABASE_URL, JWT_SECRET, FRONTEND_URL

# Environment configuration - Frontend  
cd ../frontend
cp .env.example .env.development
# Configure: VITE_API_URL

# Setup database
cd ../backend
npm run db:migrate
npm run db:seed

# Start the development server
npm run dev
```

### Development Mode (2 terminals)

```bash
# Terminal 1 — Backend (Express API)
cd backend
npm run dev
# Runs on http://localhost:3000

# Terminal 2 — Frontend (React SPA)
cd frontend
npm run dev
# Runs on http://localhost:5173
```

---

## Testing

```bash
# Backend tests (Jest)
cd backend
npm run test

# Frontend tests (Vitest)
cd frontend
npm run test

# E2E tests (Playwright)
npm run test:e2e

# Test coverage
npm run test:coverage
```

### Coverage Targets

| Layer | Target |
|-------|--------|
| Backend (Jest) | ≥ 80% |
| Frontend (Vitest) | ≥ 70% |
| E2E (Playwright) | Critical paths |

---

## Development Guidelines

### Key Conventions

- **Tenant Isolation**: Every model with `institution_id` uses the `BelongsToInstitution` scope with global scoping
- **UUID Public Keys**: All URL-exposed models use UUIDv7 — integer IDs are never exposed
- **Audit Trail**: Academic and financial models use audit logging for comprehensive change tracking
- **Money**: All Naira amounts use `Decimal` and are formatted with `formatNaira()` on the frontend
- **Search**: Full-text search via Prisma + PostgreSQL for students, courses, and resources
- **Feature Flags**: Controlled feature activation per institution
- **Validation**: Zod schemas for all API inputs

### Git Workflow

```
main ← develop ← feature/{module}-{feature-name}
                ← fix/{module}-{bug-description}
```

- Feature branches from `develop`
- PRs require code review before merge
- All tests must pass before merge
- Conventional commit messages: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`

---

## Database

The system uses approximately **50+ tables** organized by domain. Key conventions:

- `institution_id` on all tenant-scoped tables
- `uuid` (UUIDv7) column for public-facing identifiers
- Soft deletes on recoverable models
- Comprehensive schema defined in Prisma
- Audit logging for sensitive operations

For the complete schema reference, see [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

---

## Documentation

| Document | Description |
|----------|-------------|
| [SRMS_PRD_TypeScript.md](docs/SRMS_PRD_TypeScript.md) | Product Requirements Document — full system specification |
| [SRMS_Database_Schema.md](docs/SRMS_Database_Schema.md) | Complete database schema with table definitions |
| [SRMS_Developer_Guidelines.md](docs/SRMS_Developer_Guidelines.md) | Coding standards, conventions, and architecture rules |
| [SRMS_Implementation_Plan.md](docs/SRMS_Implementation_Plan.md) | Implementation roadmap with phase planning |

---

## Performance Targets

| Metric | Target |
|--------|--------|
| System uptime | ≥ 99.5% |
| Student registration | < 60 seconds |
| Page load (P95) | < 800ms |
| API response (P95) | < 200ms |

---

## License

This project is proprietary software. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
