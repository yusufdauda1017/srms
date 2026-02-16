# Nigerian IHMS — Complete Database Schema Reference

> **Comprehensive table definitions, properties, relationships, and migrations**
> **Derived from IHMS PRD v3.3 — Laravel 12 + Inertia.js 2.x (React 19.2)**
> **Generated: February 15, 2026**

---

## Table of Contents

1. [Schema Overview](#schema-overview)
2. [Conventions](#conventions)
3. [Phase 1 — Foundation Tables](#phase-1--foundation-tables)
4. [Phase 2 — Patient & Revenue Tables](#phase-2--patient--revenue-tables)
5. [Phase 3 — Clinical / EMR Tables](#phase-3--clinical--emr-tables)
6. [Phase 3 — Laboratory & Radiology Tables](#phase-3--laboratory--radiology-tables)
7. [Phase 3 — Pharmacy Tables](#phase-3--pharmacy-tables)
8. [Phase 3 — Voice & AI Tables](#phase-3--voice--ai-tables)
9. [Phase 3 — ICD-11 Tables](#phase-3--icd-11-tables)
10. [Phase 4 — Inpatient Tables](#phase-4--inpatient-tables)
11. [Phase 5 — Insurance Tables](#phase-5--insurance-tables)
12. [Phase 6 — HR Tables](#phase-6--hr-tables)
13. [Federation Tables](#federation-tables)
14. [UX Efficiency Tables](#ux-efficiency-tables)
15. [Archive Tables](#archive-tables)
16. [Entity Relationship Diagram](#entity-relationship-diagram)
17. [Migration Execution Order](#migration-execution-order)

---

## Schema Overview

| Category | Table Count | Status |
|----------|-------------|--------|
| Phase 1 — Foundation | 10 | Defined in PRD |
| Phase 2 — Patient & Revenue | 14 | Defined in PRD |
| Phase 3 — Clinical / EMR | 8 | **Partially missing — completed below** |
| Phase 3 — Lab & Radiology | 6 | **Missing — defined below** |
| Phase 3 — Pharmacy | 2 | **Missing — defined below** |
| Phase 3 — Voice & AI | 2 | Defined in PRD |
| Phase 3 — ICD-11 | 1 | Defined in PRD |
| Phase 4 — Inpatient | 5 | **Missing — defined below** |
| Phase 5 — Insurance | 3 | **Missing — defined below** |
| Phase 6 — HR | 5 | **Missing — defined below** |
| Federation | 4 | Defined in PRD |
| UX Efficiency | 8 | Defined in PRD |
| Archive | 3 | Schema mirrors source tables |
| Laravel System | 4 | Standard Laravel tables |
| **Total** | **~75** | |

---

## Conventions

All tables follow these rules unless explicitly exempted:

| Convention | Implementation |
|------------|----------------|
| **Tenant Isolation** | `facility_id` FK + `BelongsToFacility` trait + `FacilityScope` global scope |
| **UUID Public Key** | `uuid` column (UUIDv7) + `HasUuid` trait; used as route key for all URL-exposed models |
| **Audit Trail** | `Auditable` trait applied to clinical & financial models → writes to `audit_logs` |
| **Soft Deletes** | `deleted_at` column via `SoftDeletes` trait on recoverable models |
| **Timestamps** | `created_at`, `updated_at` via Eloquent `$timestamps = true` |
| **FK Naming** | `{related_table_singular}_id` (e.g., `patient_id`, `facility_id`) |
| **Enum Columns** | Use MySQL `ENUM` for bounded value sets; back with PHP `enum` |
| **Money** | `DECIMAL(15,2)` for Naira amounts |
| **Searchable** | `Searchable` trait (Laravel Scout + Meilisearch) on patient, product, ICD-11 models |

**Exempt from `facility_id`:** `facilities`, `networks`, `network_user`, `icd11_codes_cache`, `password_reset_tokens`, `sessions`, `personal_access_tokens`, `pennant features/feature tables`

---

## Phase 1 — Foundation Tables

### 1. `facilities`

> Multi-tenant anchor table. Every tenant-scoped entity references this table.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier (UUIDv7), `UNIQUE` |
| `name` | `VARCHAR(200)` | No | — | Facility display name |
| `subdomain` | `VARCHAR(50)` | No | — | URL subdomain, `UNIQUE` |
| `facility_type` | `ENUM('clinic','diagnostic','pharmacy','hospital','specialist','teaching')` | No | — | Facility category |
| `network_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `networks.id` (federation) |
| `address` | `TEXT` | Yes | `NULL` | Street address |
| `city` | `VARCHAR(100)` | Yes | `NULL` | City |
| `state` | `VARCHAR(50)` | Yes | `NULL` | Nigerian state |
| `phone` | `VARCHAR(20)` | Yes | `NULL` | Contact phone |
| `email` | `VARCHAR(255)` | Yes | `NULL` | Contact email |
| `logo_url` | `VARCHAR(500)` | Yes | `NULL` | Branding logo path |
| `primary_color` | `VARCHAR(7)` | No | `#2563eb` | Brand color hex |
| `bed_count` | `INT` | No | `0` | Total bed capacity |
| `license_number` | `VARCHAR(100)` | Yes | `NULL` | Regulatory license |
| `is_active` | `BOOLEAN` | No | `true` | Active status |
| `subscription_status` | `ENUM('trial','active','expired','suspended')` | No | `trial` | Billing status |
| `subscription_expires_at` | `DATE` | Yes | `NULL` | Subscription expiry |
| `settings` | `JSON` | Yes | `NULL` | Facility-level configuration overrides (see **Settings JSON Schema** below) |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Settings JSON Schema:**

The `settings` column stores facility-wide configuration. All keys are optional and fall back to system defaults.

```json
{
  "billing": {
    "payment_mode": "prepay",
    "allow_credit_override": false,
    "max_credit_balance": 50000.00,
    "auto_generate_invoice_on_order": true,
    "registration_fee_product_id": null,
    "consultation_fee_product_id": null,
    "enforce_registration_fee": true,
    "enforce_consultation_fee": true,
    "exempt_insurance_from_prepay": true,
    "exempt_emergency_from_prepay": true,
    "department_overrides": {}
  },
  "hospital_number": {
    "template": "{PREFIX}/{YEAR}/{SEQ}",
    "prefix": "HOSP",
    "pad_length": 5,
    "start_from": 1,
    "reset_yearly": false
  },
  "barcode_format": "code128",
  "ai_diagnostics_enabled": false,
  "voice_enabled": false
}
```

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| `billing.payment_mode` | `string` | `"prepay"` | **`"prepay"`** = patient must pay for each service before it is rendered. **`"postpay"`** = charges accumulate on patient balance, settled at exit or later. **`"hybrid"`** = per-department override via `department_overrides`. |
| `billing.allow_credit_override` | `bool` | `false` | When `true`, authorized staff (billing_officer+) can override prepay enforcement for individual patients on a case-by-case basis |
| `billing.max_credit_balance` | `decimal` | `50000.00` | Maximum outstanding balance a patient can accumulate before the system blocks further services (applies in `postpay`/`hybrid` modes) |
| `billing.auto_generate_invoice_on_order` | `bool` | `true` | When `true`, placing a lab/radiology/pharmacy order auto-generates a pending invoice for the ordered items |
| `billing.registration_fee_product_id` | `int\|null` | `null` | FK → `products.id` — the product/service used as the registration (folder) fee. `null` = no registration fee |
| `billing.consultation_fee_product_id` | `int\|null` | `null` | FK → `products.id` — the product/service used as the consultation fee. `null` = no consultation fee |
| `billing.enforce_registration_fee` | `bool` | `true` | When `true`, new patient registration is blocked until the folder/registration fee is paid |
| `billing.enforce_consultation_fee` | `bool` | `true` | When `true`, encounter/check-in is blocked until the consultation fee is paid |
| `billing.exempt_insurance_from_prepay` | `bool` | `true` | When `true`, insurance-covered patients bypass prepayment gates (charges go to insurance claim) |
| `billing.exempt_emergency_from_prepay` | `bool` | `true` | When `true`, emergency encounters bypass all payment gates (billed after stabilization) |
| `billing.department_overrides` | `object` | `{}` | Per-department payment mode overrides. Keys are department IDs, values are `"prepay"` or `"postpay"`. Used in `hybrid` mode. Example: `{"5": "postpay", "12": "prepay"}` |
| `hospital_number.template` | `string` | `"{PREFIX}/{YEAR}/{SEQ}"` | Hospital number format template. Placeholders: `{PREFIX}` (facility prefix), `{YEAR}` (4-digit year), `{YY}` (2-digit year), `{SEQ}` (zero-padded serial). Examples: `"GH/2026/00001"`, `"LUTH-00123"` |
| `hospital_number.prefix` | `string` | `"HOSP"` | Facility-specific prefix for hospital numbers (e.g., `"GH"`, `"LUTH"`, `"PHC"`) |
| `hospital_number.pad_length` | `int` | `5` | Number of digits for zero-padding the sequential number |
| `hospital_number.start_from` | `int` | `1` | Starting serial number. Set to the last used number + 1 when migrating from an old system to continue the sequence |
| `hospital_number.reset_yearly` | `bool` | `false` | When `true`, sequential numbers reset to 1 at the start of each year |
| `barcode_format` | `string` | `"code128"` | Barcode format for patient cards. Currently only Code128 is supported |

**Relationships:**
- `hasMany` → Users, Patients, Departments, Invoices, Encounters, Products, Inventory, BillingSettings, FeeSchedules, etc.
- `belongsTo` → Network (optional)

**Traits:** `HasUuid` (no `BelongsToFacility` — this IS the tenant)

**Indexes:** `subdomain` (UNIQUE), `network_id`

---

### 2. `users`

> System users. Can hold multiple roles per facility via `role_user` pivot.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `facilities.id` (primary facility) |
| `email` | `VARCHAR(255)` | No | — | Login email, `UNIQUE` |
| `password` | `VARCHAR(255)` | No | — | Bcrypt hashed password |
| `name` | `VARCHAR(150)` | No | — | Full name |
| `department_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `departments.id` (primary dept) |
| `pharmacy_outlet_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `pharmacy_outlets.id` |
| `phone` | `VARCHAR(20)` | Yes | `NULL` | Mobile number |
| `is_active` | `BOOLEAN` | No | `true` | Account active |
| `last_login_at` | `TIMESTAMP` | Yes | `NULL` | Last successful login |
| `email_verified_at` | `TIMESTAMP` | Yes | `NULL` | Email verification |
| `two_factor_secret` | `TEXT` | Yes | `NULL` | TOTP secret (Fortify 2FA) |
| `two_factor_recovery_codes` | `TEXT` | Yes | `NULL` | 2FA recovery codes |
| `two_factor_confirmed_at` | `TIMESTAMP` | Yes | `NULL` | 2FA confirmation time |
| `remember_token` | `VARCHAR(100)` | Yes | `NULL` | Remember me token |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Relationships:**
- `belongsTo` → Facility, Department, PharmacyOutlet
- `belongsToMany` → Roles (via `role_user`), Networks (via `network_user`)
- `hasMany` → Encounters (as attending doctor), Invoices (as creator), AuditLogs

**Traits:** `HasUuid`, `HasRoles`, `HasNetworks`

**Indexes:** `facility_id`, `email` (UNIQUE)

---

### 3. `role_user` (Pivot)

> Multi-role assignment per user per facility. A user can be `doctor` + `department_head` at the same facility.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `role` | `VARCHAR(50)` | No | — | Role enum string value |
| `department_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `departments.id` |
| `is_primary` | `BOOLEAN` | No | `false` | Primary role at this facility |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**PK:** `(user_id, facility_id, role)` — composite primary key

**Indexes:** `(facility_id, role)`

---

### 4. `departments`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `name` | `VARCHAR(100)` | No | — | Department name |
| `code` | `VARCHAR(20)` | No | — | Short code (e.g., "MED", "SURG") |
| `department_type` | `ENUM('clinical','administrative','support')` | No | — | Category |
| `head_user_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (dept head) |
| `is_active` | `BOOLEAN` | No | `true` | Active status |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`

**Indexes:** `(facility_id, code)` UNIQUE

**Relationships:**
- `belongsTo` → Facility, User (head)
- `hasMany` → Users, Products, Encounters, QueueEntries

---

### 5. `digital_signatures`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (signer) |
| `document_type` | `VARCHAR(50)` | No | — | Polymorphic type string |
| `document_id` | `BIGINT UNSIGNED` | No | — | Polymorphic model ID |
| `signature_data` | `LONGTEXT` | No | — | Base64-encoded signature image |
| `ip_address` | `VARCHAR(45)` | Yes | `NULL` | Client IP at signing time |
| `device_info` | `VARCHAR(255)` | Yes | `NULL` | User agent / device identifier |
| `signed_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | Exact signing timestamp |

**Traits:** `BelongsToFacility`

**Indexes:** `(document_type, document_id)`

---

### 6. `consent_records`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `encounter_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `encounters.id` |
| `consent_type` | `ENUM('treatment','surgery','anesthesia','blood_transfusion','hiv_test','data_sharing','photography','research')` | No | — | Type of consent |
| `consent_text` | `TEXT` | No | — | Full consent text shown to patient |
| `patient_signature_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `digital_signatures.id` |
| `witness_signature_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `digital_signatures.id` |
| `witness_name` | `VARCHAR(150)` | Yes | `NULL` | Witness full name |
| `is_revoked` | `BOOLEAN` | No | `false` | Whether consent was revoked |
| `revoked_at` | `TIMESTAMP` | Yes | `NULL` | Revocation timestamp |
| `created_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

---

### 7. `audit_logs`

> Polymorphic audit trail for every data change. Immutable — rows are never updated.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (who made the change) |
| `auditable_type` | `VARCHAR(255)` | No | — | Model class (morph type) |
| `auditable_id` | `BIGINT UNSIGNED` | No | — | Model ID (morph ID) |
| `action` | `VARCHAR(20)` | No | — | `created`, `updated`, `deleted`, `viewed`, `exported` |
| `old_values` | `JSON` | Yes | `NULL` | Previous attribute values |
| `new_values` | `JSON` | Yes | `NULL` | New attribute values |
| `ip_address` | `VARCHAR(45)` | Yes | `NULL` | Client IP |
| `user_agent` | `VARCHAR(500)` | Yes | `NULL` | Browser user agent |
| `created_at` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | Event timestamp |

**Indexes:**
- `(auditable_type, auditable_id)` — polymorphic lookup
- `(facility_id, created_at)` — facility chronological
- `(user_id, created_at)` — user activity tracking

**Note:** No `updated_at` — audit logs are append-only, never modified.

---

### 8. `password_reset_tokens`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `email` | `VARCHAR(255) PK` | No | — | User email |
| `token` | `VARCHAR(255)` | No | — | Hashed reset token |
| `created_at` | `TIMESTAMP` | Yes | `NULL` | Token creation time |

---

### 9. `sessions`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `VARCHAR(255) PK` | No | — | Session ID |
| `user_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `ip_address` | `VARCHAR(45)` | Yes | `NULL` | Client IP |
| `user_agent` | `TEXT` | Yes | `NULL` | Browser UA |
| `payload` | `LONGTEXT` | No | — | Encrypted session data |
| `last_activity` | `INT` | No | — | Unix timestamp |

**Indexes:** `user_id`, `last_activity`

---

### 10. `personal_access_tokens` (Sanctum)

> Laravel Sanctum API tokens for mobile app authentication.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `tokenable_type` | `VARCHAR(255)` | No | — | Polymorphic model type |
| `tokenable_id` | `BIGINT UNSIGNED` | No | — | Polymorphic model ID |
| `name` | `VARCHAR(255)` | No | — | Token label |
| `token` | `VARCHAR(64)` | No | — | SHA-256 hash, `UNIQUE` |
| `abilities` | `TEXT` | Yes | `NULL` | JSON abilities array |
| `last_used_at` | `TIMESTAMP` | Yes | `NULL` | Last API call |
| `expires_at` | `TIMESTAMP` | Yes | `NULL` | Expiration |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Indexes:** `(tokenable_type, tokenable_id)`

---

## Phase 2 — Patient & Revenue Tables

### 11. `patients`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `hospital_number` | `VARCHAR(50)` | No | — | Facility-specific patient number |
| `name` | `VARCHAR(150)` | No | — | Full name |
| `gender` | `ENUM('male','female','other')` | No | — | Gender |
| `date_of_birth` | `DATE` | Yes | `NULL` | DOB |
| `phone` | `VARCHAR(20)` | Yes | `NULL` | Mobile |
| `email` | `VARCHAR(255)` | Yes | `NULL` | Email |
| `address` | `TEXT` | Yes | `NULL` | Street address |
| `city` | `VARCHAR(100)` | Yes | `NULL` | City |
| `state` | `VARCHAR(50)` | Yes | `NULL` | State |
| `blood_group` | `VARCHAR(5)` | Yes | `NULL` | e.g., "A+", "O-" |
| `genotype` | `VARCHAR(5)` | Yes | `NULL` | e.g., "AA", "AS", "SS" |
| `emergency_contact_name` | `VARCHAR(150)` | Yes | `NULL` | NOK name |
| `emergency_contact_phone` | `VARCHAR(20)` | Yes | `NULL` | NOK phone |
| `balance` | `DECIMAL(15,2)` | No | `0.00` | Outstanding patient balance |
| `insurance_partner_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `insurance_partners.id` |
| `insurance_number` | `VARCHAR(100)` | Yes | `NULL` | HMO/NHIS number |
| `created_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |
| `deleted_at` | `TIMESTAMP` | Yes | `NULL` | Soft delete |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`, `SoftDeletes`, `Searchable`

**Indexes:**
- `(facility_id, hospital_number)` UNIQUE
- `name` — for search fallback
- `phone` — for search fallback

**Relationships:**
- `belongsTo` → Facility, InsurancePartner, User (created_by)
- `hasMany` → Encounters, Invoices, Allergies, ChronicConditions, PatientMedications, QueueEntries, Admissions

---

### 12. `patient_allergies`

> **NEW — Referenced by AI DiagnosticRequest: `$patient->allergies`**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `allergen` | `VARCHAR(200)` | No | — | Allergen name (e.g., "Penicillin") |
| `reaction` | `VARCHAR(255)` | Yes | `NULL` | Reaction description |
| `severity` | `ENUM('mild','moderate','severe','life_threatening')` | No | `moderate` | Severity |
| `onset_date` | `DATE` | Yes | `NULL` | When allergy was first noted |
| `is_active` | `BOOLEAN` | No | `true` | Currently active |
| `recorded_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `Auditable`

**Indexes:** `(patient_id, allergen)` UNIQUE

---

### 13. `patient_chronic_conditions`

> **NEW — Referenced by AI DiagnosticRequest: `$patient->chronicConditions`**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `condition` | `VARCHAR(255)` | No | — | Condition name |
| `icd11_code` | `VARCHAR(30)` | Yes | `NULL` | ICD-11 code |
| `icd11_uri` | `VARCHAR(500)` | Yes | `NULL` | ICD-11 Foundation URI |
| `diagnosed_date` | `DATE` | Yes | `NULL` | When diagnosed |
| `status` | `ENUM('active','resolved','managed')` | No | `active` | Current status |
| `notes` | `TEXT` | Yes | `NULL` | Clinical notes |
| `recorded_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `Auditable`

---

### 14. `patient_medications`

> **NEW — Referenced by AI DiagnosticRequest: `$patient->medications`**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `name` | `VARCHAR(200)` | No | — | Medication name |
| `dosage` | `VARCHAR(100)` | No | — | Current dosage |
| `frequency` | `VARCHAR(100)` | Yes | `NULL` | How often taken |
| `route` | `VARCHAR(50)` | Yes | `NULL` | Route of administration |
| `start_date` | `DATE` | Yes | `NULL` | When started |
| `end_date` | `DATE` | Yes | `NULL` | When stopped (NULL = ongoing) |
| `prescribing_facility` | `VARCHAR(200)` | Yes | `NULL` | Where prescribed (if external) |
| `is_active` | `BOOLEAN` | No | `true` | Currently taking |
| `recorded_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `Auditable`

---

### 15. `queue_entries`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `department_id` | `BIGINT UNSIGNED` | No | — | FK → `departments.id` |
| `queue_number` | `VARCHAR(20)` | No | — | Display number (e.g., "Q-001") |
| `priority` | `ENUM('normal','urgent','vip','elderly','disabled')` | No | `normal` | Queue priority |
| `status` | `ENUM('waiting_payment','waiting','called','in_service','completed','no_show')` | No | `waiting` | Current status |
| `payment_status` | `ENUM('not_required','pending','paid','waived','insurance')` | No | `not_required` | Payment gate status for this queue entry |
| `invoice_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `invoices.id` — the invoice that must be paid before service (NULL if payment not required) |
| `check_in_time` | `TIMESTAMP` | No | `CURRENT_TIMESTAMP` | Check-in time |
| `called_time` | `TIMESTAMP` | Yes | `NULL` | When patient was called |
| `service_start_time` | `TIMESTAMP` | Yes | `NULL` | Service start |
| `service_end_time` | `TIMESTAMP` | Yes | `NULL` | Service end |
| `served_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `notes` | `TEXT` | Yes | `NULL` | Queue notes |

**Queue Status Flow (Prepay Mode):**
```
waiting_payment → waiting → called → in_service → completed
   ↓                                                ↓
(patient pays)                                   no_show
```

**Queue Status Flow (Postpay Mode):**
```
waiting → called → in_service → completed
                                  ↓
                               no_show
```

**Traits:** `BelongsToFacility`

**Indexes:** `(facility_id, department_id, status)`, `payment_status`

**Relationships:**
- `belongsTo` → Facility, Patient, Department, User (served_by), Invoice

---

### 16. `queue_configs`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `department_id` | `BIGINT UNSIGNED` | No | — | FK → `departments.id` |
| `prefix` | `VARCHAR(10)` | No | `Q` | Queue number prefix |
| `daily_reset` | `BOOLEAN` | No | `true` | Reset numbering daily |
| `avg_service_time_minutes` | `INT` | No | `15` | Average service time |
| `max_queue_size` | `INT` | No | `100` | Max queue capacity |
| `notification_enabled` | `BOOLEAN` | No | `true` | SMS/WhatsApp notifications |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

---

### 17. `product_categories`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `name` | `VARCHAR(100)` | No | — | Category name |
| `parent_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `product_categories.id` (self-ref) |
| `is_active` | `BOOLEAN` | No | `true` | Active |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

---

### 18. `products`

> Services, drugs, consumables, equipment — the billing catalog.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `department_id` | `BIGINT UNSIGNED` | No | — | FK → `departments.id` |
| `category_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `product_categories.id` |
| `name` | `VARCHAR(200)` | No | — | Product / service name |
| `code` | `VARCHAR(50)` | Yes | `NULL` | Internal product code |
| `product_type` | `ENUM('service','drug','consumable','equipment')` | No | — | Category |
| `selling_price` | `DECIMAL(12,2)` | No | — | Price in Naira |
| `purchase_price` | `DECIMAL(12,2)` | Yes | `NULL` | Cost price |
| `unit` | `VARCHAR(50)` | Yes | `NULL` | Unit of measure (e.g., "tablet", "ml") |
| `is_inventoried` | `BOOLEAN` | No | `false` | Whether stock is tracked |
| `reorder_level` | `INT` | No | `10` | Low stock threshold |
| `is_active` | `BOOLEAN` | No | `true` | Active in catalog |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Searchable`

**Relationships:**
- `belongsTo` → Facility, Department, ProductCategory
- `hasMany` → Inventory, InvoiceItems, PrescriptionItems, DrugDefaults

---

### 19. `pharmacy_outlets`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `name` | `VARCHAR(100)` | No | — | Outlet name (e.g., "Main Pharmacy") |
| `code` | `VARCHAR(20)` | No | — | Short code |
| `outlet_type` | `ENUM('store','dispensary')` | No | — | Type |
| `location` | `VARCHAR(200)` | Yes | `NULL` | Physical location |
| `is_24hr` | `BOOLEAN` | No | `false` | 24-hour operation |
| `can_receive_external` | `BOOLEAN` | No | `true` | Can receive external stock |
| `head_pharmacist_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `is_active` | `BOOLEAN` | No | `true` | Active |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`

**Indexes:** `(facility_id, code)` UNIQUE

---

### 20. `inventory`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `pharmacy_outlet_id` | `BIGINT UNSIGNED` | No | — | FK → `pharmacy_outlets.id` |
| `quantity` | `INT` | No | `0` | Current stock quantity |
| `batch_number` | `VARCHAR(100)` | Yes | `NULL` | Manufacturer batch |
| `expiry_date` | `DATE` | Yes | `NULL` | Expiry date |
| `reorder_level` | `INT` | No | `10` | Product-outlet specific reorder level |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

**Indexes:** `(product_id, pharmacy_outlet_id, batch_number)` UNIQUE

---

### 21. `stock_movements`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` |
| `movement_type` | `ENUM('purchase','sale','adjustment','transfer_out','transfer_in','expired','return','dispense')` | No | — | Movement type |
| `quantity` | `INT` | No | — | Quantity (positive or negative) |
| `source_outlet_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `pharmacy_outlets.id` |
| `destination_outlet_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `pharmacy_outlets.id` |
| `batch_number` | `VARCHAR(100)` | Yes | `NULL` | Batch reference |
| `reference_type` | `VARCHAR(50)` | Yes | `NULL` | Polymorphic type (e.g., Invoice, DispenseRecord) |
| `reference_id` | `BIGINT UNSIGNED` | Yes | `NULL` | Polymorphic ID |
| `notes` | `TEXT` | Yes | `NULL` | Movement notes |
| `created_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

**Indexes:** `(facility_id, created_at)`

---

### 22. `invoices`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `invoice_number` | `VARCHAR(50)` | No | — | Sequential invoice number |
| `invoice_type` | `ENUM('registration','consultation','service','general','walk_in')` | No | `'general'` | Invoice category — determines billing workflow |
| `patient_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `patients.id` (NULL = walk-in) |
| `patient_name` | `VARCHAR(150)` | No | — | Denormalized patient name |
| `patient_phone` | `VARCHAR(20)` | Yes | `NULL` | Denormalized phone |
| `department_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `departments.id` |
| `encounter_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `encounters.id` |
| `subtotal` | `DECIMAL(15,2)` | No | — | Before discount/tax |
| `discount_amount` | `DECIMAL(15,2)` | No | `0.00` | Flat discount |
| `discount_percentage` | `DECIMAL(5,2)` | No | `0.00` | Percentage discount |
| `tax_amount` | `DECIMAL(15,2)` | No | `0.00` | Tax |
| `total_amount` | `DECIMAL(15,2)` | No | — | Final total |
| `amount_paid` | `DECIMAL(15,2)` | No | `0.00` | Running paid total |
| `balance` | `DECIMAL(15,2)` | No | — | Outstanding balance |
| `payment_status` | `ENUM('pending','partial','paid','refunded','waived')` | No | `pending` | Status |
| `payment_mode` | `ENUM('prepay','postpay','insurance')` | No | `'prepay'` | Payment enforcement mode at time of invoice creation (snapshot from facility settings) |
| `insurance_partner_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `insurance_partners.id` |
| `insurance_amount` | `DECIMAL(15,2)` | No | `0.00` | Amount covered by insurance |
| `credit_authorized_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` — staff who authorized credit/postpay override (NULL = no override) |
| `credit_reason` | `VARCHAR(255)` | Yes | `NULL` | Reason for authorizing credit override |
| `notes` | `TEXT` | Yes | `NULL` | Invoice notes |
| `created_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |
| `deleted_at` | `TIMESTAMP` | Yes | `NULL` | Soft delete |

**Invoice Type Usage:**

| Type | When Created | Auto-generated? | Typical Items |
|------|--------------|-----------------|---------------|
| `registration` | New patient registers at the facility | Yes (if `registration_fee_product_id` is set) | Folder/registration fee |
| `consultation` | Returning patient checks in for a visit | Yes (if `consultation_fee_product_id` is set) | Consultation fee |
| `service` | Doctor orders lab, radiology, prescription, or any other service | Yes (if `auto_generate_invoice_on_order` is `true`) | Lab tests, imaging, drugs, procedures |
| `general` | Manually created by billing staff | No | Any mix of products/services |
| `walk_in` | Walk-in patient without registration | No | Any mix of products/services |

**Payment Mode Behavior:**

| Mode | Service Gating | Patient Balance | Use Case |
|------|---------------|-----------------|----------|
| `prepay` | Service department **blocks** service until invoice is `paid` | Not incremented until payment is made | Default for most Nigerian hospitals |
| `postpay` | Service proceeds immediately; charge added to patient balance | Incremented on invoice creation | Credit-friendly facilities, VIP patients |
| `insurance` | Service proceeds immediately; charge routed to insurance claim | Insurance claim created; patient pays copay only | HMO/NHIS-covered patients |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`, `SoftDeletes`

**Indexes:**
- `(facility_id, invoice_number)` UNIQUE
- `(facility_id, invoice_type)`
- `payment_status`
- `payment_mode`
- `created_at`

**Relationships:**
- `belongsTo` → Facility, Patient, Department, Encounter, InsurancePartner, User (created_by), User (credit_authorized_by)
- `hasMany` → InvoiceItems, Payments

---

### 23. `invoice_items`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `invoice_id` | `BIGINT UNSIGNED` | No | — | FK → `invoices.id` |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` |
| `product_name` | `VARCHAR(200)` | No | — | Denormalized product name |
| `quantity` | `INT` | No | — | Quantity billed |
| `unit_price` | `DECIMAL(12,2)` | No | — | Price per unit at time of billing |
| `discount` | `DECIMAL(12,2)` | No | `0.00` | Line-level discount |
| `total` | `DECIMAL(12,2)` | No | — | Line total |
| `service_status` | `ENUM('pending_payment','paid','service_in_progress','service_completed','waived','cancelled')` | No | `'pending_payment'` | Tracks whether this line item has been paid and whether the service has been rendered |
| `service_department_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `departments.id` — the department that will render this service |
| `orderable_type` | `VARCHAR(50)` | Yes | `NULL` | Polymorphic type — the source order (e.g., `LabOrder`, `Prescription`, `RadiologyOrder`) |
| `orderable_id` | `BIGINT UNSIGNED` | Yes | `NULL` | Polymorphic ID — the source order record |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Service Status Flow (Prepay Mode):**
```
pending_payment → paid → service_in_progress → service_completed
                        └→ cancelled (if refunded before service)
```

**Service Status Flow (Postpay Mode):**
```
pending_payment → service_in_progress → service_completed
                   (payment deferred)    (balance updated on patient)
```

**Indexes:**
- `(invoice_id)`
- `service_status`
- `(orderable_type, orderable_id)` — polymorphic lookup

**Relationships:**
- `belongsTo` → Invoice, Product, Department (service_department)
- `morphTo` → orderable (LabOrder, Prescription, RadiologyOrder)

---

### 24. `payments`

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `invoice_id` | `BIGINT UNSIGNED` | No | — | FK → `invoices.id` |
| `amount` | `DECIMAL(15,2)` | No | — | Payment amount |
| `payment_method` | `ENUM('cash','pos','transfer','insurance','credit')` | No | — | Method |
| `reference_number` | `VARCHAR(100)` | Yes | `NULL` | Transaction ref |
| `notes` | `TEXT` | Yes | `NULL` | Payment notes |
| `received_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (cashier) |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

**Print Rules:**
- Payment receipts are formatted for **80mm thermal printers** and always print **two identical copies** (Patient Copy + Hospital Copy) in a single print job
- Invoice printing requires `billing_officer` role (level ≤ 7) or above
- Receipt printing requires `cashier` role (level ≤ 8) or above
- The `reference_number` field doubles as the receipt number displayed on thermal printouts

---

### 24a. `fee_schedules`

> **NEW — Configurable fee schedule per facility.** Defines what fees are charged at different touchpoints of the patient journey (registration, consultation, services). Allows different fees for different patient categories, departments, or insurance statuses.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `name` | `VARCHAR(150)` | No | — | Schedule name (e.g., "Standard Registration Fee", "Specialist Consultation Fee") |
| `fee_type` | `ENUM('registration','consultation','procedure','service','custom')` | No | — | Type of fee |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` — the product/service to bill |
| `amount` | `DECIMAL(12,2)` | No | — | Fee amount in Naira (overrides product selling_price if set) |
| `department_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `departments.id` — department-specific fee (NULL = facility-wide) |
| `patient_type` | `ENUM('all','new','returning','insurance','self_pay','emergency')` | No | `'all'` | Which patients this fee applies to |
| `insurance_partner_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `insurance_partners.id` — partner-specific fee (NULL = all partners) |
| `is_mandatory` | `BOOLEAN` | No | `true` | Whether this fee must be paid before proceeding |
| `is_active` | `BOOLEAN` | No | `true` | Active status |
| `effective_from` | `DATE` | Yes | `NULL` | Date this fee becomes effective |
| `effective_to` | `DATE` | Yes | `NULL` | Date this fee expires (NULL = no expiry) |
| `created_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

**Indexes:**
- `(facility_id, fee_type, patient_type)` — quick lookup for applicable fees
- `(facility_id, department_id, fee_type)` — department-specific fees
- `is_active`

**Relationships:**
- `belongsTo` → Facility, Product, Department, InsurancePartner, User (created_by)

**Usage Examples:**

| Scenario | `fee_type` | `patient_type` | `department_id` | `amount` |
|----------|-----------|----------------|------------------|---------|
| Folder fee for new patients | `registration` | `new` | `NULL` | ₦2,000 |
| Consultation fee — general OPD | `consultation` | `returning` | `NULL` | ₦3,000 |
| Consultation fee — specialist dept | `consultation` | `all` | `15` (Surgery) | ₦10,000 |
| NHIS registration fee (discounted) | `registration` | `insurance` | `NULL` | ₦500 |
| Emergency registration waiver | `registration` | `emergency` | `NULL` | ₦0 |

---

### 24b. `billing_settings`

> **NEW — Per-department billing configuration override.** While facility-level billing settings live in `facilities.settings` JSON, this table allows granular per-department overrides for the billing/payment mode. This is critical for `hybrid` mode where some departments require prepay and others allow postpay.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `department_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `departments.id` (NULL = facility-wide default) |
| `payment_mode` | `ENUM('prepay','postpay')` | No | `'prepay'` | Payment enforcement mode for this scope |
| `enforce_payment_before_service` | `BOOLEAN` | No | `true` | Whether service units should check payment status before rendering service |
| `allow_credit_override` | `BOOLEAN` | No | `false` | Whether authorized staff can override the payment gate |
| `credit_limit` | `DECIMAL(15,2)` | No | `50000.00` | Maximum credit balance before system refuses service (in postpay/override) |
| `auto_generate_invoice` | `BOOLEAN` | No | `true` | Auto-create invoice when doctor places an order |
| `require_deposit` | `BOOLEAN` | No | `false` | Whether a deposit is required before services (useful for inpatient) |
| `deposit_percentage` | `DECIMAL(5,2)` | No | `0.00` | Required deposit as percentage of estimated total (0 = flat deposit via `deposit_amount`) |
| `deposit_amount` | `DECIMAL(15,2)` | No | `0.00` | Flat deposit amount (used when `deposit_percentage` is 0) |
| `grace_period_hours` | `INT` | No | `0` | Hours to allow service before enforcing payment (0 = immediate enforcement) |
| `is_active` | `BOOLEAN` | No | `true` | Active status |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

**Indexes:**
- `(facility_id, department_id)` UNIQUE — one setting per department per facility

**Relationships:**
- `belongsTo` → Facility, Department

**Resolution Order:**
When determining the payment mode for a given service, the system resolves settings in this priority:
1. **Department-specific** `billing_settings` row (if exists and `is_active`)
2. **Facility-wide** `billing_settings` row (`department_id = NULL`)
3. **Facility `settings` JSON** (`billing.payment_mode`)
4. **System default** = `prepay`

---

## Phase 3 — Clinical / EMR Tables

### 25. `encounters`

> **NEW MIGRATION — Referenced throughout PRD but migration was missing**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `encounter_number` | `VARCHAR(50)` | No | — | Sequential encounter number |
| `encounter_type` | `ENUM('outpatient','inpatient','emergency','day_case')` | No | — | Visit type |
| `department_id` | `BIGINT UNSIGNED` | No | — | FK → `departments.id` |
| `attending_doctor_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `chief_complaint` | `TEXT` | Yes | `NULL` | Presenting complaint |
| `status` | `ENUM('open','in_progress','completed','discharged','cancelled')` | No | `open` | Encounter state |
| `primary_diagnosis_code` | `VARCHAR(30)` | Yes | `NULL` | ICD-11 code for primary diagnosis |
| `primary_diagnosis_name` | `VARCHAR(500)` | Yes | `NULL` | Diagnosis text (denormalized) |
| `primary_diagnosis_uri` | `VARCHAR(500)` | Yes | `NULL` | ICD-11 Foundation URI |
| `secondary_diagnoses` | `JSON` | Yes | `NULL` | Array of secondary ICD-11 diagnosis objects |
| `admission_date` | `TIMESTAMP` | Yes | `NULL` | If inpatient |
| `discharge_date` | `TIMESTAMP` | Yes | `NULL` | If discharged |
| `discharge_summary` | `TEXT` | Yes | `NULL` | Discharge notes |
| `bed_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `beds.id` (if admitted) |
| `created_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |
| `deleted_at` | `TIMESTAMP` | Yes | `NULL` | Soft delete |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`, `SoftDeletes`, `Searchable`

**Indexes:**
- `(facility_id, encounter_number)` UNIQUE
- `(patient_id, created_at)` — patient history
- `status`
- `primary_diagnosis_code`

**Relationships:**
- `belongsTo` → Facility, Patient, Department, User (attending_doctor), User (created_by), Bed
- `hasMany` → VitalSigns, ClinicalNotes, Prescriptions, LabOrders, RadiologyOrders, AIDiagnosticLogs, VoiceTranscriptions, InvoiceItems

```php
// Migration
Schema::create('encounters', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('patient_id')->constrained();
    $table->string('encounter_number', 50);
    $table->enum('encounter_type', ['outpatient', 'inpatient', 'emergency', 'day_case']);
    $table->foreignId('department_id')->constrained();
    $table->foreignId('attending_doctor_id')->constrained('users');
    $table->text('chief_complaint')->nullable();
    $table->enum('status', ['open', 'in_progress', 'completed', 'discharged', 'cancelled'])->default('open');
    $table->string('primary_diagnosis_code', 30)->nullable();
    $table->string('primary_diagnosis_name', 500)->nullable();
    $table->string('primary_diagnosis_uri', 500)->nullable();
    $table->json('secondary_diagnoses')->nullable();
    $table->timestamp('admission_date')->nullable();
    $table->timestamp('discharge_date')->nullable();
    $table->text('discharge_summary')->nullable();
    $table->foreignId('bed_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('created_by')->constrained('users');
    $table->timestamps();
    $table->softDeletes();

    $table->unique(['facility_id', 'encounter_number']);
    $table->index(['patient_id', 'created_at']);
    $table->index('status');
    $table->index('primary_diagnosis_code');
});
```

---

### 26. `vital_signs`

> **NEW — Referenced by `$encounter->vitalSigns()` and AI DiagnosticRequest**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `systolic` | `SMALLINT UNSIGNED` | Yes | `NULL` | Systolic BP (mmHg) |
| `diastolic` | `SMALLINT UNSIGNED` | Yes | `NULL` | Diastolic BP (mmHg) |
| `temperature` | `DECIMAL(4,1)` | Yes | `NULL` | Temperature (°C) |
| `pulse_rate` | `SMALLINT UNSIGNED` | Yes | `NULL` | Heart rate (bpm) |
| `respiratory_rate` | `SMALLINT UNSIGNED` | Yes | `NULL` | Breaths per minute |
| `spo2` | `DECIMAL(4,1)` | Yes | `NULL` | Oxygen saturation (%) |
| `weight` | `DECIMAL(5,1)` | Yes | `NULL` | Weight (kg) |
| `height` | `DECIMAL(5,1)` | Yes | `NULL` | Height (cm) |
| `bmi` | `DECIMAL(4,1)` | Yes | `NULL` | BMI (calculated) |
| `blood_sugar` | `DECIMAL(5,1)` | Yes | `NULL` | Blood glucose (mmol/L) |
| `pain_score` | `TINYINT UNSIGNED` | Yes | `NULL` | Pain scale 0-10 |
| `notes` | `TEXT` | Yes | `NULL` | Additional vital notes |
| `recorded_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (nurse) |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `Auditable`

**Indexes:** `(encounter_id, created_at)`

```php
Schema::create('vital_signs', function (Blueprint $table) {
    $table->id();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('encounter_id')->constrained()->cascadeOnDelete();
    $table->foreignId('patient_id')->constrained();
    $table->unsignedSmallInteger('systolic')->nullable();
    $table->unsignedSmallInteger('diastolic')->nullable();
    $table->decimal('temperature', 4, 1)->nullable();
    $table->unsignedSmallInteger('pulse_rate')->nullable();
    $table->unsignedSmallInteger('respiratory_rate')->nullable();
    $table->decimal('spo2', 4, 1)->nullable();
    $table->decimal('weight', 5, 1)->nullable();
    $table->decimal('height', 5, 1)->nullable();
    $table->decimal('bmi', 4, 1)->nullable();
    $table->decimal('blood_sugar', 5, 1)->nullable();
    $table->unsignedTinyInteger('pain_score')->nullable();
    $table->text('notes')->nullable();
    $table->foreignId('recorded_by')->constrained('users');
    $table->timestamps();

    $table->index(['encounter_id', 'created_at']);
});
```

---

### 27. `clinical_notes`

> **NEW — Referenced by `$encounter->clinicalNotes()`. SOAP note structure.**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `note_type` | `ENUM('soap','progress','procedure','surgical','nursing','discharge','consultation')` | No | `soap` | Note category |
| `subjective` | `TEXT` | Yes | `NULL` | Patient complaints, HPI |
| `objective` | `TEXT` | Yes | `NULL` | Examination findings |
| `assessment` | `TEXT` | Yes | `NULL` | Diagnoses, differentials |
| `plan` | `TEXT` | Yes | `NULL` | Treatment plan |
| `additional_notes` | `TEXT` | Yes | `NULL` | Free-text notes (non-SOAP) |
| `is_addendum` | `BOOLEAN` | No | `false` | Whether this is an addendum |
| `parent_note_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `clinical_notes.id` (if addendum) |
| `authored_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `cosigned_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (supervisor co-sign) |
| `cosigned_at` | `TIMESTAMP` | Yes | `NULL` | Co-sign timestamp |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

**Indexes:** `(encounter_id, note_type)`

```php
Schema::create('clinical_notes', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('encounter_id')->constrained()->cascadeOnDelete();
    $table->enum('note_type', ['soap', 'progress', 'procedure', 'surgical', 'nursing', 'discharge', 'consultation'])->default('soap');
    $table->text('subjective')->nullable();
    $table->text('objective')->nullable();
    $table->text('assessment')->nullable();
    $table->text('plan')->nullable();
    $table->text('additional_notes')->nullable();
    $table->boolean('is_addendum')->default(false);
    $table->foreignId('parent_note_id')->nullable()->constrained('clinical_notes')->nullOnDelete();
    $table->foreignId('authored_by')->constrained('users');
    $table->foreignId('cosigned_by')->nullable()->constrained('users');
    $table->timestamp('cosigned_at')->nullable();
    $table->timestamps();

    $table->index(['encounter_id', 'note_type']);
});
```

---

### 28. `prescriptions`

> **NEW — Referenced by `$encounter->prescriptions()` and protocol application code**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `status` | `ENUM('pending','partially_dispensed','fully_dispensed','cancelled')` | No | `pending` | Dispensing status |
| `prescribed_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (doctor) |
| `notes` | `TEXT` | Yes | `NULL` | General prescription notes |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

**Relationships:**
- `belongsTo` → Encounter, Patient, User (prescribed_by)
- `hasMany` → PrescriptionItems

```php
Schema::create('prescriptions', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('encounter_id')->constrained()->cascadeOnDelete();
    $table->foreignId('patient_id')->constrained();
    $table->enum('status', ['pending', 'partially_dispensed', 'fully_dispensed', 'cancelled'])->default('pending');
    $table->foreignId('prescribed_by')->constrained('users');
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

---

### 29. `prescription_items`

> **NEW — Individual drug lines within a prescription**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `prescription_id` | `BIGINT UNSIGNED` | No | — | FK → `prescriptions.id` |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` (the drug) |
| `product_name` | `VARCHAR(200)` | No | — | Denormalized drug name |
| `dosage` | `VARCHAR(100)` | No | — | e.g., "500mg" |
| `frequency` | `VARCHAR(100)` | No | — | e.g., "BD (twice daily)" |
| `duration` | `VARCHAR(100)` | No | — | e.g., "5 days" |
| `quantity` | `INT` | No | — | Total quantity to dispense |
| `quantity_dispensed` | `INT` | No | `0` | Quantity already dispensed |
| `route` | `VARCHAR(50)` | Yes | `NULL` | Route (oral, IV, IM, topical) |
| `instructions` | `TEXT` | Yes | `NULL` | Special instructions |
| `is_dispensed` | `BOOLEAN` | No | `false` | Fully dispensed flag |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

```php
Schema::create('prescription_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('prescription_id')->constrained()->cascadeOnDelete();
    $table->foreignId('product_id')->constrained();
    $table->string('product_name', 200);
    $table->string('dosage', 100);
    $table->string('frequency', 100);
    $table->string('duration', 100);
    $table->integer('quantity');
    $table->integer('quantity_dispensed')->default(0);
    $table->string('route', 50)->nullable();
    $table->text('instructions')->nullable();
    $table->boolean('is_dispensed')->default(false);
    $table->timestamps();
});
```

---

### 30. `encounter_diagnoses`

> **NEW — Many-to-many relationship between encounters and ICD-11 codes. Supports primary + secondary.**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `icd11_code` | `VARCHAR(30)` | No | — | ICD-11 stem code |
| `icd11_title` | `VARCHAR(500)` | No | — | Diagnosis text |
| `icd11_uri` | `VARCHAR(500)` | Yes | `NULL` | ICD-11 Foundation URI |
| `is_primary` | `BOOLEAN` | No | `false` | Primary vs secondary |
| `diagnosis_type` | `ENUM('admission','working','final','differential')` | No | `working` | Diagnosis stage |
| `diagnosed_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Indexes:** `(encounter_id, icd11_code)` UNIQUE

```php
Schema::create('encounter_diagnoses', function (Blueprint $table) {
    $table->id();
    $table->foreignId('encounter_id')->constrained()->cascadeOnDelete();
    $table->string('icd11_code', 30);
    $table->string('icd11_title', 500);
    $table->string('icd11_uri', 500)->nullable();
    $table->boolean('is_primary')->default(false);
    $table->enum('diagnosis_type', ['admission', 'working', 'final', 'differential'])->default('working');
    $table->foreignId('diagnosed_by')->constrained('users');
    $table->timestamps();

    $table->unique(['encounter_id', 'icd11_code']);
});
```

---

## Phase 3 — Laboratory & Radiology Tables

### 31. `lab_orders`

> **NEW — Referenced by `$encounter->labOrders()` and LabResultReady notification**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `order_number` | `VARCHAR(50)` | No | — | Lab order reference number |
| `status` | `ENUM('ordered','sample_collected','processing','completed','cancelled')` | No | `ordered` | Order status |
| `priority` | `ENUM('routine','urgent','stat')` | No | `routine` | Urgency |
| `ordered_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (doctor) |
| `collected_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (lab tech) |
| `collected_at` | `TIMESTAMP` | Yes | `NULL` | Sample collection time |
| `completed_at` | `TIMESTAMP` | Yes | `NULL` | Results ready time |
| `clinical_info` | `TEXT` | Yes | `NULL` | Clinical information for lab |
| `notes` | `TEXT` | Yes | `NULL` | Order notes |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

**Relationships:**
- `hasMany` → LabOrderItems, LabResults

```php
Schema::create('lab_orders', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('encounter_id')->constrained()->cascadeOnDelete();
    $table->foreignId('patient_id')->constrained();
    $table->string('order_number', 50);
    $table->enum('status', ['ordered', 'sample_collected', 'processing', 'completed', 'cancelled'])->default('ordered');
    $table->enum('priority', ['routine', 'urgent', 'stat'])->default('routine');
    $table->foreignId('ordered_by')->constrained('users');
    $table->foreignId('collected_by')->nullable()->constrained('users');
    $table->timestamp('collected_at')->nullable();
    $table->timestamp('completed_at')->nullable();
    $table->text('clinical_info')->nullable();
    $table->text('notes')->nullable();
    $table->timestamps();

    $table->unique(['facility_id', 'order_number']);
    $table->index(['encounter_id', 'status']);
});
```

---

### 32. `lab_order_items`

> **NEW — Individual tests within a lab order**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `lab_order_id` | `BIGINT UNSIGNED` | No | — | FK → `lab_orders.id` |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` (lab test) |
| `test_name` | `VARCHAR(200)` | No | — | Denormalized test name |
| `status` | `ENUM('pending','processing','completed','cancelled')` | No | `pending` | Item-level status |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

```php
Schema::create('lab_order_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('lab_order_id')->constrained()->cascadeOnDelete();
    $table->foreignId('product_id')->constrained();
    $table->string('test_name', 200);
    $table->enum('status', ['pending', 'processing', 'completed', 'cancelled'])->default('pending');
    $table->timestamps();
});
```

---

### 33. `lab_results`

> **NEW — Referenced by AI DiagnosticRequest: `$labOrders->results`**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `lab_order_id` | `BIGINT UNSIGNED` | No | — | FK → `lab_orders.id` |
| `lab_order_item_id` | `BIGINT UNSIGNED` | No | — | FK → `lab_order_items.id` |
| `test_name` | `VARCHAR(200)` | No | — | Test name |
| `value` | `VARCHAR(255)` | No | — | Result value |
| `unit` | `VARCHAR(50)` | Yes | `NULL` | Unit of measure |
| `reference_range` | `VARCHAR(100)` | Yes | `NULL` | Normal range (e.g., "4.0-11.0") |
| `status` | `ENUM('normal','abnormal','critical')` | No | `normal` | Interpretation flag |
| `notes` | `TEXT` | Yes | `NULL` | Lab scientist notes |
| `validated_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (lab scientist) |
| `validated_at` | `TIMESTAMP` | Yes | `NULL` | Validation timestamp |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

```php
Schema::create('lab_results', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('lab_order_id')->constrained()->cascadeOnDelete();
    $table->foreignId('lab_order_item_id')->constrained()->cascadeOnDelete();
    $table->string('test_name', 200);
    $table->string('value', 255);
    $table->string('unit', 50)->nullable();
    $table->string('reference_range', 100)->nullable();
    $table->enum('status', ['normal', 'abnormal', 'critical'])->default('normal');
    $table->text('notes')->nullable();
    $table->foreignId('validated_by')->nullable()->constrained('users');
    $table->timestamp('validated_at')->nullable();
    $table->timestamps();

    $table->index(['lab_order_id']);
});
```

---

### 34. `radiology_orders`

> **NEW — Imaging order workflow**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` (imaging service) |
| `modality` | `ENUM('xray','ultrasound','ct','mri','fluoroscopy','mammography','ecg','echo')` | No | — | Imaging type |
| `body_part` | `VARCHAR(100)` | Yes | `NULL` | Anatomical region |
| `clinical_indication` | `TEXT` | Yes | `NULL` | Reason for imaging |
| `status` | `ENUM('ordered','scheduled','in_progress','completed','cancelled')` | No | `ordered` | Status |
| `priority` | `ENUM('routine','urgent','stat')` | No | `routine` | Urgency |
| `ordered_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `performed_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (radiographer) |
| `performed_at` | `TIMESTAMP` | Yes | `NULL` | Exam time |
| `report` | `TEXT` | Yes | `NULL` | Radiologist report |
| `reported_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (radiologist) |
| `reported_at` | `TIMESTAMP` | Yes | `NULL` | Report time |
| `image_urls` | `JSON` | Yes | `NULL` | Array of image file paths |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

```php
Schema::create('radiology_orders', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('encounter_id')->constrained()->cascadeOnDelete();
    $table->foreignId('patient_id')->constrained();
    $table->foreignId('product_id')->constrained();
    $table->enum('modality', ['xray', 'ultrasound', 'ct', 'mri', 'fluoroscopy', 'mammography', 'ecg', 'echo']);
    $table->string('body_part', 100)->nullable();
    $table->text('clinical_indication')->nullable();
    $table->enum('status', ['ordered', 'scheduled', 'in_progress', 'completed', 'cancelled'])->default('ordered');
    $table->enum('priority', ['routine', 'urgent', 'stat'])->default('routine');
    $table->foreignId('ordered_by')->constrained('users');
    $table->foreignId('performed_by')->nullable()->constrained('users');
    $table->timestamp('performed_at')->nullable();
    $table->text('report')->nullable();
    $table->foreignId('reported_by')->nullable()->constrained('users');
    $table->timestamp('reported_at')->nullable();
    $table->json('image_urls')->nullable();
    $table->timestamps();

    $table->index(['encounter_id', 'status']);
});
```

---

## Phase 3 — Pharmacy Tables

### 35. `dispense_records`

> **NEW — Tracks actual dispensing from pharmacy**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `prescription_id` | `BIGINT UNSIGNED` | No | — | FK → `prescriptions.id` |
| `prescription_item_id` | `BIGINT UNSIGNED` | No | — | FK → `prescription_items.id` |
| `pharmacy_outlet_id` | `BIGINT UNSIGNED` | No | — | FK → `pharmacy_outlets.id` |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` |
| `quantity_dispensed` | `INT` | No | — | Units dispensed |
| `batch_number` | `VARCHAR(100)` | Yes | `NULL` | Batch from which dispensed |
| `dispensed_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (pharmacist) |
| `verified_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` (verifying pharmacist) |
| `patient_counselled` | `BOOLEAN` | No | `false` | Patient counseling recorded |
| `notes` | `TEXT` | Yes | `NULL` | Dispensing notes |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

```php
Schema::create('dispense_records', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('prescription_id')->constrained();
    $table->foreignId('prescription_item_id')->constrained();
    $table->foreignId('pharmacy_outlet_id')->constrained();
    $table->foreignId('product_id')->constrained();
    $table->integer('quantity_dispensed');
    $table->string('batch_number', 100)->nullable();
    $table->foreignId('dispensed_by')->constrained('users');
    $table->foreignId('verified_by')->nullable()->constrained('users');
    $table->boolean('patient_counselled')->default(false);
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

---

## Phase 3 — Voice & AI Tables

### 36. `voice_transcriptions`

> Defined in PRD. See Section 3.7.5.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | |
| `uuid` | `UUID` | No | — | `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `encounter_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `encounters.id` |
| `context` | `VARCHAR(100)` | Yes | `NULL` | e.g., `soap_subjective`, `nursing_note` |
| `transcribed_text` | `TEXT` | No | — | Transcription output |
| `audio_duration_seconds` | `INT UNSIGNED` | Yes | `NULL` | Duration of audio |
| `provider` | `VARCHAR(20)` | No | — | `local` or `openai` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`

---

### 37. `ai_diagnostic_logs`

> Defined in PRD. See Section 3.9.6. Full schema documented there.

**Traits:** `BelongsToFacility`, `HasUuid`

---

## Phase 3 — ICD-11 Tables

### 38. `icd11_codes_cache`

> Defined in PRD. See Section 3.8.4. Not tenant-scoped (global reference data).

**Traits:** `Searchable` (no `BelongsToFacility`)

---

## Phase 4 — Inpatient Tables

### 39. `wards`

> **NEW — Ward management for inpatient module**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `department_id` | `BIGINT UNSIGNED` | No | — | FK → `departments.id` |
| `name` | `VARCHAR(100)` | No | — | Ward name (e.g., "Male Medical Ward") |
| `code` | `VARCHAR(20)` | No | — | Short code |
| `ward_type` | `ENUM('general','private','semi_private','icu','nicu','maternity','pediatric','isolation','emergency')` | No | — | Ward category |
| `floor` | `VARCHAR(20)` | Yes | `NULL` | Building floor |
| `capacity` | `INT` | No | `0` | Total bed capacity |
| `head_nurse_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `is_active` | `BOOLEAN` | No | `true` | Active status |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`

```php
Schema::create('wards', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('department_id')->constrained();
    $table->string('name', 100);
    $table->string('code', 20);
    $table->enum('ward_type', ['general', 'private', 'semi_private', 'icu', 'nicu', 'maternity', 'pediatric', 'isolation', 'emergency']);
    $table->string('floor', 20)->nullable();
    $table->integer('capacity')->default(0);
    $table->foreignId('head_nurse_id')->nullable()->constrained('users');
    $table->boolean('is_active')->default(true);
    $table->timestamps();

    $table->unique(['facility_id', 'code']);
});
```

---

### 40. `beds`

> **NEW — Referenced as FK from `encounters.bed_id`**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `ward_id` | `BIGINT UNSIGNED` | No | — | FK → `wards.id` |
| `bed_number` | `VARCHAR(20)` | No | — | e.g., "B-101" |
| `bed_type` | `ENUM('standard','electric','icu','crib','stretcher','bassinet')` | No | `standard` | |
| `status` | `ENUM('available','occupied','reserved','maintenance','contaminated')` | No | `available` | |
| `daily_rate` | `DECIMAL(10,2)` | No | `0.00` | Bed charge per day (₦) |
| `is_active` | `BOOLEAN` | No | `true` | Active for use |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`

```php
Schema::create('beds', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('ward_id')->constrained()->cascadeOnDelete();
    $table->string('bed_number', 20);
    $table->enum('bed_type', ['standard', 'electric', 'icu', 'crib', 'stretcher', 'bassinet'])->default('standard');
    $table->enum('status', ['available', 'occupied', 'reserved', 'maintenance', 'contaminated'])->default('available');
    $table->decimal('daily_rate', 10, 2)->default(0);
    $table->boolean('is_active')->default(true);
    $table->timestamps();

    $table->unique(['ward_id', 'bed_number']);
});
```

---

### 41. `admissions`

> **NEW — Referenced by NetworkAggregationService for bed occupancy queries**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `bed_id` | `BIGINT UNSIGNED` | No | — | FK → `beds.id` |
| `ward_id` | `BIGINT UNSIGNED` | No | — | FK → `wards.id` |
| `admitted_at` | `TIMESTAMP` | No | — | Admission timestamp |
| `admitted_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `admitting_diagnosis` | `VARCHAR(500)` | Yes | `NULL` | Reason for admission |
| `discharged_at` | `TIMESTAMP` | Yes | `NULL` | Discharge timestamp |
| `discharged_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `discharge_type` | `ENUM('regular','against_advice','transfer','death','absconded')` | Yes | `NULL` | How discharged |
| `discharge_notes` | `TEXT` | Yes | `NULL` | Discharge summary |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

```php
Schema::create('admissions', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('encounter_id')->constrained();
    $table->foreignId('patient_id')->constrained();
    $table->foreignId('bed_id')->constrained();
    $table->foreignId('ward_id')->constrained();
    $table->timestamp('admitted_at');
    $table->foreignId('admitted_by')->constrained('users');
    $table->string('admitting_diagnosis', 500)->nullable();
    $table->timestamp('discharged_at')->nullable();
    $table->foreignId('discharged_by')->nullable()->constrained('users');
    $table->enum('discharge_type', ['regular', 'against_advice', 'transfer', 'death', 'absconded'])->nullable();
    $table->text('discharge_notes')->nullable();
    $table->timestamps();

    $table->index(['facility_id', 'discharged_at']);
});
```

---

### 42. `nursing_notes`

> **NEW — Ward nursing documentation**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `admission_id` | `BIGINT UNSIGNED` | No | — | FK → `admissions.id` |
| `encounter_id` | `BIGINT UNSIGNED` | No | — | FK → `encounters.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `note_type` | `ENUM('assessment','intervention','evaluation','handover','medication_admin','incident')` | No | — | |
| `content` | `TEXT` | No | — | Note content (voice-enabled) |
| `shift` | `ENUM('morning','afternoon','night')` | Yes | `NULL` | Shift period |
| `authored_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (nurse) |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

```php
Schema::create('nursing_notes', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('admission_id')->constrained()->cascadeOnDelete();
    $table->foreignId('encounter_id')->constrained();
    $table->foreignId('patient_id')->constrained();
    $table->enum('note_type', ['assessment', 'intervention', 'evaluation', 'handover', 'medication_admin', 'incident']);
    $table->text('content');
    $table->enum('shift', ['morning', 'afternoon', 'night'])->nullable();
    $table->foreignId('authored_by')->constrained('users');
    $table->timestamps();

    $table->index(['admission_id', 'created_at']);
});
```

---

## Phase 5 — Insurance Tables

### 43. `insurance_partners`

> **NEW — Referenced as FK from `patients.insurance_partner_id` and `invoices.insurance_partner_id`**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `name` | `VARCHAR(200)` | No | — | HMO/NHIS partner name |
| `code` | `VARCHAR(50)` | Yes | `NULL` | Partner code |
| `partner_type` | `ENUM('nhis','hmo','private','corporate','government')` | No | — | |
| `coverage_percentage` | `DECIMAL(5,2)` | No | `100.00` | Default coverage % |
| `contact_name` | `VARCHAR(150)` | Yes | `NULL` | Contact person |
| `contact_phone` | `VARCHAR(20)` | Yes | `NULL` | Phone |
| `contact_email` | `VARCHAR(255)` | Yes | `NULL` | Email |
| `address` | `TEXT` | Yes | `NULL` | Address |
| `is_active` | `BOOLEAN` | No | `true` | Active for billing |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`

```php
Schema::create('insurance_partners', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->string('name', 200);
    $table->string('code', 50)->nullable();
    $table->enum('partner_type', ['nhis', 'hmo', 'private', 'corporate', 'government']);
    $table->decimal('coverage_percentage', 5, 2)->default(100);
    $table->string('contact_name', 150)->nullable();
    $table->string('contact_phone', 20)->nullable();
    $table->string('contact_email', 255)->nullable();
    $table->text('address')->nullable();
    $table->boolean('is_active')->default(true);
    $table->timestamps();
});
```

---

### 44. `insurance_claims`

> **NEW — Insurance claim tracking**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `insurance_partner_id` | `BIGINT UNSIGNED` | No | — | FK → `insurance_partners.id` |
| `invoice_id` | `BIGINT UNSIGNED` | No | — | FK → `invoices.id` |
| `patient_id` | `BIGINT UNSIGNED` | No | — | FK → `patients.id` |
| `claim_number` | `VARCHAR(50)` | No | — | Claim reference |
| `claim_amount` | `DECIMAL(15,2)` | No | — | Amount claimed |
| `approved_amount` | `DECIMAL(15,2)` | Yes | `NULL` | Amount approved by HMO |
| `status` | `ENUM('draft','submitted','under_review','approved','partially_approved','rejected','settled')` | No | `draft` | Claim lifecycle |
| `submitted_at` | `TIMESTAMP` | Yes | `NULL` | Submission timestamp |
| `responded_at` | `TIMESTAMP` | Yes | `NULL` | HMO response timestamp |
| `settled_at` | `TIMESTAMP` | Yes | `NULL` | Payment received timestamp |
| `rejection_reason` | `TEXT` | Yes | `NULL` | If rejected |
| `notes` | `TEXT` | Yes | `NULL` | Internal notes |
| `created_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

```php
Schema::create('insurance_claims', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('insurance_partner_id')->constrained();
    $table->foreignId('invoice_id')->constrained();
    $table->foreignId('patient_id')->constrained();
    $table->string('claim_number', 50);
    $table->decimal('claim_amount', 15, 2);
    $table->decimal('approved_amount', 15, 2)->nullable();
    $table->enum('status', ['draft', 'submitted', 'under_review', 'approved', 'partially_approved', 'rejected', 'settled'])->default('draft');
    $table->timestamp('submitted_at')->nullable();
    $table->timestamp('responded_at')->nullable();
    $table->timestamp('settled_at')->nullable();
    $table->text('rejection_reason')->nullable();
    $table->text('notes')->nullable();
    $table->foreignId('created_by')->constrained('users');
    $table->timestamps();

    $table->unique(['facility_id', 'claim_number']);
    $table->index(['status', 'created_at']);
});
```

---

### 45. `insurance_tariffs`

> **NEW — Service pricing per insurance partner**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `insurance_partner_id` | `BIGINT UNSIGNED` | No | — | FK → `insurance_partners.id` |
| `product_id` | `BIGINT UNSIGNED` | No | — | FK → `products.id` |
| `tariff_amount` | `DECIMAL(12,2)` | No | — | Agreed price with this HMO |
| `is_active` | `BOOLEAN` | No | `true` | Active tariff |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

```php
Schema::create('insurance_tariffs', function (Blueprint $table) {
    $table->id();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('insurance_partner_id')->constrained()->cascadeOnDelete();
    $table->foreignId('product_id')->constrained();
    $table->decimal('tariff_amount', 12, 2);
    $table->boolean('is_active')->default(true);
    $table->timestamps();

    $table->unique(['insurance_partner_id', 'product_id']);
});
```

---

## Phase 6 — HR Tables

### 46. `staff_profiles`

> **NEW — Extended staff information beyond the `users` table**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id`, `UNIQUE` |
| `employee_number` | `VARCHAR(50)` | No | — | Staff ID number |
| `date_of_birth` | `DATE` | Yes | `NULL` | DOB |
| `gender` | `ENUM('male','female','other')` | Yes | `NULL` | Gender |
| `marital_status` | `ENUM('single','married','divorced','widowed')` | Yes | `NULL` | |
| `address` | `TEXT` | Yes | `NULL` | Residential address |
| `nok_name` | `VARCHAR(150)` | Yes | `NULL` | Next of kin name |
| `nok_phone` | `VARCHAR(20)` | Yes | `NULL` | NOK phone |
| `nok_relationship` | `VARCHAR(50)` | Yes | `NULL` | Relationship |
| `qualification` | `VARCHAR(255)` | Yes | `NULL` | Highest qualification |
| `license_number` | `VARCHAR(100)` | Yes | `NULL` | Professional license |
| `license_expiry` | `DATE` | Yes | `NULL` | License expiration |
| `hire_date` | `DATE` | Yes | `NULL` | Employment start date |
| `bank_name` | `VARCHAR(100)` | Yes | `NULL` | Salary bank |
| `bank_account_number` | `VARCHAR(20)` | Yes | `NULL` | Account number |
| `basic_salary` | `DECIMAL(12,2)` | Yes | `NULL` | Monthly basic (₦) |
| `is_active` | `BOOLEAN` | No | `true` | Employment status |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `Auditable`

```php
Schema::create('staff_profiles', function (Blueprint $table) {
    $table->id();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
    $table->string('employee_number', 50);
    $table->date('date_of_birth')->nullable();
    $table->enum('gender', ['male', 'female', 'other'])->nullable();
    $table->enum('marital_status', ['single', 'married', 'divorced', 'widowed'])->nullable();
    $table->text('address')->nullable();
    $table->string('nok_name', 150)->nullable();
    $table->string('nok_phone', 20)->nullable();
    $table->string('nok_relationship', 50)->nullable();
    $table->string('qualification', 255)->nullable();
    $table->string('license_number', 100)->nullable();
    $table->date('license_expiry')->nullable();
    $table->date('hire_date')->nullable();
    $table->string('bank_name', 100)->nullable();
    $table->string('bank_account_number', 20)->nullable();
    $table->decimal('basic_salary', 12, 2)->nullable();
    $table->boolean('is_active')->default(true);
    $table->timestamps();

    $table->unique(['facility_id', 'employee_number']);
});
```

---

### 47. `attendance_records`

> **NEW — Staff attendance tracking**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `date` | `DATE` | No | — | Attendance date |
| `clock_in` | `TIMESTAMP` | Yes | `NULL` | Clock in time |
| `clock_out` | `TIMESTAMP` | Yes | `NULL` | Clock out time |
| `status` | `ENUM('present','absent','late','half_day','on_leave','holiday')` | No | `present` | |
| `notes` | `TEXT` | Yes | `NULL` | Remarks |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

**Indexes:** `(user_id, date)` UNIQUE

```php
Schema::create('attendance_records', function (Blueprint $table) {
    $table->id();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained();
    $table->date('date');
    $table->timestamp('clock_in')->nullable();
    $table->timestamp('clock_out')->nullable();
    $table->enum('status', ['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday'])->default('present');
    $table->text('notes')->nullable();
    $table->timestamps();

    $table->unique(['user_id', 'date']);
});
```

---

### 48. `leave_requests`

> **NEW — Staff leave management**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `leave_type` | `ENUM('annual','sick','maternity','paternity','compassionate','study','unpaid')` | No | — | |
| `start_date` | `DATE` | No | — | Leave start |
| `end_date` | `DATE` | No | — | Leave end |
| `days_requested` | `INT` | No | — | Total days |
| `reason` | `TEXT` | Yes | `NULL` | Leave reason |
| `status` | `ENUM('pending','approved','rejected','cancelled')` | No | `pending` | |
| `approved_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `approved_at` | `TIMESTAMP` | Yes | `NULL` | Approval time |
| `rejection_reason` | `TEXT` | Yes | `NULL` | If rejected |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`

```php
Schema::create('leave_requests', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained();
    $table->enum('leave_type', ['annual', 'sick', 'maternity', 'paternity', 'compassionate', 'study', 'unpaid']);
    $table->date('start_date');
    $table->date('end_date');
    $table->integer('days_requested');
    $table->text('reason')->nullable();
    $table->enum('status', ['pending', 'approved', 'rejected', 'cancelled'])->default('pending');
    $table->foreignId('approved_by')->nullable()->constrained('users');
    $table->timestamp('approved_at')->nullable();
    $table->text('rejection_reason')->nullable();
    $table->timestamps();

    $table->index(['user_id', 'status']);
});
```

---

### 49. `shift_schedules`

> **NEW — Staff shift scheduling**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `department_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `departments.id` |
| `ward_id` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `wards.id` |
| `date` | `DATE` | No | — | Shift date |
| `shift` | `ENUM('morning','afternoon','night')` | No | — | Shift type |
| `start_time` | `TIME` | No | — | Shift start |
| `end_time` | `TIME` | No | — | Shift end |
| `created_by` | `BIGINT UNSIGNED` | No | — | FK → `users.id` (scheduler) |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`

```php
Schema::create('shift_schedules', function (Blueprint $table) {
    $table->id();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained();
    $table->foreignId('department_id')->nullable()->constrained();
    $table->foreignId('ward_id')->nullable()->constrained();
    $table->date('date');
    $table->enum('shift', ['morning', 'afternoon', 'night']);
    $table->time('start_time');
    $table->time('end_time');
    $table->foreignId('created_by')->constrained('users');
    $table->timestamps();

    $table->unique(['user_id', 'date', 'shift']);
});
```

---

### 50. `payroll_records`

> **NEW — Monthly payroll processing**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `BIGINT UNSIGNED AI PK` | No | — | Internal ID |
| `uuid` | `UUID` | No | — | Public identifier, `UNIQUE` |
| `facility_id` | `BIGINT UNSIGNED` | No | — | FK → `facilities.id` |
| `user_id` | `BIGINT UNSIGNED` | No | — | FK → `users.id` |
| `month` | `TINYINT UNSIGNED` | No | — | Month (1-12) |
| `year` | `SMALLINT UNSIGNED` | No | — | Year |
| `basic_salary` | `DECIMAL(12,2)` | No | — | Base pay |
| `allowances` | `DECIMAL(12,2)` | No | `0.00` | Total allowances |
| `deductions` | `DECIMAL(12,2)` | No | `0.00` | Total deductions |
| `tax` | `DECIMAL(12,2)` | No | `0.00` | PAYE tax |
| `pension` | `DECIMAL(12,2)` | No | `0.00` | Pension contribution |
| `net_pay` | `DECIMAL(12,2)` | No | — | Take-home pay |
| `status` | `ENUM('draft','approved','paid')` | No | `draft` | |
| `paid_at` | `TIMESTAMP` | Yes | `NULL` | Payment date |
| `approved_by` | `BIGINT UNSIGNED` | Yes | `NULL` | FK → `users.id` |
| `created_at` | `TIMESTAMP` | Yes | — | — |
| `updated_at` | `TIMESTAMP` | Yes | — | — |

**Traits:** `BelongsToFacility`, `HasUuid`, `Auditable`

```php
Schema::create('payroll_records', function (Blueprint $table) {
    $table->id();
    $table->uuid('uuid')->unique();
    $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
    $table->foreignId('user_id')->constrained();
    $table->unsignedTinyInteger('month');
    $table->unsignedSmallInteger('year');
    $table->decimal('basic_salary', 12, 2);
    $table->decimal('allowances', 12, 2)->default(0);
    $table->decimal('deductions', 12, 2)->default(0);
    $table->decimal('tax', 12, 2)->default(0);
    $table->decimal('pension', 12, 2)->default(0);
    $table->decimal('net_pay', 12, 2);
    $table->enum('status', ['draft', 'approved', 'paid'])->default('draft');
    $table->timestamp('paid_at')->nullable();
    $table->foreignId('approved_by')->nullable()->constrained('users');
    $table->timestamps();

    $table->unique(['user_id', 'month', 'year']);
});
```

---

## Federation Tables

### 51. `networks`

> Defined in PRD Section 3.10.1. See full migration there.

---

### 52. `network_user` (Pivot)

> Defined in PRD Section 3.10.1.

---

### 53. `network_data_sharing_consents`

> Defined in PRD Section 3.10.1.

---

### 54. `network_referrals`

> Defined in PRD Section 3.10.1.

---

## UX Efficiency Tables

### 55-62. User Favorites & Templates

> All defined in PRD Clinical Workflow Optimization section. Includes:
> 55. `user_favorites`
> 56. `drug_defaults`
> 57. `clinical_templates`
> 58. `lab_panels`
> 59. `lab_panel_items`
> 60. `treatment_protocols`
> 61. `protocol_items`
> 62. `user_recent_items`

---

## Archive Tables

### 63. `encounters_archive`

> Mirrors `encounters` table structure exactly. Populated by `data:archive` artisan command.

### 64. `invoices_archive`

> Mirrors `invoices` table structure exactly.

### 65. `audit_logs_archive`

> Mirrors `audit_logs` table structure exactly. Archived at 6-month threshold.

---

## Laravel System Tables

### 66. `notifications` (Laravel Database Notifications)

| Column | Type | Description |
|--------|------|-------------|
| `id` | `UUID PK` | Notification ID |
| `type` | `VARCHAR(255)` | Notification class |
| `notifiable_type` | `VARCHAR(255)` | Polymorphic type |
| `notifiable_id` | `BIGINT UNSIGNED` | Polymorphic ID |
| `data` | `TEXT` | JSON notification data |
| `read_at` | `TIMESTAMP NULL` | Read timestamp |
| `created_at` | `TIMESTAMP` | — |
| `updated_at` | `TIMESTAMP` | — |

### 67. `jobs` / `failed_jobs` (Laravel Queue)

> Standard Laravel queue tables for Horizon/Redis queue workers.

### 68. `cache` (Laravel Cache — if using database driver)

> Standard Laravel cache table. Not used if Redis is the cache driver (recommended).

---

## Entity Relationship Diagram

```
                                    ┌──────────────┐
                                    │   networks   │
                                    └──────┬───────┘
                                           │ 1:N
                          ┌────────────────┤
                          │                │
                   ┌──────▼───────┐  ┌─────▼──────────┐
                   │ network_user │  │   facilities    │◄── Tenant anchor
                   └──────────────┘  └───┬──┬──┬───┬──┘
                                         │  │  │   │
           ┌────────────────────────────┘  │  │   └──────────────────┐
           │                               │  │                      │
    ┌──────▼──────┐              ┌─────────▼──▼──┐           ┌───────▼───────┐
    │ departments │              │    users       │           │   products    │
    └──────┬──────┘              └───┬──┬─────┬──┘           └────┬──┬──────┘
           │                        │  │     │                    │  │
           │                 ┌──────┘  │  role_user         ┌────┘  │
           │                 │         │                    │       │
    ┌──────▼──────┐   ┌──────▼──────┐         ┌────────────▼───┐   │
    │   wards     │   │  patients   │         │   inventory    │   │
    └──────┬──────┘   └───┬──┬──┬──┘         └────────────────┘   │
           │              │  │  │                                  │
    ┌──────▼──────┐       │  │  │   ┌──────────────────────────────┘
    │    beds     │       │  │  │   │
    └─────────────┘       │  │  │   │
                          │  │  │   │
                   ┌──────▼──▼──▼───▼──┐
                   │    encounters     │
                   └──┬──┬──┬──┬──┬───┘
                      │  │  │  │  │
         ┌────────────┘  │  │  │  └────────────┐
         │               │  │  │               │
  ┌──────▼──────┐ ┌──────▼──┐ ┌▼───────┐ ┌────▼──────────┐
  │ vital_signs │ │clinical │ │prescr- │ │  lab_orders   │
  └─────────────┘ │_notes   │ │iptions │ └───┬───────────┘
                  └─────────┘ └──┬─────┘     │
                                 │      ┌────▼───────────┐
                          ┌──────▼────┐ │  lab_results   │
                          │presc_items│ └────────────────┘
                          └──────┬────┘
                                 │
                          ┌──────▼──────────┐
                          │dispense_records │
                          └─────────────────┘

  ┌────────────────┐    ┌────────────────┐    ┌──────────────────┐
  │   invoices     │    │insurance_claims│    │ ai_diagnostic    │
  │   ├─items      │    └────────────────┘    │ _logs            │
  │   └─payments   │                          └──────────────────┘
  └────────────────┘
```

---

## Migration Execution Order

Migrations must run in this order to satisfy foreign key constraints:

```
1.  networks                          (no FK dependencies)
2.  facilities                        (FK: networks)
3.  departments                       (FK: facilities, users*)
4.  users                             (FK: facilities, departments, pharmacy_outlets*)
5.  role_user                         (FK: users, facilities, departments)
6.  password_reset_tokens             (no FK)
7.  sessions                          (FK: users)
8.  personal_access_tokens            (polymorphic — no FK)
9.  network_user                      (FK: networks, users)
10. insurance_partners                (FK: facilities)
11. patients                          (FK: facilities, insurance_partners, users)
12. patient_allergies                 (FK: facilities, patients, users)
13. patient_chronic_conditions        (FK: facilities, patients, users)
14. patient_medications               (FK: facilities, patients, users)
15. product_categories                (FK: facilities, self-ref)
16. products                          (FK: facilities, departments, product_categories)
17. pharmacy_outlets                  (FK: facilities, users)
18. inventory                         (FK: products, facilities, pharmacy_outlets)
19. stock_movements                   (FK: facilities, products, pharmacy_outlets, users)
20. wards                             (FK: facilities, departments, users)
21. beds                              (FK: facilities, wards)
22. encounters                        (FK: facilities, patients, departments, users, beds)
23. encounter_diagnoses               (FK: encounters, users)
24. vital_signs                       (FK: facilities, encounters, patients, users)
25. clinical_notes                    (FK: facilities, encounters, users, self-ref)
26. prescriptions                     (FK: facilities, encounters, patients, users)
27. prescription_items                (FK: prescriptions, products)
28. lab_orders                        (FK: facilities, encounters, patients, users)
29. lab_order_items                   (FK: lab_orders, products)
30. lab_results                       (FK: facilities, lab_orders, lab_order_items, users)
31. radiology_orders                  (FK: facilities, encounters, patients, products, users)
32. dispense_records                  (FK: facilities, prescriptions, prescription_items,
                                          pharmacy_outlets, products, users)
33. admissions                        (FK: facilities, encounters, patients, beds, wards, users)
34. nursing_notes                     (FK: facilities, admissions, encounters, patients, users)
35. invoices                          (FK: facilities, patients, departments, encounters,
                                          insurance_partners, users)
36. invoice_items                     (FK: invoices, products, departments)
37. payments                          (FK: facilities, invoices, users)
38. fee_schedules                     (FK: facilities, products, departments,
                                          insurance_partners, users)
39. billing_settings                  (FK: facilities, departments)
40. insurance_claims                  (FK: facilities, insurance_partners, invoices, patients, users)
41. insurance_tariffs                 (FK: facilities, insurance_partners, products)
42. digital_signatures                (FK: facilities, users)
43. consent_records                   (FK: facilities, patients, encounters, digital_signatures, users)
44. audit_logs                        (FK: facilities, users)
45. voice_transcriptions              (FK: facilities, users, encounters)
46. ai_diagnostic_logs                (FK: facilities, encounters, patients, users)
47. icd11_codes_cache                 (no FK — global reference data)
48. network_data_sharing_consents     (FK: networks, patients, facilities, users)
49. network_referrals                 (FK: networks, patients, facilities, users)
50. queue_entries                     (FK: facilities, patients, departments, users, invoices)
51. queue_configs                     (FK: facilities, departments)
50. user_favorites                    (FK: users, facilities)
51. drug_defaults                     (FK: facilities, products)
52. clinical_templates                (FK: facilities, users)
53. lab_panels                        (FK: facilities)
54. lab_panel_items                   (FK: lab_panels, products)
55. treatment_protocols               (FK: facilities, users)
56. protocol_items                    (FK: treatment_protocols, products)
57. user_recent_items                 (FK: users, facilities)
58. staff_profiles                    (FK: facilities, users)
59. attendance_records                (FK: facilities, users)
60. leave_requests                    (FK: facilities, users)
61. shift_schedules                   (FK: facilities, users, departments, wards)
62. payroll_records                   (FK: facilities, users)
63. encounters_archive                (mirror of encounters)
64. invoices_archive                  (mirror of invoices)
65. audit_logs_archive                (mirror of audit_logs)
66. notifications                     (Laravel — polymorphic)
```

*Note: `*` indicates circular FK dependency resolved by making the FK nullable and adding it via a separate `ALTER TABLE` after both tables exist, or by using `nullable()->constrained()`.*

---

## Summary of What Was Missing from the PRD

The following tables were **referenced in code** (model relationships, services, archival commands, aggregation queries) but **lacked migration definitions** in the PRD:

| # | Table | Where Referenced | Status |
|---|-------|------------------|--------|
| 1 | `encounters` | Encounter model, archival, federation aggregation | **Now defined** |
| 2 | `vital_signs` | `$encounter->vitalSigns()`, AI DiagnosticRequest | **Now defined** |
| 3 | `clinical_notes` | `$encounter->clinicalNotes()`, SOAP editor | **Now defined** |
| 4 | `prescriptions` | `$encounter->prescriptions()`, protocol code | **Now defined** |
| 5 | `prescription_items` | Protocol application, dispensing workflow | **Now defined** |
| 6 | `encounter_diagnoses` | ICD-11 DiagnosisSelector component | **Now defined** |
| 7 | `lab_orders` | `$encounter->labOrders()`, LabResultReady notification | **Now defined** |
| 8 | `lab_order_items` | Lab panel ordering workflow | **Now defined** |
| 9 | `lab_results` | AI DiagnosticRequest, `$labOrders->results` | **Now defined** |
| 10 | `radiology_orders` | Radiology module, encounter relationships | **Now defined** |
| 11 | `dispense_records` | Pharmacy dispensing workflow | **Now defined** |
| 12 | `wards` | Inpatient module, bed management | **Now defined** |
| 13 | `beds` | `encounters.bed_id` FK, bed occupancy dashboard | **Now defined** |
| 14 | `admissions` | Federation `NetworkAggregationService`, bed occupancy | **Now defined** |
| 15 | `nursing_notes` | Inpatient nursing module, voice-enabled | **Now defined** |
| 16 | `insurance_partners` | `patients.insurance_partner_id` FK, `invoices.insurance_partner_id` FK | **Now defined** |
| 17 | `insurance_claims` | Insurance claims workflow (Phase 5) | **Now defined** |
| 18 | `insurance_tariffs` | HMO-specific pricing | **Now defined** |
| 19 | `patient_allergies` | AI DiagnosticRequest: `$patient->allergies` | **Now defined** |
| 20 | `patient_chronic_conditions` | AI DiagnosticRequest: `$patient->chronicConditions` | **Now defined** |
| 21 | `patient_medications` | AI DiagnosticRequest: `$patient->medications` | **Now defined** |
| 22 | `staff_profiles` | HR module, staff management | **Now defined** |
| 23 | `attendance_records` | HR module, attendance tracking | **Now defined** |
| 24 | `leave_requests` | HR module, leave management | **Now defined** |
| 25 | `shift_schedules` | HR module, shift scheduling | **Now defined** |
| 26 | `payroll_records` | HR module, payroll processing | **Now defined** |
| 27 | `personal_access_tokens` | Laravel Sanctum (API auth) | **Now defined** |
| 28 | `fee_schedules` | Billing module — configurable registration/consultation/service fees | **Now defined** |
| 29 | `billing_settings` | Billing module — per-department payment mode overrides | **Now defined** |

Additionally, the `facilities` table was missing `uuid` and `settings` columns that are implied by code patterns elsewhere. The `settings` JSON schema has been fully documented with billing configuration keys.

---

## Nigerian Revenue Cycle — Billing Flow Reference

> **This section documents the real-world Nigerian hospital billing flow** that the schema is designed to support.

### Patient Journey with Payment Gates

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                       NIGERIAN HOSPITAL BILLING FLOW                                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  NEW PATIENT                                                                         │
│  ┌────────────┐   💰  ┌────────────┐   💰  ┌────────────┐  ┌──────────┐              │
│  │ Registration│ ──→  │  Pay Folder │ ──→  │  Pay Consult│──│  See     │              │
│  │ (Create     │      │    Fee     │      │  Fee       │  │  Doctor  │              │
│  │  Patient)   │      │ (₦2,000)   │      │ (₦3,000)   │  │          │              │
│  └────────────┘      └────────────┘      └────────────┘  └──────────┘              │
│                                                               │                      │
│  RETURNING PATIENT                                            │                      │
│  ┌────────────┐   💰  ┌────────────┐                         │                      │
│  │  Check-in   │ ──→  │  Pay Consult│─────────────────────────┘                      │
│  │ (Scan Card) │      │  Fee       │                                                │
│  └────────────┘      └────────────┘                                                │
│                                                                                      │
│  AFTER CONSULTATION (Doctor Orders Services)                                        │
│  ┌────────────┐  💰  ┌────────────┐  ┌────────────┐  ┌────────────┐                │
│  │ Lab Order   │ ──→ │ Pay at     │──│ Lab Accepts│──│ Results    │                │
│  │ Created     │     │ Billing    │  │ & Runs Test│  │ Returned   │                │
│  └────────────┘     └────────────┘  └────────────┘  └────────────┘                │
│                                                                                      │
│  ┌────────────┐  💰  ┌────────────┐  ┌────────────┐                                │
│  │ Prescription│ ──→ │ Pay at     │──│ Pharmacy   │                                │
│  │ Written     │     │ Billing    │  │ Dispenses  │                                │
│  └────────────┘     └────────────┘  └────────────┘                                │
│                                                                                      │
│  ┌────────────┐  💰  ┌────────────┐  ┌────────────┐                                │
│  │ Radiology   │ ──→ │ Pay at     │──│ Imaging    │                                │
│  │ Order       │     │ Billing    │  │ Performed  │                                │
│  └────────────┘     └────────────┘  └────────────┘                                │
│                                                                                      │
│  💰 = PAYMENT GATE (configurable per facility — see billing.payment_mode)           │
│       In PREPAY mode: patient must pay before service proceeds                      │
│       In POSTPAY mode: charge added to patient balance, service proceeds            │
│       In HYBRID mode: per-department override (e.g., Emergency = postpay)           │
│                                                                                      │
│  INSURANCE PATIENTS: Payment gates bypassed → charges routed to insurance claim     │
│  EMERGENCY PATIENTS: Payment gates bypassed → billed after stabilization            │
│                                                                                      │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### Payment Mode Comparison

| Aspect | Prepay (Default) | Postpay (Credit) | Hybrid |
|--------|-----------------|-------------------|--------|
| **Registration** | Must pay folder fee first | Folder fee added to balance | Per facility settings |
| **Consultation** | Must pay consultation fee | Consultation fee added to balance | Per facility settings |
| **Lab/Radiology** | Must pay before lab accepts sample | Lab runs test, balance updated | Per department settings |
| **Pharmacy** | Must pay before drugs dispensed | Drugs dispensed, balance updated | Per department settings |
| **Patient Balance** | Usually ₦0 (always current) | Accumulates until settlement | Mixed |
| **Revenue Risk** | Low (always pre-collected) | Higher (credit/bad debt risk) | Medium |
| **Patient Experience** | Multiple billing queues | Smoother flow, one settlement | Flexible |
| **Common In** | Small clinics, private hospitals | Teaching hospitals, corporate facilities | Large multi-dept hospitals |
| **Credit Limit** | N/A | Configurable per facility | Per department |
| **Override** | Authorized staff can grant credit | N/A | Staff can switch individual patients |

---

*This schema document supplements the IHMS PRD v3.2. All new table definitions follow the conventions established in the PRD (tenant isolation, UUID public keys, audit trails, soft deletes).*
