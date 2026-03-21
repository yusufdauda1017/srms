# SRMS Complete Database Schema (Phase 1-10)

> **Multi-Tenant Database Architecture with Institution-Specific Modules**  
> **Two-tier design: Platform Database + Institution Databases**  
> **Complete physical and logical data isolation**  
> **PostgreSQL 16.x with Prisma ORM**

---

## Architecture Overview

SRMS uses a **two-database model** for complete tenant isolation:

```
┌────────────────────────────────────────┐
│     PLATFORM DATABASE                  │
│     (srms_platform)                    │
│                                        │
│  PHASE 1-4 (Foundation):               │
│  • institutions (all schools)          │
│  • subscriptions (billing)             │
│  • domains (subdomain/custom)          │
│  • platform_users (admin team)         │
│  • audit_logs (system events)          │
│  • settings (global config)            │
│  • roles_permissions (RBAC)            │
└────────────────────────────────────────┘
              │
              ├── Tenant Detection
              │   (Redis Cache)
              │
       ┌──────┼──────┬─────────┐
       │      │      │         │
       ▼      ▼      ▼         ▼
    gsu_db  fuk_db atbu_db  ... (N institutions)
    
    ┌───────────────────────────────┐
    │ GSU Tenant Database           │
    ├───────────────────────────────┤
    │ PHASE 5: Student Management   │
    │ • students                    │
    │ • student_profiles            │
    │ • student_audit_logs          │
    │                               │
    │ PHASE 6: Course Management    │
    │ • courses                     │
    │ • course_units                │
    │ • departments                 │
    │ • course_prerequisites        │
    │                               │
    │ PHASE 7: Fee Processing       │
    │ • fee_structures              │
    │ • fee_invoices                │
    │ • fee_exceptions              │
    │ • fee_policies                │
    │                               │
    │ PHASE 8: Enrollment & Reg     │
    │ • enrollment_periods          │
    │ • course_registrations        │
    │ • course_caps                 │
    │                               │
    │ PHASE 9: Grade Management     │
    │ • grades                      │
    │ • grade_policies              │
    │ • grade_disputes              │
    │ • transcripts                 │
    │                               │
    │ PHASE 10: Payment Gateway     │
    │ • payment_gateway_configs     │
    │ • payments                    │
    │ • payment_settlements         │
    └───────────────────────────────┘
    (isolated per institution)
```

---

## Platform Database Schema (`srms_platform`)

### Phase 1-4: Foundation Tables (5 weeks)

#### 1. **institutions** — Master list of schools

```sql
CREATE TABLE institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Basic Info
  name VARCHAR(255) NOT NULL UNIQUE,
  abbreviation VARCHAR(10) UNIQUE,
  description TEXT,
  
  -- Domain Info
  platform_subdomain VARCHAR(100) UNIQUE,  -- "gsu", "fuk"
  custom_domain VARCHAR(255) UNIQUE,       -- "portal.gsu.edu.ng"
  
  -- Database Info
  database_name VARCHAR(100) NOT NULL UNIQUE, -- "gsu_db", "fuk_db"
  database_host VARCHAR(255) DEFAULT 'localhost',
  database_port INTEGER DEFAULT 5432,
  database_user VARCHAR(100),
  
  -- Contact Info
  admin_email VARCHAR(255) NOT NULL,
  admin_phone VARCHAR(20),
  location VARCHAR(255),
  
  -- Subscription Info
  subscription_tier VARCHAR(50), -- "starter", "pro", "enterprise"
  subscription_status VARCHAR(50) DEFAULT 'active', -- "active", "suspended", "cancelled"
  subscription_start_date DATE,
  subscription_end_date DATE,
  max_students INTEGER,
  max_courses INTEGER,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  established_date DATE,
  logo_url VARCHAR(512),
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES platform_users(id),
  
  CONSTRAINT valid_domain CHECK (
    platform_subdomain IS NOT NULL OR custom_domain IS NOT NULL
  )
);

CREATE INDEX idx_institutions_subdomain ON institutions(platform_subdomain);
CREATE INDEX idx_institutions_custom_domain ON institutions(custom_domain);
CREATE INDEX idx_institutions_database_name ON institutions(database_name);
```

