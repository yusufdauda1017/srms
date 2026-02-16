# IHMS — Integrated Hospital Management System

> **A scalable, AI-powered hospital management platform built for the Nigerian healthcare market.**

[![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white)](https://laravel.com)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Inertia.js](https://img.shields.io/badge/Inertia.js-2.x-9553E9)](https://inertiajs.com)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-Proprietary-red)](#license)

---

## Overview

IHMS is a **100% paperless, federated hospital management system** designed to serve the full spectrum of Nigerian healthcare facilities — from small clinics to teaching hospitals. It delivers end-to-end digital workflows covering patient registration, billing, electronic medical records, pharmacy, laboratory, radiology, inpatient management, insurance claims, HR/payroll, and advanced analytics.

### Key Highlights

- **AI-Powered Clinical Intelligence** — GPT-4o-driven diagnosis suggestions, drug interaction alerts, and treatment recommendations (advisory only, doctor-confirmed)
- **Voice-First Documentation** — Doctors speak, the system transcribes and structures clinical notes via Web Speech API (offline) and OpenAI Whisper (online)
- **ICD-11 Classification** — WHO ICD-11 Embedded Coding Tool with local API deployment for structured, multi-axial diagnostic coding
- **Hospital Federation** — Network-of-hospitals model for group state-owned, NGO, or private hospital chains with cross-facility analytics and referral tracking
- **Nigerian Healthcare Context** — NHIS/HMO integration, Naira currency, local regulatory compliance, Paystack/Flutterwave payments, Termii SMS
- **Multi-Tenant SaaS** — Supports on-premise LAN deployment and cloud hosting with complete tenant isolation via `facility_id` scoping

---

## Architecture

| Layer | Technology |
|-------|-----------|
| **Backend** | Laravel 12 (PHP 8.4) |
| **Frontend** | React 19.2 + TypeScript |
| **Bridge** | Inertia.js 2.x (SPA without an API) |
| **Styling** | TailwindCSS 4.1 + shadcn/ui |
| **Database** | MySQL 8.0 / MariaDB 10.11+ |
| **Search** | Laravel Scout + Meilisearch |
| **Cache/Queue** | Redis |
| **AI Engine** | OpenAI GPT-4o API |
| **Voice Engine** | Web Speech API + OpenAI Whisper |
| **Payments** | Paystack / Flutterwave |
| **SMS** | Termii |
| **PDF Export** | DomPDF |
| **Testing** | Pest (backend), Vitest (frontend), Playwright (E2E) |
| **Monitoring** | Laravel Pulse + Sentry |

### Architecture Pattern

**Domain-Driven Modular Monolith** — All features are organized into domain modules under `app/Modules/{Domain}/`, with shared cross-cutting concerns in `app/Shared/`.

```
app/
├── Modules/
│   ├── Auth/
│   ├── Facility/
│   ├── Patient/
│   ├── Billing/
│   ├── Inventory/
│   ├── Clinical/
│   ├── Laboratory/
│   ├── Pharmacy/
│   ├── Radiology/
│   ├── Inpatient/
│   ├── Insurance/
│   ├── HR/
│   ├── Analytics/
│   ├── Federation/
│   └── AI/
├── Shared/
│   ├── Enums/
│   ├── Traits/          # BelongsToFacility, HasUuid, Auditable, HasRoles
│   ├── Scopes/          # FacilityScope (global), NetworkScope
│   ├── Services/        # TenantContext, AuditService
│   └── Middleware/
└── Providers/
```

---

## Modules & Phases

| Phase | Modules | Description |
|-------|---------|-------------|
| **1 — Foundation** | Auth, RBAC, Tenancy, Facility, Departments, Audit, Notifications | Core architecture, multi-tenant setup, role-based access control |
| **2 — Patient & Revenue** | Patient, Queue, Inventory, Billing, Insurance Partners | Patient registration, queue management, billing, payments |
| **3 — EMR & Clinical** | Encounters, Vitals, SOAP, Prescriptions, Lab, Radiology, Pharmacy, Voice, ICD-11, AI | Full electronic medical records with voice and AI |
| **4 — Inpatient** | Wards, Beds, Admissions, Nursing Notes, Discharge | Inpatient management and bed tracking |
| **5 — Insurance** | Claims Processing, Tariffs, HMO Integration | NHIS/HMO claims and settlement tracking |
| **6 — HR & Operations** | Staff Profiles, Attendance, Leave, Shifts, Payroll | Human resources and operational management |
| **7 — Analytics & Federation** | Dashboards, PDF/CSV Export, Federation Engine, Surveillance | Cross-facility analytics and reporting |
| **8 — Advanced** | Payment Gateway, SMS, E2E Tests, Mobile API, Teaching Hospital | Online payments, mobile API (Sanctum), advanced features |

---

## Prerequisites

- **PHP** >= 8.4
- **Composer** >= 2.x
- **Node.js** >= 20.x
- **MySQL** 8.0+ or **MariaDB** 10.11+
- **Redis** >= 7.x
- **Meilisearch** >= 1.x
- **Git** >= 2.x

---

## Installation

```bash
# Clone the repository
git clone https://github.com/SInnovative-Solutions-Limited/ihms.git
cd ihms

# Install PHP dependencies
composer install

# Install Node.js dependencies
npm install

# Environment configuration
cp .env.example .env
php artisan key:generate

# Configure your .env file with:
# - Database credentials (DB_HOST, DB_DATABASE, DB_USERNAME, DB_PASSWORD)
# - Redis connection (REDIS_HOST, REDIS_PORT)
# - Meilisearch (SCOUT_DRIVER, MEILISEARCH_HOST, MEILISEARCH_KEY)
# - OpenAI API key (OPENAI_API_KEY) — for AI features
# - Paystack/Flutterwave keys — for online payments
# - Termii API key — for SMS notifications

# Run database migrations
php artisan migrate

# Seed the database
php artisan db:seed

# Build frontend assets
npm run build

# Start the development server
php artisan serve
```

### Development Mode

```bash
# Terminal 1 — Laravel backend
php artisan serve

# Terminal 2 — Vite dev server (HMR)
npm run dev

# Terminal 3 — Queue worker
php artisan queue:work

# Terminal 4 — Meilisearch (if not running as a service)
meilisearch
```

---

## Testing

```bash
# Backend tests (Pest)
php artisan test

# Frontend tests (Vitest)
npm run test

# E2E tests (Playwright)
npx playwright test

# Test coverage
php artisan test --coverage
npm run test -- --coverage
```

### Coverage Targets

| Layer | Target |
|-------|--------|
| Backend (Pest) | ≥ 80% |
| Frontend (Vitest) | ≥ 70% |
| E2E (Playwright) | Critical paths |

---

## Development Guidelines

### Key Conventions

- **Tenant Isolation**: Every model with `facility_id` uses the `BelongsToFacility` trait with a global `FacilityScope`
- **UUID Public Keys**: All URL-exposed models use UUIDv7 via the `HasUuid` trait — integer IDs are never exposed
- **Audit Trail**: Clinical and financial models use the `Auditable` trait for comprehensive change logging
- **Money**: All Naira amounts use `DECIMAL(15,2)` and are formatted with `formatNaira()` on the frontend
- **Search**: Full-text search via Laravel Scout + Meilisearch on patients, products, and ICD-11 codes
- **Feature Flags**: Laravel Pennant for phase-based feature activation — no hard-coded boolean toggles
- **AI Output**: Always advisory only — never auto-applied without explicit doctor confirmation

### Git Workflow

```
main ← develop ← feature/{module}-{feature-name}
                ← fix/{module}-{bug-description}
```

- Feature branches from `develop`
- PRs require at least 1 review from the lead developer
- All tests must pass before merge
- Conventional commit messages: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`

---

## Database

The system uses approximately **75 tables** organized by domain phase. Key conventions:

- `facility_id` on all tenant-scoped tables
- `uuid` (UUIDv7) column for public-facing identifiers
- `SoftDeletes` on recoverable models
- `ENUM` columns backed by PHP 8.4 enums
- Polymorphic audit logging via `audit_logs` table

For the complete schema reference, see [docs/IHMS_Database_Schema.md](docs/IHMS_Database_Schema.md).

---

## Documentation

| Document | Description |
|----------|-------------|
| [IHMS_PRD_Laravel.md](docs/IHMS_PRD_Laravel.md) | Product Requirements Document — full system specification |
| [IHMS_Database_Schema.md](docs/IHMS_Database_Schema.md) | Complete database schema with ~75 table definitions |
| [IHMS_Developer_Guidelines.md](docs/IHMS_Developer_Guidelines.md) | Coding standards, conventions, and architecture rules |
| [IHMS_Implementation_Plan.md](docs/IHMS_Implementation_Plan.md) | 13-week sprint plan with team allocation |

---

## Team

| Role | Responsibility |
|------|---------------|
| **BE-A** (Lead Backend) | Architecture, core domain logic, complex integrations |
| **FE-A** (Lead Frontend) | Component architecture, complex UI workflows |
| **BE-B** (Support Backend) | Migrations, seeders, CRUD scaffolding, tests |
| **FE-B** (Support Frontend) | Layouts, forms, data tables, accessibility |

---

## Performance Targets

| Metric | Target |
|--------|--------|
| System uptime (LAN) | ≥ 99.5% |
| Patient registration | < 60 seconds |
| Consultation cycle | < 5 minutes |
| Page load (P95) | < 800ms |

---

## License

This project is proprietary software developed by **SInnovative Solutions Limited**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
