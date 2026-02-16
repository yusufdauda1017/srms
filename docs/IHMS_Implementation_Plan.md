# Nigerian IHMS — 3-Month Full System Implementation Plan

> **Project:** Integrated Hospital Management System (All 8 Phases)  
> **Timeline:** 13 Weeks (February 17 – May 16, 2026)  
> **Team:** 4 AI-Assisted Developers — BE-A (Lead Backend), FE-A (Lead Frontend), BE-B (Support Backend), FE-B (Support Frontend)  
> **Architecture:** Laravel 12 + Inertia.js 2.x (React 19.2), Domain-Driven Modular Monolith  
> **Reference:** IHMS_PRD_Laravel.md · IHMS_Developer_Guidelines.md · IHMS_Database_Schema.md  
> **Non-Negotiable:** The entire system — all 8 phases, federation, payments, mobile API, PDF exports, SMS, E2E tests — ships in 3 months.

---

## Table of Contents

1. [Scope & Ground Rules](#1-scope--ground-rules)
2. [What Ships in 3 Months](#2-what-ships-in-3-months)
3. [Team Allocation](#3-team-allocation)
4. [Sprint Calendar](#4-sprint-calendar)
5. [Sprint Breakdown](#5-sprint-breakdown)
6. [Definition of Done](#6-definition-of-done)
7. [Development Workflow](#7-development-workflow)
8. [Environment Setup](#8-environment-setup)
9. [Dependency Installation Order](#9-dependency-installation-order)
10. [Database Migration Execution Order](#10-database-migration-execution-order)
11. [Testing Strategy](#11-testing-strategy)
12. [Risk Register](#12-risk-register)
13. [Quality Gates](#13-quality-gates)
14. [Deployment Milestones](#14-deployment-milestones)
15. [Communication Cadence](#15-communication-cadence)

---

## 1. Scope & Ground Rules

### Non-Negotiable Scope

Every feature across all 8 phases of the PRD ships within 13 weeks. This includes items previously considered "post-3-month":

| Item | Status |
|---|---|
| Phase 1: Foundation & Core Architecture | **In scope** |
| Phase 2: Patient & Revenue Core | **In scope** |
| Phase 3: EMR, Voice, ICD-11, AI | **In scope** |
| Phase 4: Inpatient & Bed Management | **In scope** |
| Phase 5: Insurance & NHIS/HMO Claims | **In scope** |
| Phase 6: HR, Payroll & Operations | **In scope** |
| Phase 7: Analytics & Advanced Reporting | **In scope** |
| Phase 8: Teaching Hospital & Advanced AI | **In scope** |
| Hospital Federation Engine | **In scope** |
| Online Payment Gateway (Paystack/Flutterwave) | **In scope** |
| SMS Provider (Termii) Full Integration | **In scope** |
| PDF Report Export (DomPDF) | **In scope** |
| Read Replica Configuration | **In scope** |
| Automated E2E Tests (Playwright) | **In scope** |
| Mobile API (Sanctum — API-ready, not native app) | **In scope** |

### How This Is Possible: AI-Assisted Development

Every developer uses AI coding agents (Copilot, Cursor, Windsurf, Claude) as force multipliers. Expected velocity:

| Metric | Traditional | AI-Assisted | Multiplier |
|---|---|---|---|
| Lines of code/day/dev | 100–200 | 400–800 | 3–4× |
| Boilerplate (models, migrations, CRUD) | Manual | Generated in minutes | 10× |
| Test writing | Slow, tedious | AI generates from code | 5× |
| Documentation | Often skipped | AI generates inline | ∞ |
| Code review | Manual line-by-line | AI-assisted review | 2× |

**Rule:** AI generates, humans review and refine. Every AI-generated file must be read, understood, and approved by the responsible developer before committing.

### Success Criteria

| Metric | Target |
|---|---|
| System uptime (LAN) | ≥ 99.5% |
| Patient registration end-to-end | < 60 seconds |
| Full consultation cycle | < 5 minutes system interaction |
| Page load (P95) | < 800ms |
| Backend test coverage (Pest) | ≥ 80% |
| Frontend test coverage (Vitest) | ≥ 70% |
| E2E coverage (Playwright) | Critical paths covered |
| Zero critical/high security vulnerabilities | Enforced |
| Pilot facility live | By Week 13 |
| All ~75 database tables migrated | By Week 8 |
| All 8 phases feature-complete | By Week 12 |

---

## 2. What Ships in 3 Months

### Complete Module Map (~75 tables, 15 modules, 8 phases)

| Phase | Modules | Key Tables | Sprint Window |
|---|---|---|---|
| **1 — Foundation** | Auth, RBAC, Tenancy, Facility, Departments, Audit, Consent, Notifications, Monitoring, Resilience, Theming | `facilities`, `users`, `role_user`, `departments`, `audit_logs`, `consents` | Sprints 0–2 |
| **2 — Patient & Revenue** | Patient, Queue, Inventory, Billing, Insurance Partners, Reporting | `patients`, `queue_entries`, `products`, `inventory`, `stock_movements`, `invoices`, `invoice_items`, `payments`, `fee_schedules`, `billing_settings`, `insurance_partners` | Sprints 3–5 |
| **3 — EMR & Clinical** | Encounters, Vitals, SOAP, Prescriptions, Lab, Radiology, Pharmacy, Voice, ICD-11, AI Diagnostics, Templates, Favorites | `encounters`, `vital_signs`, `clinical_notes`, `prescriptions`, `prescription_items`, `lab_orders`, `lab_order_items`, `lab_results`, `radiology_orders`, `dispensing_records`, `voice_transcriptions`, `icd11_codes`, `ai_diagnostic_logs`, `clinical_templates`, `treatment_protocols`, `user_favorites` | Sprints 5–8 |
| **4 — Inpatient** | Wards, Beds, Admissions, Nursing Notes, Ward Rounds, Discharge | `wards`, `beds`, `admissions`, `nursing_notes` | Sprint 8 |
| **5 — Insurance** | Claims Processing, Tariffs, HMO Integration, Settlement Tracking | `insurance_claims`, `insurance_tariffs` | Sprint 9 |
| **6 — HR & Ops** | Staff Profiles, Attendance, Leave, Shifts, Payroll | `staff_profiles`, `attendance_records`, `leave_requests`, `shift_schedules`, `payroll_records` | Sprint 9 |
| **7 — Analytics & Federation** | Dashboards, PDF/CSV Export, Federation Engine, Network Dashboards, Disease Surveillance, Referrals, Read Replicas | `networks`, `network_user`, `network_referrals`, `network_data_sharing_consents` | Sprint 10 |
| **8 — Advanced** | Paystack/Flutterwave, Termii SMS, Playwright E2E, AI Fine-Tuning, Mobile API (Sanctum), Teaching Hospital Features | — | Sprints 10–11 |
| **Stabilization** | Bug fixes, UAT, Deployment, Pilot | — | Sprint 12 |

---

## 3. Team Allocation

### Developer Roles

| Role | Engineer | Responsibility |
|---|---|---|
| **BE-A** | Lead Backend | Architecture decisions, core domain logic, complex integrations (auth, RBAC, ICD-11, AI, federation, payments). Owns architectural integrity. |
| **FE-A** | Lead Frontend | Component architecture, complex UI (encounter workflow, ECT widget, dashboards). Owns design system consistency. |
| **BE-B** | Support Backend | Migrations, seeders, CRUD scaffolding, tests, config, supporting services (audit, notifications, SMS, backup, PDF, E2E). Takes direction from BE-A. |
| **FE-B** | Support Frontend | Layouts, secondary pages, forms, data tables, polish, accessibility, mobile-responsive audit. Takes direction from FE-A. |

> **Rule:** Leads (BE-A, FE-A) own architectural decisions and review all PRs from their support counterpart. Support engineers (BE-B, FE-B) focus on volume output — CRUD, tests, scaffolding — freeing leads for complex work.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                       13-WEEK TEAM ASSIGNMENT MAP                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  BACKEND A — BE-A (Lead)                BACKEND B — BE-B (Support)              │
│  ────────────────────────               ──────────────────────────               │
│  Sprint 0: Project scaffold, traits,    Sprint 0: All migrations (Phase 1-3),   │
│            Octane, module structure                Seeders, Pest config          │
│  Sprint 1: Auth, RBAC, Tenant,          Sprint 1: Audit system, Notifications,  │
│            Middleware stack                        Pennant, Monitoring            │
│  Sprint 2: Facility, Departments,       Sprint 2: Consent engine, Backup,       │
│            User CRUD, Settings                    Resilience, SMS (Termii)       │
│  Sprint 3: Patient, HospitalNumber,     Sprint 3: Billing engine, Invoicing,    │
│            Barcode cards, Scout search            Payments, Receipts             │
│  Sprint 4: Inventory, Stock, Products   Sprint 4: Queue system, Reporting,      │
│            Low stock alerts                       Insurance Partners             │
│  Sprint 5: Encounters, Vitals, SOAP,    Sprint 5: Prescriptions, Lab orders,    │
│            Clinical notes                         Radiology, Pharmacy dispense   │
│  Sprint 6: ICD-11 engine, AI engine,    Sprint 6: Voice-to-Text, Templates,     │
│            Diagnostic controller                  Favorites, Protocols           │
│  Sprint 7: All Phase 4-6 migrations,    Sprint 7: Phase 4 Inpatient (Wards,     │
│            Read replica config,                   Beds, Admissions, Nursing,     │
│            Data archival commands                  Discharge)                    │
│  Sprint 8: Phase 5 Insurance (Claims,   Sprint 8: Phase 6 HR (Staff, Attend,    │
│            Tariffs, HMO integration)              Leave, Shifts, Payroll)        │
│  Sprint 9: Federation engine (Network,  Sprint 9: Analytics dashboards, PDF     │
│            Aggregation, Referrals)                exports (DomPDF), CSV          │
│  Sprint 10: Paystack/Flutterwave,       Sprint 10: Mobile API endpoints         │
│             Read replica testing                   (Sanctum), API versioning     │
│  Sprint 11: Integration testing,        Sprint 11: Playwright E2E setup,        │
│             Performance tuning                     E2E test suites               │
│  Sprint 12: Deployment, staging,        Sprint 12: Seeding, UAT support,        │
│             Supervisor, Nginx                      Bug fixes                     │
│                                                                                 │
│  FRONTEND A — FE-A (Lead)               FRONTEND B — FE-B (Support)             │
│  ─────────────────────────              ──────────────────────────               │
│  Sprint 0: Component library, shadcn,   Sprint 0: Layouts (Dashboard, Auth),    │
│            ThemeProvider, DataTable                Navigation, Dark mode, FOUC   │
│  Sprint 1: Auth pages (Login, Register, Sprint 1: Role-based nav, Dashboard     │
│            2FA, Password reset)                   skeleton, Breadcrumbs          │
│  Sprint 2: Facility mgmt, Department    Sprint 2: User mgmt, Feature toggles,  │
│            pages, Settings forms                  Settings UI                    │
│  Sprint 3: Patient registration, list,  Sprint 3: Billing pages, Invoice views, │
│            search, profile, card print            Payment forms, Receipt print   │
│  Sprint 4: Product catalog, Stock       Sprint 4: Queue display board, Queue    │
│            pages, Inventory mgmt                  management, Reporting charts   │
│  Sprint 5: Encounter workflow (single   Sprint 5: Prescription form, Lab order  │
│            page), Vitals, SOAP editor,            form, Pharmacy dispense page,  │
│            Voice input component                  Radiology pages               │
│  Sprint 6: ICD-11 ECT widget,          Sprint 6: AI Diagnostic panel,          │
│            DiagnosisSelector,                     Template mgmt pages,           │
│            Lab result entry page                  Favorites/Protocols UI         │
│  Sprint 7: Inpatient: Ward mgmt, Bed   Sprint 7: Nursing notes pages, Ward     │
│            board, Admission forms,                round view, Discharge          │
│            Bed occupancy dashboard                summary page                   │
│  Sprint 8: Insurance: Claims list,      Sprint 8: HR: Staff profiles, Attend-   │
│            Claim detail, Tariff mgmt,             ance tracker, Leave requests,  │
│            HMO dashboard                          Shift calendar, Payroll view   │
│  Sprint 9: Federation: Network list,    Sprint 9: Analytics dashboards (all     │
│            Network dashboard, Referral            departments), Chart.js views,  │
│            tracking, Surveillance                 PDF preview, Export buttons    │
│  Sprint 10: Payment gateway UI          Sprint 10: Mobile-responsive audit,     │
│             (Paystack inline),                     Touch-optimized critical       │
│             Online payment modal                   pages                         │
│  Sprint 11: Accessibility audit,        Sprint 11: Visual polish, Loading       │
│             WCAG AA fixes                          states, Error boundaries      │
│  Sprint 12: UAT walkthrough support,    Sprint 12: UAT walkthrough support,     │
│             Bug fixes                              Bug fixes                     │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Parallel Execution Strategy

Each sprint runs 4 developers in parallel. Leads own design; support engineers execute volume. Dependencies are managed by:
1. **BE-A designs architecture; BE-B scaffolds migrations, seeders, and CRUD** (Sprint 0: BE-B creates Phase 1-3 tables; Sprint 7: BE-B adds Phase 4-8 tables under BE-A direction)
2. **FE-A defines component architecture; FE-B builds secondary pages and forms**
3. **TypeScript interfaces agreed before Sprint 3** (FE-A defines shape → BE-A matches)
4. **API contracts documented in shared `resources/js/Types/`**
5. **Stubs**: Backend provides hardcoded JSON responses until real logic is ready; Frontend builds against stubs
6. **PR flow**: BE-B → reviewed by BE-A; FE-B → reviewed by FE-A; leads review each other

---

## 4. Sprint Calendar

> **Sprint Duration:** 1 week (Monday–Friday)  
> **Start:** Monday, February 17, 2026  
> **End:** Friday, May 16, 2026

| Sprint | Dates | Phases | Theme |
|---|---|---|---|
| **0** | Feb 17–21 | 1 | **Project Bootstrap & Full Skeleton** |
| **1** | Feb 24–28 | 1 | **Auth, RBAC & Tenant Isolation** |
| **2** | Mar 2–6 | 1 | **Facility, Departments, SMS, Backup** |
| **3** | Mar 9–13 | 2 | **Patient Management & Billing Engine** |
| **4** | Mar 16–20 | 2 | **Inventory, Queue & Reporting** |
| **5** | Mar 23–27 | 2→3 | **Encounters, Vitals, Prescriptions & Labs** |
| **6** | Mar 30–Apr 3 | 3 | **ICD-11, AI Diagnostics, Voice, Templates** |
| **7** | Apr 7–11 | 3→4 | **Inpatient Module (Wards, Beds, Nursing)** |
| **8** | Apr 14–18 | 5→6 | **Insurance Claims & HR/Payroll** |
| **9** | Apr 21–25 | 7 | **Federation Engine & Analytics Dashboards** |
| **10** | Apr 28–May 2 | 8 | **Payments, Mobile API, Read Replicas** |
| **11** | May 5–9 | 8 | **Playwright E2E, Integration & Polish** |
| **12** | May 12–16 | All | **Stabilization, UAT & Pilot Go-Live** |

---

## 5. Sprint Breakdown

---

### Sprint 0 — Project Bootstrap & Full Skeleton (Feb 17–21)

**Goal:** Running project with module structure, all Phase 1-3 migrations, working dark mode, base components.

| Task | Owner | Priority | Est. |
|---|---|---|---|
| Create Laravel 12 project (React starter kit, Inertia, TypeScript, Pest) | BE-A | P0 | 2h |
| Enforce domain-driven module structure (`app/Modules/*`, `app/Shared/*`) | BE-A | P0 | 3h |
| Configure `.env` with all IHMS variables (full Appendix B from PRD) | BE-A | P0 | 1h |
| Configure Laravel Octane with FrankenPHP | BE-A | P0 | 2h |
| Build `HasUuid`, `BelongsToFacility`, `Auditable` traits | BE-A | P0 | 4h |
| Build `FacilityScope` global scope | BE-A | P0 | 2h |
| Build `TenantContext` singleton service | BE-A | P0 | 2h |
| Install all backend packages (see §9) | BE-A | P0 | 1h |
| Create **all Phase 1–3 database migrations** (35+ tables, correct FK order) | BE-B | P0 | 12h |
| Create `SuperAdminSeeder` | BE-B | P0 | 1h |
| Install & configure MariaDB, Redis, Meilisearch (local dev) | BE-B | P0 | 3h |
| Configure Pest with architecture tests skeleton | BE-B | P0 | 2h |
| Configure Vitest for frontend | BE-B | P1 | 1h |
| Configure TailwindCSS 4.1 with `@custom-variant dark` | FE-A | P0 | 2h |
| Build `ThemeProvider` + `ModeToggle` + FOUC prevention | FE-A | P0 | 3h |
| Set up shadcn/ui CSS variable theming (oklch light + dark) | FE-A | P0 | 2h |
| Install shadcn/ui components (Button, Card, Input, Select, Badge, Dialog, Sheet, Table, Tabs, Toast, DropdownMenu, Tooltip, Popover) | FE-A | P0 | 3h |
| Build reusable `DataTable` component (on `@tanstack/react-table`) with search-by-default, sorting, filtering, pagination, `dense` prop | FE-A | P0 | 6h |
| Build `DashboardLayout` with collapsible sidebar | FE-B | P0 | 5h |
| Build `AuthLayout` for login/register | FE-B | P0 | 2h |
| Build sidebar navigation structure (all 8 phases, role-gated) | FE-B | P0 | 4h |
| Create shared TypeScript types in `resources/js/Types/` | FE-B | P1 | 4h |
| Install npm packages (see §9) + `@whoicd/icd11ect`, Chart.js, Tabler Icons | FE-B | P0 | 1h |
| Initialize Git repo with branch strategy, `.gitignore`, CI pipeline | All | P0 | 2h |
| Build `formatNaira()`, `formatDate()`, `formatPhone()` utility functions | FE-A | P1 | 1h |

**Exit Criteria:**
- [ ] `php artisan octane:start` + `npm run dev` → app loads with dark/light toggle
- [ ] `php artisan migrate` → all Phase 1-3 tables created (35+ tables)
- [ ] `php artisan db:seed --class=SuperAdminSeeder` → super admin exists
- [ ] Module directory structure matches PRD exactly
- [ ] `DataTable` component renders with mock data
- [ ] All 4 devs have identical environments, CI pipeline green

---

### Sprint 1 — Auth, RBAC & Tenant Isolation (Feb 24–28)

**Goal:** Users log in, roles are enforced, cross-facility access is blocked.

| Task | Owner | Priority |
|---|---|---|
| Implement Fortify auth (login, register, logout, password reset) | BE-A | P0 |
| Implement 2FA (TOTP via Fortify) | BE-A | P1 |
| Build `Role` enum (super_admin, facility_admin, doctor, nurse, pharmacist, lab_tech, radiologist, receptionist, accountant, network_admin, network_analyst) | BE-A | P0 |
| Build `HasRoles` trait — `hasRole()`, `hasAnyRole()`, `assignRole()`, `removeRole()` via `role_user` pivot | BE-A | P0 |
| Build `SetTenantContext` middleware | BE-A | P0 |
| Build `EnsureFacilityAccess` middleware | BE-A | P0 |
| Build `RequireRole` middleware | BE-A | P1 |
| Implement `AuditObserver` + `AuditService` (polymorphic `audit_logs`) | BE-B | P0 |
| Configure `NotificationDispatcher` (LAN immediate, WAN queued) | BE-B | P0 |
| Configure Laravel Pennant feature flag definitions | BE-B | P0 |
| Configure Laravel Pulse dashboards | BE-B | P1 |
| Configure Sentry error tracking | BE-B | P1 |
| Write architecture tests (BelongsToFacility, no raw LIKE, HasUuid) | BE-B | P0 |
| Build Login, Register, Password Reset, 2FA pages | FE-A | P0 |
| Build `usePermissions()` hook for frontend role checks | FE-A | P0 |
| Build role-based sidebar (show/hide by role) | FE-B | P0 |
| Build Dashboard home page (skeleton with KPI cards) | FE-B | P0 |
| Build notification bell / inbox component | FE-B | P1 |
| Build Breadcrumb component | FE-B | P1 |

**Exit Criteria:**
- [ ] Super admin logs in → sees full navigation
- [ ] Facility admin sees only their facility
- [ ] Cross-facility API call returns 403
- [ ] Audit log records all model changes
- [ ] Architecture tests pass in CI

---

### Sprint 2 — Facility, Departments, SMS, Backup & Resilience (Mar 2–6)

**Goal:** Facilities created, departments managed, SMS/backup working, consent engine live.

| Task | Owner | Priority |
|---|---|---|
| Build Facility model, controller, policy, CRUD | BE-A | P0 |
| Implement `settings` JSON column (hospital_number, barcode_format, billing mode) | BE-A | P0 |
| Build Department model, CRUD (per facility) | BE-A | P0 |
| Build User CRUD (create users, assign roles per facility) | BE-A | P0 |
| Build Consent model + ConsentService + digital signature | BE-B | P1 |
| Configure Spatie Laravel Backup (local + S3 offsite) | BE-B | P0 |
| Implement Termii SMS driver (full integration: send SMS, delivery reports) | BE-B | P0 |
| Implement health check endpoint (`/up` + custom checks) | BE-B | P1 |
| Build `data:archive` Artisan command skeleton | BE-B | P2 |
| Write Pest tests for facility CRUD, tenant isolation, SMS sending | BE-B | P0 |
| Build Facility management pages (list, create, edit, settings) | FE-A | P0 |
| Build Department management pages | FE-A | P1 |
| Build Settings page (hospital number template, billing mode, barcode config) | FE-A | P0 |
| Build User management pages (list, create, assign roles) | FE-B | P0 |
| Build Feature toggle switches page | FE-B | P1 |
| Build digital signature capture component (canvas) | FE-A | P1 |

**Exit Criteria:**
- [ ] Super admin creates facility → configures hospital number template
- [ ] Departments assigned to facility
- [ ] Users assigned roles per facility
- [ ] Test SMS sent via Termii
- [ ] Backup runs (local + offsite)
- [ ] Health check returns OK

---

### Sprint 3 — Patient Management & Billing Engine (Mar 9–13)

**Goal:** Patients registered with barcodes. Full billing cycle: invoice → payment → receipt.

| Task | Owner | Priority |
|---|---|---|
| Build Patient model, migration (already exists), policy | BE-A | P0 |
| Implement `GenerateHospitalNumber` action (per-facility template, continue-from-old) | BE-A | P0 |
| Implement `PatientCardService` (Code128 via picqer) | BE-A | P0 |
| Build Patient CRUD controller (register, update, search) | BE-A | P0 |
| Configure Patient model with Scout/Meilisearch | BE-A | P0 |
| Build PatientAllergy, PatientChronicCondition, PatientMedication models | BE-A | P1 |
| Build Invoice, InvoiceItem, Payment, FeeSchedule, BillingSetting models | BE-B | P0 |
| Implement `CreateInvoiceAction` | BE-B | P0 |
| Implement `CreateServiceInvoiceAction` (auto-invoice on doctor orders) | BE-B | P0 |
| Implement `ProcessPaymentAction` (cash, POS, transfer) | BE-B | P0 |
| Implement `PaymentGateService` (prepay/postpay/hybrid enforcement) | BE-B | P0 |
| Build `ReceiptService` + thermal receipt Blade template (80mm) | BE-B | P1 |
| Implement registration fee auto-invoice on patient creation | BE-B | P0 |
| Implement consultation fee auto-invoice on check-in | BE-B | P1 |
| Build Patient registration form | FE-A | P0 |
| Build Patient list with search (name, phone, hospital number, barcode) | FE-A | P0 |
| Build Patient profile view (demographics, allergies, history) | FE-A | P0 |
| Build Patient card print preview (Code128 barcode) | FE-A | P0 |
| Build Invoice list/detail pages | FE-B | P0 |
| Build Payment form (cash, POS, bank transfer) | FE-B | P0 |
| Build thermal receipt preview and print trigger | FE-B | P1 |
| Build Fee schedule management (admin) | FE-B | P1 |
| Build Billing settings page (prepay/postpay toggle per facility/dept) | FE-B | P1 |
| Write Pest tests for patient registration, billing, receipt | BE-A | P0 |

**Exit Criteria:**
- [ ] Patient registered → hospital number generated → barcode card printed
- [ ] Invoice created → payment recorded → receipt printed (80mm thermal)
- [ ] Prepay mode blocks service until paid
- [ ] Postpay mode adds to patient balance
- [ ] Patient search via Meilisearch < 200ms

---

### Sprint 4 — Inventory, Queue & Reporting (Mar 16–20)

**Goal:** Product catalog, stock management, digital queue, and basic reporting dashboards.

| Task | Owner | Priority |
|---|---|---|
| Build Product model (drugs, services, consumables, lab tests), Scout indexing | BE-A | P0 |
| Build Inventory model (stock per facility per product) | BE-A | P0 |
| Build StockMovement model (in/out/adjustment) | BE-A | P0 |
| Implement stock deduction (transactional, no overselling) | BE-A | P0 |
| Implement `LowStockAlert` notification | BE-A | P1 |
| Build QueueEntry model and queue management controller | BE-B | P0 |
| Configure Laravel Reverb for real-time queue updates | BE-B | P0 |
| Build revenue reports (daily/weekly/monthly by department) | BE-B | P0 |
| Build patient volume reports | BE-B | P1 |
| Build inventory summary reports | BE-B | P1 |
| Build InsurancePartner model and basic CRUD (partner registry) | BE-B | P1 |
| Build Product catalog pages (list, create, edit) | FE-A | P0 |
| Build Stock management pages (levels, adjustments, movement history) | FE-A | P0 |
| Build Queue display board (real-time via Echo/Reverb) | FE-B | P0 |
| Build Queue management panel (nurse/receptionist) | FE-B | P0 |
| Build Reporting dashboard pages with Chart.js (revenue, patients, inventory) | FE-B | P0 |
| Build CSV export for all reports | FE-B | P1 |
| Write Pest tests for stock, queue, reports | BE-A | P0 |

**Exit Criteria:**
- [ ] Products created, stock tracked, low stock alerts fire
- [ ] Queue board updates in real-time via WebSocket
- [ ] Revenue dashboard shows daily/weekly/monthly with charts
- [ ] CSV export works for all reports
- [ ] Insurance partners registered (data only)

---

### Sprint 5 — Encounters, Vitals, Prescriptions & Labs (Mar 23–27)

**Goal:** Full clinical workflow from encounter creation through prescribing, lab ordering, and pharmacy dispensing.

| Task | Owner | Priority |
|---|---|---|
| Build Encounter model, controller (create, status transitions) | BE-A | P0 |
| Build VitalSign model, recording controller (smart defaults) | BE-A | P0 |
| Build ClinicalNote model (SOAP structure) | BE-A | P0 |
| Implement encounter-to-queue integration (called → encounter starts) | BE-A | P0 |
| Build Prescription, PrescriptionItem models | BE-B | P0 |
| Build LabOrder, LabOrderItem, LabResult models | BE-B | P0 |
| Build RadiologyOrder model and controller | BE-B | P1 |
| Build DispensingRecord model (pharmacy dispense + stock deduct) | BE-B | P0 |
| Implement `CreateServiceInvoiceAction` trigger on Rx/lab/radiology orders | BE-B | P0 |
| Implement `LabResultReady` notification to doctor | BE-B | P1 |
| Build basic drug interaction check | BE-B | P1 |
| Build single-page Encounter Workflow (vitals → SOAP → diagnosis → orders) | FE-A | P0 |
| Build VitalsForm (smart defaults, tab-through) | FE-A | P0 |
| Build SOAPNoteEditor | FE-A | P0 |
| Build patient context sidebar (demographics, allergies, past visits) | FE-A | P1 |
| Build Prescription form (drug search, dosage defaults) | FE-B | P0 |
| Build Lab order form (test search, panels) | FE-B | P0 |
| Build Lab result entry page (lab tech view) | FE-B | P0 |
| Build Pharmacy dispensing page (verify → dispense → stock deduct) | FE-B | P0 |
| Build Radiology order/report pages | FE-B | P1 |
| Write Pest tests for encounter → prescribe → lab → dispense chain | BE-A | P0 |

**Exit Criteria:**
- [ ] Doctor creates encounter → records vitals → writes SOAP → prescribes
- [ ] Rx auto-invoiced → patient pays → pharmacist dispenses → stock deducted
- [ ] Lab ordered → auto-invoiced → result entered → doctor notified
- [ ] Drug interaction warning displayed
- [ ] Full chain works end-to-end

---

### Sprint 6 — ICD-11, AI Diagnostics, Voice & Templates (Mar 30–Apr 3)

**Goal:** ICD-11 coding, AI diagnosis, voice-to-text, and clinical efficiency features operational.

| Task | Owner | Priority |
|---|---|---|
| Deploy WHO ICD-API Docker container | BE-A | P0 |
| Build `ICD11Service` (search, entity lookup, validate) | BE-A | P0 |
| Build `ICD11Controller` + ICD11Code cache model | BE-A | P0 |
| Build `icd11:sync` Artisan command + Meilisearch indexing | BE-A | P0 |
| Build `LLMService` (OpenAI API integration) | BE-A | P0 |
| Build `DiagnosticEngine` + `PromptBuilder` + `DiagnosticController` | BE-A | P0 |
| Build AIDiagnosticLog model | BE-A | P0 |
| Build `WhisperService` (OpenAI Whisper API) | BE-B | P0 |
| Build `TranscriptionController` (audio → text) | BE-B | P0 |
| Build VoiceTranscription model | BE-B | P0 |
| Build ClinicalTemplate model + CRUD | BE-B | P0 |
| Build TreatmentProtocol + LabPanel models | BE-B | P0 |
| Build UserFavorite + UserRecentItem + DrugDefault models | BE-B | P0 |
| Integrate ICD-11 ECT widget (`@whoicd/icd11ect`) into encounter page | FE-A | P0 |
| Build `DiagnosisSelector` (primary/secondary diagnoses) | FE-A | P0 |
| Build Lab result entry page (lab tech) | FE-A | P1 |
| Build `AIDiagnosticPanel` (run AI, accept/reject, audit trail) | FE-B | P0 |
| Build `VoiceInput` component (Web Speech API + microphone button) | FE-B | P0 |
| Wire voice input into SOAPNoteEditor | FE-B | P0 |
| Build Template management pages | FE-B | P0 |
| Build Favorites panel in prescription/lab forms | FE-B | P0 |
| Build Protocol selector (condition → auto-fill prescriptions) | FE-B | P1 |
| Write Pest tests for ICD-11, AI diagnosis, voice, templates | BE-A | P0 |

**Exit Criteria:**
- [ ] ICD-11 search works from on-premise Docker API
- [ ] ECT widget renders inline for diagnosis selection
- [ ] AI diagnosis returns differential diagnoses with confidence
- [ ] Doctor accept/reject → logged with audit trail
- [ ] Voice-to-text transcribes into SOAP fields
- [ ] Clinical templates and favorites reduce click count
- [ ] All feature-flagged via Pennant

---

### Sprint 7 — Inpatient Module & Phase 4-8 Migrations (Apr 7–11)

**Goal:** Ward/bed management, admissions, nursing notes, discharge workflow. All remaining database tables created.

| Task | Owner | Priority |
|---|---|---|
| Create **all Phase 4–8 database migrations** (wards, beds, admissions, nursing_notes, insurance_claims, insurance_tariffs, staff_profiles, attendance_records, leave_requests, shift_schedules, payroll_records, networks, network_user, network_referrals, network_data_sharing_consents, archive tables) | BE-A | P0 |
| Configure read replica database connection (`mysql::read` fallback) | BE-A | P1 |
| Build `data:archive` command (encounters, invoices, audit_logs) | BE-A | P1 |
| Build Ward model + CRUD controller | BE-B | P0 |
| Build Bed model + status management (available/occupied/reserved/maintenance) | BE-B | P0 |
| Build Admission model + admit/discharge workflow | BE-B | P0 |
| Build NursingNote model + controller (voice-enabled) | BE-B | P0 |
| Build discharge summary generation | BE-B | P1 |
| Build bed occupancy dashboard endpoint | BE-B | P0 |
| Build Ward management pages (list, create, floor plan view) | FE-A | P0 |
| Build Bed board (visual grid: available=green, occupied=red, reserved=yellow) | FE-A | P0 |
| Build Admission form (assign bed, admitting diagnosis) | FE-A | P0 |
| Build Bed occupancy dashboard (real-time stats) | FE-A | P0 |
| Build Nursing notes pages (list, create with voice input) | FE-B | P0 |
| Build Ward round view (batch vitals entry for ward patients) | FE-B | P0 |
| Build Discharge summary page | FE-B | P0 |
| Write Pest tests for admission, bed management, nursing | BE-A | P0 |

**Exit Criteria:**
- [ ] All ~75 database tables exist (Phase 1-8 + Federation + UX + Archive)
- [ ] Wards created with beds
- [ ] Patient admitted → bed marked occupied → nursing notes documented
- [ ] Patient discharged → bed freed → discharge summary generated
- [ ] Bed occupancy dashboard shows real-time stats
- [ ] Read replica config in place (falls back to primary)

---

### Sprint 8 — Insurance Claims & HR/Payroll (Apr 14–18)

**Goal:** Insurance claim lifecycle and full HR operations suite.

| Task | Owner | Priority |
|---|---|---|
| Build InsuranceClaim model + lifecycle (draft → submitted → approved → settled) | BE-A | P0 |
| Build InsuranceTariff model (HMO-specific pricing per product) | BE-A | P0 |
| Build claim submission controller (auto-generate from invoice) | BE-A | P0 |
| Implement insurance bypass for payment gates (exempt insured patients) | BE-A | P0 |
| Build claim settlement tracking | BE-A | P1 |
| Build HMO claims aging report | BE-A | P1 |
| Build StaffProfile model + CRUD | BE-B | P0 |
| Build AttendanceRecord model + clock-in/clock-out | BE-B | P0 |
| Build LeaveRequest model + approval workflow | BE-B | P0 |
| Build ShiftSchedule model + scheduling controller | BE-B | P0 |
| Build PayrollRecord model + payroll generation (basic → allowances → deductions → PAYE → net) | BE-B | P0 |
| Build Insurance claims list, detail, submission pages | FE-A | P0 |
| Build Tariff management pages | FE-A | P1 |
| Build HMO dashboard (claims aging, settlement summary) | FE-A | P0 |
| Build Staff profile pages (list, create, edit) | FE-B | P0 |
| Build Attendance tracker (clock in/out, daily view) | FE-B | P0 |
| Build Leave request pages (apply, approve/reject, calendar view) | FE-B | P0 |
| Build Shift schedule calendar | FE-B | P0 |
| Build Payroll view (monthly breakdown, approve, mark paid) | FE-B | P0 |
| Write Pest tests for claims lifecycle, payroll calculation | BE-A | P0 |

**Exit Criteria:**
- [ ] Insurance claim created from invoice → submitted → approved → settled
- [ ] Insured patients bypass payment gates
- [ ] Staff profiles created with employee numbers
- [ ] Clock-in/out records attendance
- [ ] Leave request → approval → attendance updated
- [ ] Payroll generated: basic + allowances − deductions − tax − pension = net

---

### Sprint 9 — Federation Engine & Analytics Dashboards (Apr 21–25)

**Goal:** Hospital federation with cross-facility dashboards, and comprehensive analytics with PDF/CSV export.

| Task | Owner | Priority |
|---|---|---|
| Build Network model + CRUD (create hospital networks) | BE-A | P0 |
| Build NetworkUser pivot (network_admin, network_analyst roles) | BE-A | P0 |
| Build NetworkReferral model (cross-facility patient referrals) | BE-A | P0 |
| Build `NetworkAggregationService` (revenue, patients, beds, diagnoses across facilities) | BE-A | P0 |
| Build `NetworkDashboardController` (stats, comparison, surveillance) | BE-A | P0 |
| Build NetworkScope for cross-facility queries | BE-A | P0 |
| Build network data sharing consent model | BE-A | P1 |
| Install `barryvdh/laravel-dompdf` | BE-B | P0 |
| Build PDF export service (all reports: revenue, patients, inventory, claims, payroll) | BE-B | P0 |
| Build comprehensive analytics dashboard endpoints (all departments, trends, KPIs) | BE-B | P0 |
| Build department-level analytics (revenue per dept, encounter volume, wait times) | BE-B | P0 |
| Build clinical analytics (top diagnoses, prescription patterns, lab turnaround) | BE-B | P1 |
| Build financial analytics (revenue trends, payment mode distribution, outstanding balances) | BE-B | P1 |
| Build Federation pages: Network list, Network detail, Dashboard | FE-A | P0 |
| Build Network dashboard (KPI cards, revenue comparison chart, bed occupancy, disease surveillance) | FE-A | P0 |
| Build Referral tracking pages | FE-A | P1 |
| Build comprehensive analytics dashboards (multi-tab: Revenue, Patients, Clinical, Inventory, HR) | FE-B | P0 |
| Build PDF preview and download buttons for all reports | FE-B | P0 |
| Build executive summary dashboard (all KPIs on one page) | FE-B | P0 |
| Write Pest tests for federation aggregation, PDF generation | BE-A | P0 |

**Exit Criteria:**
- [ ] Hospital network created → facilities attached → aggregated dashboard shows cross-facility stats
- [ ] Cross-facility referral created → tracked → accepted
- [ ] PDF reports download for revenue, patients, inventory, claims, payroll
- [ ] Analytics dashboards show trends with Chart.js
- [ ] Disease surveillance view operational
- [ ] All federation features feature-flagged via Pennant

---

### Sprint 10 — Payment Gateway, Mobile API & Read Replicas (Apr 28–May 2)

**Goal:** Online payments, versioned mobile API, and read replica verification.

| Task | Owner | Priority |
|---|---|---|
| Install `unicodeveloper/laravel-paystack` | BE-A | P0 |
| Build PaystackService (initialize, verify, webhook handler) | BE-A | P0 |
| Build Flutterwave fallback service | BE-A | P1 |
| Implement payment callback: verify → update invoice → generate receipt | BE-A | P0 |
| Build online payment settings per facility (enable/disable, keys) | BE-A | P0 |
| Test and verify read replica failover (primary ↔ replica) | BE-A | P1 |
| Build versioned API controllers (`Api/V1/`) for all core modules: Patient, Encounter, Invoice, Inventory, Queue | BE-B | P0 |
| Build Sanctum token authentication for mobile (issue, revoke) | BE-B | P0 |
| Build API documentation (collection export for Postman/Insomnia) | BE-B | P1 |
| Build API rate limiting per token | BE-B | P1 |
| Build mobile-optimized JSON responses (minimal payload, pagination) | BE-B | P0 |
| Build online payment modal (Paystack inline JS) | FE-A | P0 |
| Build payment method selector (cash / POS / transfer / online) | FE-A | P0 |
| Build online payment settings page (admin) | FE-A | P1 |
| Audit all critical pages for mobile responsiveness | FE-B | P0 |
| Optimize touch targets on clinical workflow pages | FE-B | P1 |
| Write Pest tests for Paystack webhook, API endpoints, auth | BE-A | P0 |

**Exit Criteria:**
- [ ] Patient pays online via Paystack → webhook verifies → invoice settled → receipt
- [ ] Mobile API: authenticate with token → CRUD patients, encounters, invoices
- [ ] API rate limiting enforced
- [ ] Read replica configured (falls back to primary automatically)
- [ ] Critical pages mobile-responsive

---

### Sprint 11 — Playwright E2E, Integration Testing & Polish (May 5–9)

**Goal:** Automated E2E tests, full integration verification, accessibility, visual polish.

| Task | Owner | Priority |
|---|---|---|
| Install Playwright + configure with Laravel test server | BE-A | P0 |
| **E2E Test: Patient Journey** — register → queue → encounter → vitals → SOAP (voice) → ICD-11 → AI → Rx → lab → billing → payment → dispense → receipt | BE-A | P0 |
| **E2E Test: Inpatient Journey** — admit → nursing notes → ward round → discharge | BE-A | P0 |
| **E2E Test: Insurance Journey** — register insured patient → encounter → claim → settlement | BE-B | P0 |
| **E2E Test: Billing Modes** — prepay blocks, postpay allows, hybrid per-dept | BE-B | P0 |
| **E2E Test: Federation** — create network → attach facilities → view aggregated dashboard | BE-B | P0 |
| **E2E Test: Online Payment** — Paystack inline → callback → receipt | BE-B | P1 |
| **E2E Test: HR Flow** — create staff → attendance → leave → payroll | BE-B | P1 |
| Full integration test: verify all cross-module flows work | All | P0 |
| Fix all integration bugs discovered | All | P0 |
| Keyboard shortcuts (Ctrl+P = Prescribe, Ctrl+L = Lab, Ctrl+S = Save) | FE-B | P2 |
| Accessibility audit — WCAG AA compliance for all pages | FE-A | P0 |
| Fix accessibility issues (labels, focus management, contrast) | FE-A | P0 |
| Visual polish: loading skeletons, error boundaries, empty states | FE-B | P0 |
| Toast notifications for all success/error/warning states | FE-B | P1 |
| Performance audit: identify and fix slow queries (< 800ms P95) | BE-A | P0 |

**Exit Criteria:**
- [ ] All 7+ Playwright E2E test suites pass
- [ ] Full patient journey works end-to-end (zero errors)
- [ ] WCAG AA compliance verified
- [ ] P95 response time < 800ms
- [ ] All loading states and error boundaries in place
- [ ] Zero P0 bugs remaining

---

### Sprint 12 — Stabilization, UAT & Pilot Go-Live (May 12–16)

**Goal:** Production deployment to pilot facility. Stakeholder sign-off.

| Task | Owner | Priority |
|---|---|---|
| Fix all remaining P0/P1 bugs | All | P0 |
| Security audit: OWASP Top 10, SQL injection, XSS, CSRF, auth bypass | BE-B | P0 |
| Run full Pest suite — enforce ≥ 80% backend coverage | BE-A + BE-B | P0 |
| Run full Vitest suite — enforce ≥ 70% frontend coverage | FE-A + FE-B | P0 |
| Run Playwright E2E suite — all critical paths green | All | P0 |
| Build production deployment script (`deploy.sh`) | BE-A | P0 |
| Configure Supervisor (Octane, Horizon, Reverb, Pulse) | BE-A | P0 |
| Configure Nginx with self-signed SSL | BE-A | P0 |
| Deploy Meilisearch as systemd service | BE-A | P0 |
| Deploy ICD-API Docker on production server | BE-B | P0 |
| Deploy to staging server → smoke test | BE-A | P0 |
| Run `SuperAdminSeeder` + create demo facility with sample data | BE-B | P0 |
| Conduct UAT with stakeholders (walk full patient journey) | All | P0 |
| Conduct UAT: inpatient admission → discharge | All | P0 |
| Conduct UAT: insurance claim lifecycle | All | P0 |
| Conduct UAT: HR/payroll flow | All | P0 |
| Conduct UAT: federation dashboard | All | P0 |
| Conduct UAT: online payment | All | P0 |
| Document known issues and workarounds | All | P1 |
| Prepare pilot facility: create facility, departments, fee schedules, staff, products | All | P0 |
| **Go-live pilot facility** | All | P0 |

**Exit Criteria:**
- [ ] Zero P0 bugs
- [ ] Performance: P95 < 800ms
- [ ] Security audit passed (no critical/high vulns)
- [ ] Backend coverage ≥ 80%, Frontend ≥ 70%
- [ ] Playwright E2E all green
- [ ] Staging stable for 48+ hours
- [ ] UAT signed off by stakeholders (all 8 phases verified)
- [ ] Pilot facility LIVE

---

## 6. Definition of Done

Every task is "done" only when ALL of the following are true:

| # | Criterion |
|---|---|
| 1 | Code follows IHMS Developer Guidelines (naming, structure, patterns) |
| 2 | Every model with `facility_id` uses `BelongsToFacility` trait |
| 3 | All URL-exposed models use `HasUuid` + `getRouteKeyName()` returns `'uuid'` |
| 4 | All clinical/financial models use `Auditable` trait |
| 5 | Multi-table writes wrapped in `DB::transaction()` |
| 6 | Pest tests exist for happy path + at least 1 error path |
| 7 | TypeScript strict mode — zero `any` types |
| 8 | All components use theme-aware CSS variables (no hard-coded colors) |
| 9 | All data tables use the shared `DataTable` component |
| 10 | PR reviewed and approved (support → lead review required; leads cross-review) |
| 11 | CI pipeline green (lint, test, build) |
| 12 | Dark mode renders correctly |
| 13 | AI-generated code has been read and approved by the responsible developer |

---

## 7. Development Workflow

### Git Branch Strategy

```
main                 ← Production releases only (tagged v1.0, v1.1, ...)
  └── develop        ← Integration branch (all PRs merge here)
       ├── feat/BE-A/sprint-N-description
       ├── feat/BE-B/sprint-N-description
       ├── feat/FE-A/sprint-N-description
       └── feat/FE-B/sprint-N-description
```

### Branch Naming

```
feat/{dev-id}/{sprint-N}-{short-description}
fix/{dev-id}/{sprint-N}-{short-description}
refactor/{dev-id}/{sprint-N}-{short-description}
```

### Commit Convention (Conventional Commits)

```
feat(patient): add hospital number generation
fix(billing): correct tax calculation for exempt items
refactor(auth): extract role checking to HasRoles trait
test(clinical): add SOAP note CRUD tests
chore(deps): bump laravel/framework to 12.x
```

### PR Rules

1. Every PR targets `develop`
2. PR description: what changed, why, how to test, API contract (if new endpoint)
3. **Support PRs (BE-B, FE-B):** Must be approved by their lead (BE-A or FE-A respectively)
4. **Lead PRs (BE-A, FE-A):** Must be approved by the other lead (cross-review)
5. At least 1 approval + CI green before merge
6. No `console.log` or `dd()` in production code
7. Squash merge to keep history clean

### AI Agent Rules

1. AI generates code → developer reviews, understands, and approves
2. AI-generated tests must be run and pass before committing
3. AI must not bypass architectural rules (traits, transactions, scopes)
4. Every AI-generated model must include the correct traits checklist
5. AI-generated frontend must use shadcn/ui components and CSS variables only
6. Developer is responsible for AI output — "the AI did it" is not an excuse

### Daily Workflow

```
09:00  Stand-up (15 min)
09:15  Code — morning focus (3.5 hours, AI-assisted)
12:45  Lunch
13:45  PR reviews (30 min)
14:15  Code — afternoon focus (3 hours, AI-assisted)
17:15  Push, update tasks
17:30  End of day
```

---

## 8. Environment Setup

### Prerequisites (Every Developer Machine)

| Software | Version | Purpose |
|---|---|---|
| PHP | 8.4+ | Laravel runtime |
| Composer | 2.x | PHP dependencies |
| Node.js | 20 LTS | Frontend build |
| npm | 10+ | Node packages |
| MariaDB | 10.4+ | Database |
| Redis | 7+ | Cache, sessions, queues |
| Meilisearch | 1.35+ | Full-text search |
| Docker | 24+ | ICD-API |
| Git | 2.x | Version control |
| Playwright | latest | E2E tests (Sprint 11) |

### Local Setup Script

```bash
# 1. Clone and install
git clone <repo-url> ihms && cd ihms
composer install
npm install

# 2. Environment
cp .env.example .env
php artisan key:generate
# Configure DB, Redis, Meilisearch, Super Admin credentials in .env

# 3. Database
mysql -u root -e "CREATE DATABASE ihms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate
php artisan db:seed --class=SuperAdminSeeder

# 4. Services (separate terminals)
meilisearch --http-addr 127.0.0.1:7700
docker run -d -p 7780:80 -e acceptLicense=true -e include=2024-01_en --name icd-api whoicd/icd-api

# 5. Application
php artisan octane:start --server=frankenphp --host=127.0.0.1 --port=8000
npm run dev
php artisan horizon

# 6. First-time ICD-11 sync
php artisan icd11:sync
```

---

## 9. Dependency Installation Order

### Composer (Backend)

```bash
# Phase 1: Foundation
composer require laravel/pulse laravel/scout meilisearch/meilisearch-php \
  sentry/sentry-laravel spatie/laravel-backup \
  laravel/pennant laravel/sanctum laravel/horizon laravel/reverb

# Phase 2: Patient & Billing
composer require picqer/php-barcode-generator

# Phase 3: Clinical
composer require openai-php/laravel

# Phase 7: Reports
composer require barryvdh/laravel-dompdf

# Phase 8: Payments
composer require unicodeveloper/laravel-paystack

# Dev
composer require --dev laravel/pint larastan/larastan laravel/boost
```

### NPM (Frontend)

```bash
# shadcn/ui components
npx shadcn@latest add button card input select badge dialog sheet table tabs \
  toast dropdown-menu tooltip popover separator avatar command calendar

# Clinical & Charts
npm install @whoicd/icd11ect chart.js react-chartjs-2 @tabler/icons-react sonner @tanstack/react-virtual @tanstack/react-table

# E2E Testing (Sprint 11)
npm install -D @playwright/test
npx playwright install
```

---

## 10. Database Migration Execution Order

### Sprint 0 — Phase 1-3 Migrations (~38 tables)

```
2026_02_17_000001  networks
2026_02_17_000002  facilities                    (FK: networks)
2026_02_17_000003  departments                   (FK: facilities)
2026_02_17_000004  users                         (FK: facilities, departments)
2026_02_17_000005  role_user                     (FK: users, facilities, departments)
2026_02_17_000006  password_reset_tokens
2026_02_17_000007  sessions                      (FK: users)
2026_02_17_000008  personal_access_tokens         (polymorphic)
2026_02_17_000009  audit_logs                     (FK: facilities, users)
2026_02_17_000010  consents                       (FK: facilities, users)
2026_02_17_000011  features                       (Pennant)
2026_02_17_000012  feature_facility
2026_02_17_000013  insurance_partners             (FK: facilities)
2026_02_17_000014  patients                       (FK: facilities, insurance_partners)
2026_02_17_000015  patient_allergies              (FK: patients)
2026_02_17_000016  patient_chronic_conditions     (FK: patients)
2026_02_17_000017  patient_medications            (FK: patients)
2026_02_17_000018  queue_entries                  (FK: patients, facilities)
2026_02_17_000019  product_categories             (FK: facilities)
2026_02_17_000020  products                       (FK: facilities, departments)
2026_02_17_000021  pharmacy_outlets               (FK: facilities)
2026_02_17_000022  inventory                      (FK: products, pharmacy_outlets)
2026_02_17_000023  stock_movements                (FK: products, pharmacy_outlets)
2026_02_17_000024  fee_schedules                  (FK: products, facilities)
2026_02_17_000025  billing_settings               (FK: facilities, departments)
2026_02_17_000026  invoices                       (FK: patients, facilities)
2026_02_17_000027  invoice_items                  (FK: invoices, products)
2026_02_17_000028  payments                       (FK: invoices, facilities)
2026_02_17_000029  encounters                     (FK: patients, facilities, departments)
2026_02_17_000030  vital_signs                    (FK: encounters)
2026_02_17_000031  clinical_notes                 (FK: encounters)
2026_02_17_000032  prescriptions                  (FK: encounters, patients)
2026_02_17_000033  prescription_items             (FK: prescriptions, products)
2026_02_17_000034  lab_orders                     (FK: encounters, patients)
2026_02_17_000035  lab_order_items                (FK: lab_orders, products)
2026_02_17_000036  lab_results                    (FK: lab_order_items)
2026_02_17_000037  radiology_orders               (FK: encounters, patients)
2026_02_17_000038  dispense_records               (FK: prescriptions, pharmacy_outlets)
2026_02_17_000039  voice_transcriptions           (FK: encounters)
2026_02_17_000040  ai_diagnostic_logs             (FK: encounters)
2026_02_17_000041  icd11_codes_cache              (no FK — global)
```

### Sprint 7 — Phase 4-8 Migrations (~27 tables)

```
2026_04_07_000001  wards                          (FK: facilities, departments)
2026_04_07_000002  beds                           (FK: wards)
2026_04_07_000003  admissions                     (FK: encounters, patients, beds, wards)
2026_04_07_000004  nursing_notes                  (FK: admissions, encounters)
2026_04_07_000005  insurance_claims               (FK: insurance_partners, invoices, patients)
2026_04_07_000006  insurance_tariffs              (FK: insurance_partners, products)
2026_04_07_000007  staff_profiles                 (FK: users)
2026_04_07_000008  attendance_records             (FK: users)
2026_04_07_000009  leave_requests                 (FK: users)
2026_04_07_000010  shift_schedules                (FK: users, departments, wards)
2026_04_07_000011  payroll_records                (FK: users)
2026_04_07_000012  network_user                   (FK: networks, users)
2026_04_07_000013  network_data_sharing_consents  (FK: networks, patients)
2026_04_07_000014  network_referrals              (FK: networks, patients, facilities)
2026_04_07_000015  user_favorites                 (FK: users)
2026_04_07_000016  drug_defaults                  (FK: products)
2026_04_07_000017  clinical_templates             (FK: facilities)
2026_04_07_000018  lab_panels                     (FK: facilities)
2026_04_07_000019  lab_panel_items                (FK: lab_panels, products)
2026_04_07_000020  treatment_protocols            (FK: facilities)
2026_04_07_000021  protocol_items                 (FK: treatment_protocols, products)
2026_04_07_000022  user_recent_items              (FK: users)
2026_04_07_000023  queue_configs                  (FK: facilities, departments)
2026_04_07_000024  encounters_archive             (mirror)
2026_04_07_000025  invoices_archive               (mirror)
2026_04_07_000026  audit_logs_archive             (mirror)
2026_04_07_000027  notifications                  (Laravel)
```

> **Note:** UX efficiency tables (favorites, templates, protocols) could be created in Sprint 0 if needed early. Placed in Sprint 7 to batch with Phase 4-8 tables.

---

## 11. Testing Strategy

### Test Pyramid

```
              ┌─────────────┐
              │ E2E (10%)   │  Playwright — 7+ critical journeys (Sprint 11)
              ├─────────────┤
          ┌───┤ Feature     │  Pest — Controller + DB tests (30%)
          │   │ (30%)       │
          │   ├─────────────┤
          │   │ Unit (60%)  │  Pest — Actions, Services, DTOs, Enums
          │   │             │  Vitest — Components, Hooks
          └───┴─────────────┘
```

### Playwright E2E Test Suites (Sprint 11)

| Suite | Description |
|---|---|
| `patient-journey.spec.ts` | Register → queue → encounter → vitals → SOAP → ICD-11 → AI → Rx → lab → billing → payment → dispense → receipt |
| `inpatient-journey.spec.ts` | Admit → nursing notes → ward round → vitals → discharge summary |
| `insurance-journey.spec.ts` | Register insured patient → encounter → claim draft → submit → approve → settle |
| `billing-modes.spec.ts` | Prepay blocks service, postpay allows, hybrid per-department |
| `federation.spec.ts` | Create network → attach facilities → aggregated dashboard → referral |
| `online-payment.spec.ts` | Paystack inline → callback → invoice settled → receipt |
| `hr-flow.spec.ts` | Create staff → attendance → leave request → payroll generation |

### Coverage Targets by Sprint

| Sprint Range | Backend (Pest) | Frontend (Vitest) | E2E (Playwright) |
|---|---|---|---|
| Sprints 0–2 | ≥ 60% | ≥ 50% | — |
| Sprints 3–6 | ≥ 70% | ≥ 60% | — |
| Sprints 7–10 | ≥ 75% | ≥ 65% | — |
| Sprint 11 | ≥ 80% | ≥ 70% | 7 suites green |
| Sprint 12 | ≥ 80% | ≥ 70% | All green |

### Test Commands

```bash
# Backend
php artisan test                          # All tests
php artisan test --filter=PatientTest     # Specific
php artisan test --coverage --min=80      # With coverage gate

# Frontend
npm run test                              # Vitest
npm run test -- --coverage                # With coverage

# E2E
npx playwright test                       # All suites
npx playwright test patient-journey       # Specific suite
npx playwright test --ui                  # Interactive mode
```

---

## 12. Risk Register

| # | Risk | Impact | Probability | Mitigation |
|---|---|---|---|---|
| R1 | **Scope too aggressive for 13 weeks** | Critical | Medium | AI agents provide 3-4× velocity; all 4 devs work in parallel; strict sprint scope freeze; PM monitors daily |
| R2 | AI agent produces incorrect code | High | Medium | Every AI output must be reviewed by developer; architecture tests catch trait/scope violations; CI enforces |
| R3 | ICD-API Docker fails to deploy | Medium | Low | Pre-download image; test offline; fallback to Meilisearch local cache |
| R4 | OpenAI API unavailable due to WAN outage | Medium | Medium | Feature-flag AI; graceful degradation — core EMR works offline; AI/voice degrade to Web Speech API; queue AI requests for retry when WAN returns |
| R5 | Voice-to-text accuracy insufficient | Low | Medium | Web Speech API is browser-native (free); Whisper is fallback; voice is optional |
| R6 | Thermal printer integration issues | Medium | Medium | Test in Sprint 3; CSS `@media print`; PDF fallback |
| R7 | Paystack/Flutterwave sandbox delays | Medium | Low | Use sandbox environment from Sprint 10; test with mock webhooks |
| R8 | Developer unavailability | High | Low | Leads document decisions; support engineers can continue CRUD/test work independently. Cross-train within pairs. |
| R9 | Pilot facility not ready for UAT | Medium | Medium | Identify pilot by Week 4; prepare data by Week 10 |
| R10 | Integration bugs cascade in Sprint 11 | High | Medium | Continuous integration from Sprint 5; don't wait until Sprint 11 to test cross-module |
| R11 | Read replica config complexity | Low | Low | Single DB works fine; replica is additive; `mysql::read` falls back automatically |
| R12 | DomPDF rendering issues for complex reports | Medium | Low | Keep PDF layouts simple; use Blade templates; test in Sprint 9 |
| R13 | Playwright flaky tests | Medium | Medium | Use deterministic data seeding; avoid time-dependent assertions; use waitFor selectors |

---

## 13. Quality Gates

### Gate 1: Foundation Complete (End of Sprint 2 — March 6)

- [ ] Auth + 2FA working
- [ ] Multi-tenancy isolation verified (cross-facility = 403)
- [ ] RBAC enforced at middleware level
- [ ] Facility CRUD + settings operational
- [ ] Department + user management working
- [ ] Audit log captures all changes
- [ ] Termii SMS sends successfully
- [ ] Backup runs (local + offsite)
- [ ] CI pipeline green
- [ ] Dark/light mode working

### Gate 2: Revenue Core Complete (End of Sprint 4 — March 20)

- [ ] Patient registration → hospital number → barcode card
- [ ] Patient search via Meilisearch < 200ms
- [ ] Invoice → payment → thermal receipt full cycle
- [ ] Prepay / postpay / hybrid billing modes work
- [ ] Product catalog with stock tracking
- [ ] Low stock alerts firing
- [ ] Digital queue with real-time updates
- [ ] Revenue/patient dashboards with charts
- [ ] CSV export for reports

### Gate 3: Clinical Complete (End of Sprint 6 — April 3)

- [ ] Full encounter: vitals → SOAP → ICD-11 → AI → Rx → lab → dispense
- [ ] Voice-to-text transcribes into SOAP fields
- [ ] ICD-11 ECT widget works inline
- [ ] AI panel: run diagnosis → accept/reject → audit logged
- [ ] Clinical templates reduce documentation time
- [ ] Drug interaction warnings display
- [ ] Lab results auto-notify doctor
- [ ] All clinical actions audited

### Gate 4: Full System Complete (End of Sprint 10 — May 2)

- [ ] Inpatient: admit → nursing → ward round → discharge
- [ ] Insurance: claim lifecycle (draft → settled)
- [ ] HR: staff → attendance → leave → payroll
- [ ] Federation: network → aggregated dashboard → referrals
- [ ] Analytics: comprehensive dashboards + PDF/CSV export
- [ ] Online payment via Paystack working
- [ ] Mobile API (Sanctum) operational
- [ ] Read replicas configured

### Gate 5: Production Ready (End of Sprint 12 — May 16)

- [ ] Zero P0 bugs
- [ ] Performance: P95 < 800ms
- [ ] Security: OWASP Top 10 audit passed
- [ ] Backend coverage ≥ 80%
- [ ] Frontend coverage ≥ 70%
- [ ] Playwright E2E: all 7 suites green
- [ ] Staging stable for 48+ hours
- [ ] UAT signed off (all 8 phases verified)
- [ ] Pilot facility **LIVE**

---

## 14. Deployment Milestones

| Milestone | Date | Environment | What |
|---|---|---|---|
| **M1: Dev Alpha** | Mar 6 (Sprint 2) | Local | Foundation complete: auth, tenants, facilities |
| **M2: Dev Beta** | Mar 20 (Sprint 4) | Local | Patient + billing + inventory + queue working |
| **M3: Clinical Preview** | Apr 3 (Sprint 6) | Local | Full EMR with voice, AI, ICD-11 |
| **M4: Feature Complete** | May 2 (Sprint 10) | Staging | All 8 phases deployed to staging server |
| **M5: E2E Verified** | May 9 (Sprint 11) | Staging | All Playwright E2E tests pass, UAT begins |
| **M6: Pilot Go-Live** | May 16 (Sprint 12) | Production | First facility live |

### Production Server Checklist (Prepare by Sprint 9)

- [ ] On-premise server: 8+ cores, 16+ GB RAM, 500 GB SSD
- [ ] Ubuntu 24.04 LTS installed
- [ ] MariaDB 10.4+, Redis 7+, Meilisearch installed
- [ ] Docker (ICD-API) installed
- [ ] Internet connectivity verified for OpenAI API (AI diagnostics + Whisper voice)
- [ ] Nginx + self-signed SSL
- [ ] Supervisor configured
- [ ] UPS with graceful shutdown
- [ ] Backup drive at `/mnt/backup`
- [ ] S3/Backblaze offsite credentials configured
- [ ] Thermal printer(s) connected
- [ ] LAN static IP for all workstations

---

## 15. Communication Cadence

| Event | Frequency | Duration | Who | Purpose |
|---|---|---|---|---|
| **Daily Stand-up** | Daily 09:00 | 15 min | All 4 devs | Blockers, progress |
| **Sprint Planning** | Monday 09:15 | 45 min | All 4 devs (leads drive agenda) | Scope, assign |
| **Sprint Review** | Friday 16:00 | 30 min | All devs + PM | Demo, metrics |
| **Sprint Retro** | Friday 16:30 | 15 min | All 4 devs | Improve |
| **Gate Review** | End of Gates 1-5 | 1 hour | All + stakeholders | Pass/fail |
| **BE Sync** | Wed 14:00 | 20 min | BE-A (lead) + BE-B | BE-A assigns, reviews API contracts |
| **FE Sync** | Wed 14:30 | 20 min | FE-A (lead) + FE-B | FE-A assigns, reviews components |

### Escalation

```
Blocker → Stand-up → PM resolves < 4 hours → Stakeholder escalation < 24 hours
```

---

## Quick Reference Card

```
┌──────────────────────────────────────────────────────────────────────────┐
│                 IHMS 3-MONTH FULL SYSTEM QUICK REFERENCE                 │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  TIMELINE:  13 sprints × 1 week = Feb 17 – May 16, 2026                │
│  TEAM:      BE-A (Lead) + BE-B (Support) + FE-A (Lead) + FE-B (Support) │
│  PHASES:    All 8 phases + Federation + Payments + SMS + E2E            │
│  TABLES:    ~75 database tables across 15 domain modules                │
│                                                                          │
│  STACK:     Laravel 12 + Inertia 2.x + React 19.2 + MariaDB + Redis     │
│  SERVER:    FrankenPHP (Octane) + Nginx + Supervisor                    │
│  SEARCH:    Meilisearch 1.35+ (on-premise)                              │
│  AI:        OpenAI GPT-4o API (requires internet)                     │
│  ICD-11:    WHO Docker API (on-premise)                                 │
│  BARCODE:   Code128 (picqer)                                            │
│  PAYMENTS:  Paystack / Flutterwave                                      │
│  SMS:       Termii (full integration)                                   │
│  PDF:       DomPDF (all reports)                                        │
│  E2E:       Playwright (7 test suites)                                  │
│  BACKUP:    Spatie → local + S3 offsite                                 │
│  DEPLOY:    On-premise LAN-first (Ubuntu 24.04)                         │
│                                                                          │
│  GATES:  G1(Mar 6) G2(Mar 20) G3(Apr 3) G4(May 2) G5(May 16)          │
│                                                                          │
│  RULES:  1. BelongsToFacility on all tenant models                      │
│          2. HasUuid on all URL-exposed models                           │
│          3. Auditable on clinical/financial models                       │
│          4. DB::transaction() on multi-table writes                     │
│          5. Scout search — never raw LIKE                               │
│          6. No hard-coded colors — CSS variables only                   │
│          7. AI is advisory only — doctor decides                        │
│          8. Every PR reviewed before merge                              │
│          9. AI generates, humans review and approve                     │
│                                                                          │
│  DOCS:   IHMS_PRD_Laravel.md          (what to build)                   │
│          IHMS_Developer_Guidelines.md  (how to build)                   │
│          IHMS_Database_Schema.md       (data structures)                │
│          IHMS_Implementation_Plan.md   (when to build)                  │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```