#### 2. **domains** — Subdomain and custom domain routing

```sql
CREATE TABLE domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  
  -- Domain Type
  domain_type VARCHAR(50) NOT NULL, -- "platform", "subdomain", "custom"
  domain_name VARCHAR(255) NOT NULL UNIQUE,
  
  -- Routing
  target_url VARCHAR(512),
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  verified_at TIMESTAMP,
  ssl_enabled BOOLEAN DEFAULT false,
  ssl_certificate_path VARCHAR(512),
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_domain_format CHECK (domain_name ~ '^[a-zA-Z0-9.-]+$')
);

CREATE INDEX idx_domains_institution_id ON domains(institution_id);
CREATE INDEX idx_domains_domain_name ON domains(domain_name);
```

#### 3. **subscriptions** — Billing and plan management

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  
  -- Plan Details
  plan_name VARCHAR(100) NOT NULL, -- "starter", "pro", "enterprise"
  plan_price DECIMAL(10, 2),
  billing_cycle VARCHAR(50), -- "monthly", "annual"
  
  -- Status
  status VARCHAR(50) DEFAULT 'active', -- "active", "past_due", "cancelled", "expired"
  
  -- Dates
  start_date DATE NOT NULL,
  end_date DATE,
  renewal_date DATE,
  
  -- Payment Info
  payment_method VARCHAR(50),
  auto_renewal BOOLEAN DEFAULT true,
  
  -- Features (JSON array of enabled features)
  features JSONB DEFAULT '{}',
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_dates CHECK (start_date <= end_date)
);

CREATE INDEX idx_subscriptions_institution_id ON subscriptions(institution_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
```

#### 4. **platform_users** — Super admin team

```sql
CREATE TABLE platform_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Basic Info
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(512) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  
  -- Role (for platform admin)
  role VARCHAR(50) DEFAULT 'viewer', -- "super_admin", "admin", "support", "viewer"
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  two_factor_enabled BOOLEAN DEFAULT false,
  
  -- Dates
  last_login_at TIMESTAMP,
  password_changed_at TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_email CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

CREATE INDEX idx_platform_users_email ON platform_users(email);
CREATE INDEX idx_platform_users_role ON platform_users(role);
```

#### 5. **audit_logs** — Cross-cutting audit trail

```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Context
  institution_id UUID,
  user_id UUID REFERENCES platform_users(id) ON DELETE SET NULL,
  
  -- Event Details
  action VARCHAR(100) NOT NULL, -- "CREATE", "UPDATE", "DELETE", "LOGIN", "LOGOUT"
  entity_type VARCHAR(100) NOT NULL, -- "institution", "user", "domain", "student", etc.
  entity_id VARCHAR(255),
  
  -- Before/After
  old_values JSONB,
  new_values JSONB,
  
  -- Request Info
  ip_address VARCHAR(45),
  user_agent TEXT,
  request_path VARCHAR(512),
  
  -- Status
  status VARCHAR(50) DEFAULT 'success', -- "success", "failure"
  error_message TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_action CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'VERIFY', 'UNLOCK'))
);

CREATE INDEX idx_audit_logs_institution_id ON audit_logs(institution_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
```

#### 6. **settings** — Global configuration

```sql
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
  
  -- Setting Key-Value
  setting_key VARCHAR(255) NOT NULL,
  setting_value JSONB,
  
  -- Type
  setting_type VARCHAR(50), -- "string", "integer", "boolean", "json"
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(institution_id, setting_key)
);

CREATE INDEX idx_settings_institution_id ON settings(institution_id);
CREATE INDEX idx_settings_key ON settings(setting_key);
```

#### 7. **roles_permissions** — Role-based access control

```sql
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
  
  -- Role Details
  role_name VARCHAR(100) NOT NULL,
  role_type VARCHAR(50), -- "platform", "institution-staff", "institution-student"
  description TEXT,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_custom BOOLEAN DEFAULT false,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(institution_id, role_name)
);

CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Permission Details
  permission_name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  module VARCHAR(100), -- "student", "course", "grade", "payment"
  action VARCHAR(50), -- "create", "read", "update", "delete"
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  
  UNIQUE(role_id, permission_id)
);

CREATE INDEX idx_roles_institution_id ON roles(institution_id);
CREATE INDEX idx_role_permissions_role_id ON role_permissions(role_id);
```

---

## Tenant Database Template Schema

Each institution gets an independent database with the following tables, which can be implemented in phases:

### Phase 5: Student Management Module

#### 1. **students** — Core student records

```sql
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL, -- Links to platform DB
  
  -- Identification
  enrollment_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., "GSU/2024/0001"
  pid VARCHAR(20) UNIQUE, -- Personal ID (national ID, passport)
  
  -- Personal Data
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  date_of_birth DATE,
  gender VARCHAR(20), -- "male", "female", "other"
  
  -- Address
  residential_address TEXT,
  residential_city VARCHAR(100),
  residential_country VARCHAR(100),
  
  -- Institution Info
  department_id UUID, -- References departments table
  level INTEGER, -- 100, 200, 300, 400
  admission_date DATE,
  
  -- Status
  enrollment_status VARCHAR(50) DEFAULT 'active', -- "active", "graduated", "suspended", "withdrawn"
  is_active BOOLEAN DEFAULT true,
  
  -- Photo & Documents
  profile_photo_url VARCHAR(512),
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID,
  
  CONSTRAINT valid_email CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
  CONSTRAINT valid_level CHECK (level IN (100, 200, 300, 400, 500))
);

CREATE INDEX idx_students_enrollment_number ON students(enrollment_number);
CREATE INDEX idx_students_institution_id ON students(institution_id);
CREATE INDEX idx_students_department_id ON students(department_id);
CREATE INDEX idx_students_level ON students(level);
CREATE INDEX idx_students_status ON students(enrollment_status);
```

#### 2. **student_profiles** — Extended student information

```sql
CREATE TABLE student_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  student_id UUID NOT NULL UNIQUE REFERENCES students(id) ON DELETE CASCADE,
  
  -- Guardian Info
  guardian_name VARCHAR(255),
  guardian_email VARCHAR(255),
  guardian_phone VARCHAR(20),
  guardian_relationship VARCHAR(50),
  
  -- Medical Info
  blood_group VARCHAR(5),
  allergies TEXT,
  medical_conditions TEXT,
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(20),
  
  -- Academic History (Previous)
  previous_institution VARCHAR(255),
  previous_qualification VARCHAR(255),
  previous_gpa DECIMAL(3, 2),
  
  -- Extracurricular Activities
  sports TEXT, -- JSON array
  clubs TEXT, -- JSON array
  awards TEXT, -- JSON array
  
  -- Additional Notes
  special_needs TEXT,
  scholarship_info TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_student_profiles_student_id ON student_profiles(student_id);
```

#### 3. **student_audit_logs** — Student record changes

```sql
CREATE TABLE student_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  user_id UUID, -- Who made the change
  
  -- Event Details
  action VARCHAR(50) NOT NULL, -- "CREATE", "UPDATE", "DELETE", "REGISTER", "GRADUATE"
  entity VARCHAR(100), -- "student", "profile", "enrollment"
  
  -- Data Changes
  old_values JSONB,
  new_values JSONB,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_student_audit_logs_student_id ON student_audit_logs(student_id);
CREATE INDEX idx_student_audit_logs_institution_id ON student_audit_logs(institution_id);
```

---

### Phase 6: Course Management Module

#### 1. **departments** — Academic departments

```sql
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  
  -- Department Details
  name VARCHAR(255) NOT NULL,
  abbreviation VARCHAR(20),
  description TEXT,
  hod_name VARCHAR(255), -- Head of Department
  hod_email VARCHAR(255),
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(institution_id, name)
);

CREATE INDEX idx_departments_institution_id ON departments(institution_id);
```

#### 2. **courses** — Course catalog

```sql
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  department_id UUID NOT NULL REFERENCES departments(id),
  
  -- Course Identification
  course_code VARCHAR(20) UNIQUE NOT NULL, -- "CS101", "MATH201"
  course_title VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Academic Details
  credit_units DECIMAL(3, 1) NOT NULL, -- e.g., 3.0, 4.0
  level INTEGER NOT NULL, -- 100, 200, 300, 400
  semester VARCHAR(20), -- "1", "2", "both"
  
  -- Classification
  course_type VARCHAR(50), -- "core", "elective", "remedial"
  is_practical BOOLEAN DEFAULT false,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_credit_units CHECK (credit_units > 0),
  CONSTRAINT valid_level CHECK (level IN (100, 200, 300, 400, 500))
);

CREATE INDEX idx_courses_institution_id ON courses(institution_id);
CREATE INDEX idx_courses_department_id ON courses(department_id);
CREATE INDEX idx_courses_course_code ON courses(course_code);
CREATE INDEX idx_courses_level ON courses(level);
```

#### 3. **course_units** — Lecture, practical, tutorial hours

```sql
CREATE TABLE course_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  
  -- Unit Type & Hours
  unit_type VARCHAR(50) NOT NULL, -- "lecture", "practical", "tutorial", "lab"
  hours_per_week DECIMAL(4, 1),
  total_weeks INTEGER,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_course_units_course_id ON course_units(course_id);
```

#### 4. **course_prerequisites** — Course dependencies

```sql
CREATE TABLE course_prerequisites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  prerequisite_course_id UUID NOT NULL REFERENCES courses(id),
  
  -- Minimum Grade Required (optional)
  min_grade_required VARCHAR(2), -- "C", "B", "A"
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  UNIQUE(course_id, prerequisite_course_id)
);

CREATE INDEX idx_course_prerequisites_course_id ON course_prerequisites(course_id);
```

---

### Phase 7: Fee Processing & Billing Module

#### 1. **fee_structures** — Institutional fee schedules

```sql
CREATE TABLE fee_structures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  department_id UUID REFERENCES departments(id),
  
  -- Fee Details
  academic_year VARCHAR(9), -- "2024/2025"
  semester VARCHAR(20), -- "1", "2", "both"
  level INTEGER, -- 100, 200, 300, 400
  
  -- Fee Types & Amounts
  tuition_fee DECIMAL(12, 2) NOT NULL,
  acceptance_fee DECIMAL(12, 2) DEFAULT 0,
  facility_fee DECIMAL(12, 2) DEFAULT 0,
  registration_fee DECIMAL(12, 2) DEFAULT 0,
  exam_fee DECIMAL(12, 2) DEFAULT 0,
  other_fees DECIMAL(12, 2) DEFAULT 0,
  
  -- Total
  total_amount DECIMAL(12, 2) GENERATED ALWAYS AS 
    (tuition_fee + acceptance_fee + facility_fee + registration_fee + exam_fee + other_fees) STORED,
  
  -- Status & Dates
  is_active BOOLEAN DEFAULT true,
  effective_date DATE,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(institution_id, department_id, academic_year, semester, level)
);

CREATE INDEX idx_fee_structures_institution_id ON fee_structures(institution_id);
CREATE INDEX idx_fee_structures_department_id ON fee_structures(department_id);
CREATE INDEX idx_fee_structures_level ON fee_structures(level);
```

#### 2. **fee_invoices** — Student billing records

```sql
CREATE TABLE fee_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Invoice Details
  invoice_number VARCHAR(50) UNIQUE NOT NULL, -- "INV-2024-0001"
  academic_year VARCHAR(9),
  semester VARCHAR(20),
  
  -- Amounts
  principal_amount DECIMAL(12, 2) NOT NULL,
  discount_amount DECIMAL(12, 2) DEFAULT 0,
  amount_due DECIMAL(12, 2) NOT NULL,
  amount_paid DECIMAL(12, 2) DEFAULT 0,
  balance DECIMAL(12, 2) GENERATED ALWAYS AS (amount_due - amount_paid) STORED,
  
  -- Dates
  invoice_date DATE NOT NULL,
  due_date DATE NOT NULL,
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- "pending", "partial", "paid", "overdue", "cancelled"
  paid_date DATE,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_fee_invoices_institution_id ON fee_invoices(institution_id);
CREATE INDEX idx_fee_invoices_student_id ON fee_invoices(student_id);
CREATE INDEX idx_fee_invoices_invoice_number ON fee_invoices(invoice_number);
CREATE INDEX idx_fee_invoices_status ON fee_invoices(status);
```

#### 3. **fee_exceptions** — Scholarships, waivers, exemptions

```sql
CREATE TABLE fee_exceptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Exception Type
  exception_type VARCHAR(50) NOT NULL, -- "scholarship", "waiver", "exemption", "discount"
  reason VARCHAR(255),
  
  -- Amount & Status
  amount DECIMAL(12, 2) NOT NULL,
  percentage DECIMAL(5, 2), -- Percentage waiver
  status VARCHAR(50) DEFAULT 'active', -- "active", "expired", "cancelled"
  
  -- Dates
  effective_date DATE,
  expiry_date DATE,
  
  -- Approval
  approved_by UUID,
  approved_at TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_fee_exceptions_institution_id ON fee_exceptions(institution_id);
CREATE INDEX idx_fee_exceptions_student_id ON fee_exceptions(student_id);
```

#### 4. **fee_policies** — Institution fee rules

```sql
CREATE TABLE fee_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  
  -- Policy Details
  policy_name VARCHAR(255) NOT NULL,
  academic_year VARCHAR(9),
  
  -- Dates
  payment_deadline DATE,
  late_payment_date DATE,
  
  -- Late Fees
  late_fee_percentage DECIMAL(5, 2) DEFAULT 0, -- Monthly penalty %
  late_fee_amount DECIMAL(12, 2) DEFAULT 0, -- Fixed penalty
  
  -- Rules
  allow_installment BOOLEAN DEFAULT false,
  installment_count INTEGER DEFAULT 1,
  allow_late_payment BOOLEAN DEFAULT false,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(institution_id, academic_year)
);

CREATE INDEX idx_fee_policies_institution_id ON fee_policies(institution_id);
```

---

### Phase 8: Enrollment & Registration System

#### 1. **enrollment_periods** — Registration windows per institution

```sql
CREATE TABLE enrollment_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  
  -- Period Identification
  academic_year VARCHAR(9) NOT NULL, -- "2024/2025"
  semester VARCHAR(20) NOT NULL, -- "1", "2"
  
  -- Dates
  registration_open_date DATE NOT NULL,
  registration_close_date DATE NOT NULL,
  course_add_deadline DATE,
  course_drop_deadline DATE,
  
  -- Status
  status VARCHAR(50) DEFAULT 'planning', -- "planning", "open", "closed", "archived"
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(institution_id, academic_year, semester)
);

CREATE INDEX idx_enrollment_periods_institution_id ON enrollment_periods(institution_id);
```

#### 2. **course_registrations** — Student course selections

```sql
CREATE TABLE course_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id),
  enrollment_period_id UUID NOT NULL REFERENCES enrollment_periods(id),
  
  -- Registration Details
  registration_date DATE NOT NULL,
  grade VARCHAR(2), -- "A", "B", "C", "D", "F"
  gpa_points DECIMAL(3, 2),
  
  -- Status
  status VARCHAR(50) DEFAULT 'registered', -- "registered", "dropped", "completed", "audit"
  
  -- Dates
  dropped_date DATE,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(student_id, course_id, enrollment_period_id)
);

CREATE INDEX idx_course_registrations_institution_id ON course_registrations(institution_id);
CREATE INDEX idx_course_registrations_student_id ON course_registrations(student_id);
CREATE INDEX idx_course_registrations_course_id ON course_registrations(course_id);
CREATE INDEX idx_course_registrations_status ON course_registrations(status);
```

#### 3. **course_caps** — Course enrollment limits

```sql
CREATE TABLE course_caps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  enrollment_period_id UUID NOT NULL REFERENCES enrollment_periods(id),
  course_id UUID NOT NULL REFERENCES courses(id),
  
  -- Capacity
  max_students INTEGER NOT NULL,
  waitlist_enabled BOOLEAN DEFAULT false,
  max_waitlist INTEGER DEFAULT 10,
  
  -- Current Status (denormalized for performance)
  current_enrollment INTEGER DEFAULT 0,
  current_waitlist INTEGER DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(enrollment_period_id, course_id)
);

CREATE INDEX idx_course_caps_enrollment_period_id ON course_caps(enrollment_period_id);
CREATE INDEX idx_course_caps_course_id ON course_caps(course_id);
```

---

### Phase 9: Grade Entry & Management Module

#### 1. **grades** — Student course grades

```sql
CREATE TABLE grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id),
  enrollment_period_id UUID NOT NULL REFERENCES enrollment_periods(id),
  
  -- Score & Grade
  raw_score DECIMAL(5, 2), -- 0-100
  grade_letter VARCHAR(2), -- "A", "B", "C", "D", "F"
  gpa_points DECIMAL(3, 2), -- 4.0 scale
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- "pending", "submitted", "locked", "final"
  
  -- Entry Info
  entered_by UUID, -- Lecturer ID
  entered_date DATE,
  
  -- Dispute Info
  is_disputed BOOLEAN DEFAULT false,
  dispute_date DATE,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(student_id, course_id, enrollment_period_id)
);

CREATE INDEX idx_grades_institution_id ON grades(institution_id);
CREATE INDEX idx_grades_student_id ON grades(student_id);
CREATE INDEX idx_grades_course_id ON grades(course_id);
CREATE INDEX idx_grades_status ON grades(status);
```

#### 2. **grade_policies** — Institutional grade scales

```sql
CREATE TABLE grade_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  
  -- Policy Details
  policy_name VARCHAR(255) NOT NULL,
  academic_year VARCHAR(9),
  
  -- Grade Scale (JSON for flexibility)
  grade_scale JSONB NOT NULL DEFAULT '{
    "A": {"min": 90, "max": 100, "points": 4.0},
    "B": {"min": 80, "max": 89, "points": 3.0},
    "C": {"min": 70, "max": 79, "points": 2.0},
    "D": {"min": 60, "max": 69, "points": 1.0},
    "F": {"min": 0, "max": 59, "points": 0.0}
  }',
  
  -- GPA Calculation
  pass_grade VARCHAR(2) DEFAULT 'D', -- Minimum passing grade
  gpa_calculation_method VARCHAR(50) DEFAULT 'weighted', -- "weighted", "simple"
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(institution_id, academic_year)
);

CREATE INDEX idx_grade_policies_institution_id ON grade_policies(institution_id);
```

#### 3. **grade_disputes** — Grade challenge workflow

```sql
CREATE TABLE grade_disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  grade_id UUID NOT NULL REFERENCES grades(id),
  
  -- Dispute Details
  reason TEXT NOT NULL,
  evidence_url VARCHAR(512),
  
  -- Status & Resolution
  status VARCHAR(50) DEFAULT 'pending', -- "pending", "reviewing", "approved", "rejected", "resolved"
  
  -- Dates
  submitted_date DATE,
  resolved_date DATE,
  
  -- Resolution
  resolved_by UUID, -- Admin/Lecturer ID
  resolution_notes TEXT,
  new_grade VARCHAR(2),
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_grade_disputes_institution_id ON grade_disputes(institution_id);
CREATE INDEX idx_grade_disputes_student_id ON grade_disputes(student_id);
CREATE INDEX idx_grade_disputes_status ON grade_disputes(status);
```

#### 4. **transcripts** — Student academic records

```sql
CREATE TABLE transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Transcript Details
  transcript_date DATE NOT NULL,
  cumulative_gpa DECIMAL(3, 2),
  total_credits DECIMAL(6, 1),
  
  -- Academic Standing
  academic_standing VARCHAR(50), -- "good", "warning", "probation", "suspended"
  
  -- Content (JSON for flexibility)
  transcript_data JSONB, -- Array of semesters with courses and grades
  
  -- Signature & Verification
  signature_required BOOLEAN DEFAULT true,
  signed_by UUID, -- Registrar
  signed_date DATE,
  official_seal_applied BOOLEAN DEFAULT false,
  
  -- Document
  pdf_url VARCHAR(512),
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_transcripts_institution_id ON transcripts(institution_id);
CREATE INDEX idx_transcripts_student_id ON transcripts(student_id);
```

---

### Phase 10: Payment Gateway Integration

#### 1. **payment_gateway_configs** — Payment provider settings per institution

```sql
CREATE TABLE payment_gateway_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL UNIQUE REFERENCES institutions(id),
  
  -- Provider Details
  provider_name VARCHAR(100) NOT NULL, -- "paystack", "flutterwave", "stripe"
  provider_type VARCHAR(50), -- "payment", "wallet", "mobile_money"
  
  -- Credentials (encrypted)
  public_key VARCHAR(512),
  secret_key VARCHAR(512), -- Encrypted
  merchant_id VARCHAR(255),
  account_id VARCHAR(255),
  
  -- Configuration
  is_active BOOLEAN DEFAULT true,
  test_mode BOOLEAN DEFAULT true,
  
  -- Features
  supports_recurring BOOLEAN DEFAULT false,
  supports_split_payment BOOLEAN DEFAULT false,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payment_gateway_configs_institution_id ON payment_gateway_configs(institution_id);
```

#### 2. **payments** — Payment transactions

```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id),
  fee_invoice_id UUID REFERENCES fee_invoices(id),
  
  -- Payment Reference
  reference_number VARCHAR(100) UNIQUE NOT NULL, -- From gateway
  invoice_number VARCHAR(50),
  
  -- Amount
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'NGN',
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- "pending", "processing", "successful", "failed", "cancelled"
  
  -- Payment Details
  payment_method VARCHAR(50), -- "card", "bank_transfer", "wallet", "mobile_money"
  payment_channel VARCHAR(100), -- "paystack", "flutterwave"
  
  -- Dates
  initiated_at TIMESTAMP,
  completed_at TIMESTAMP,
  
  -- Error Handling
  failure_reason VARCHAR(255),
  retry_count INTEGER DEFAULT 0,
  next_retry_at TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payments_institution_id ON payments(institution_id);
CREATE INDEX idx_payments_student_id ON payments(student_id);
CREATE INDEX idx_payments_reference_number ON payments(reference_number);
CREATE INDEX idx_payments_status ON payments(status);
```

#### 3. **payment_methods** — Student saved payment methods

```sql
CREATE TABLE payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  
  -- Method Details
  method_type VARCHAR(50) NOT NULL, -- "card", "bank_account", "wallet"
  method_token VARCHAR(512), -- Tokenized from gateway
  
  -- Card Details (if applicable, masked)
  card_last_four VARCHAR(4),
  card_brand VARCHAR(50), -- "Visa", "Mastercard"
  card_expiry_month INTEGER,
  card_expiry_year INTEGER,
  
  -- Bank Details (if applicable, masked)
  bank_name VARCHAR(255),
  account_number_last_four VARCHAR(4),
  
  -- Status
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payment_methods_student_id ON payment_methods(student_id);
```

#### 4. **payment_settlements** — Daily/weekly settlement records

```sql
CREATE TABLE payment_settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  institution_id UUID NOT NULL,
  
  -- Settlement Period
  settlement_date DATE NOT NULL,
  settlement_period VARCHAR(50), -- "daily", "weekly", "monthly"
  
  -- Summary
  total_transactions INTEGER,
  total_amount DECIMAL(12, 2),
  total_successful DECIMAL(12, 2) DEFAULT 0,
  total_failed DECIMAL(12, 2) DEFAULT 0,
  
  -- Settlement Details
  gateway_charge DECIMAL(12, 2) DEFAULT 0,
  institutional_charge DECIMAL(12, 2) DEFAULT 0,
  net_amount DECIMAL(12, 2) GENERATED ALWAYS AS 
    (total_successful - gateway_charge - institutional_charge) STORED,
  
  -- Documents
  settlement_report_url VARCHAR(512),
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- "pending", "settled", "reconciled"
  settled_date DATE,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payment_settlements_institution_id ON payment_settlements(institution_id);
CREATE INDEX idx_payment_settlements_settlement_date ON payment_settlements(settlement_date);
```

---

## Database Migration Order

### Phase 1-4: Foundation (Weeks 1-5)

```bash
# Migration 1: Platform Database Setup
1. Create institutions table
2. Create domains table
3. Create subscriptions table
4. Create platform_users table
5. Create audit_logs table
6. Create settings table
7. Create roles and permissions tables

# Migration 2: Initial Data
1. Insert default roles
2. Insert default permissions
3. Insert default settings
```

### Phase 5: Student Management (Post-foundation)

```bash
# Migration 3: Student Tables
1. Create departments table
2. Create students table
3. Create student_profiles table
4. Create student_audit_logs table
```

### Phase 6: Course Management (Post-foundation)

```bash
# Migration 4: Course Tables
1. Create courses table
2. Create course_units table
3. Create course_prerequisites table
```

### Phase 7: Fee Processing (Post-foundation)

```bash
# Migration 5: Fee Tables
1. Create fee_structures table
2. Create fee_invoices table
3. Create fee_exceptions table
4. Create fee_policies table
```

### Phase 8: Enrollment & Registration (Post-foundation)

```bash
# Migration 6: Enrollment Tables
1. Create enrollment_periods table
2. Create course_registrations table
3. Create course_caps table
```

### Phase 9: Grade Management (Post-foundation)

```bash
# Migration 7: Grade Tables
1. Create grades table
2. Create grade_policies table
3. Create grade_disputes table
4. Create transcripts table
```

### Phase 10: Payment Gateway (Post-foundation)

```bash
# Migration 8: Payment Tables
1. Create payment_gateway_configs table
2. Create payments table
3. Create payment_methods table
4. Create payment_settlements table
```

---

## Data Relationships Summary

### Cross-Institution Isolation

```
Platform DB
└── institutions
    └── domains
    └── subscriptions
    
Tenant DB (per institution)
├── departments
├── courses
│   ├── course_units
│   └── course_prerequisites
├── students
│   ├── student_profiles
│   └── student_audit_logs
├── enrollment_periods
├── course_registrations
├── course_caps
├── grades
│   ├── grade_policies
│   └── grade_disputes
├── fee_structures
├── fee_invoices
├── fee_exceptions
├── fee_policies
├── payment_gateway_configs
├── payments
├── payment_methods
└── payment_settlements
```

### Key Constraints

1. **Multi-tenancy**: Every query filters by `institution_id`
2. **Referential Integrity**: Foreign keys enforce relationships
3. **Uniqueness**: Course codes, enrollment numbers, invoice numbers are institution-scoped
4. **Calculated Fields**: Balances, totals use generated columns
5. **Audit Trail**: All changes logged via audit_logs

---

## Performance Optimization

### Indexes for Common Queries

- Student lookup by enrollment number
- Course lookup by level & department
- Invoice lookup by student & academic year
- Grade lookup by student & semester
- Payment lookup by reference number
- Enrollment period lookup by institution & year

### Query Patterns

```sql
-- Get all students in institution (with pagination)
SELECT * FROM students 
WHERE institution_id = $1 
ORDER BY created_at DESC 
LIMIT 50 OFFSET 0;

-- Get student's current courses
SELECT c.* FROM course_registrations cr
JOIN courses c ON cr.course_id = c.id
WHERE cr.student_id = $1 
  AND cr.enrollment_period_id = $2
  AND cr.status = 'registered';

-- Get student's GPA for semester
SELECT AVG(gpa_points) as gpa FROM grades
WHERE student_id = $1 
  AND enrollment_period_id = $2;

-- Get outstanding fees
SELECT SUM(balance) as total_due FROM fee_invoices
WHERE student_id = $1 
  AND status IN ('pending', 'overdue', 'partial');
```

---

## Data Security

### Encryption Standards

- **Sensitive Fields**: Payment gateway credentials encrypted at rest
- **PII Fields**: Student phone, email, ID numbers
- **Financial Fields**: Invoice amounts, payment amounts logged with audit trail
- **Access Logs**: All user access tracked via audit_logs

### GDPR & Compliance

- Audit trail captures all access and modifications
- Soft deletes recommended for students (status change instead of deletion)
- Data retention policies per institution (configurable in settings)
- Student right-to-be-forgotten: migrate student data to archive table first

---

**Document Version:** 2.0 (Phase 1-10 Complete)  
**Last Updated:** March 15, 2026  
**Status:** Ready for implementation  
**Phases 1-4:** Foundation (Current 5-week sprint)  
**Phases 5-10:** Institution modules (Post-foundation roadmap)
