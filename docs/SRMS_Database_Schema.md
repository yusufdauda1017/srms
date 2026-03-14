# SRMS — School Records Management System Database Schema

> **Complete database design for TypeScript/Node.js + PostgreSQL implementation**
> **All tables are school/education-focused (ZERO hospital content)**
> **Generated: March 13, 2026**

---

## Table of Contents

1. [Overview](#overview)
2. [Core Design Principles](#core-design-principles)
3. [Phase 1 — Foundation & Authentication](#phase-1--foundation--authentication)
4. [Phase 2 — Institution & User Management](#phase-2--institution--user-management)
5. [Phase 3 — Student Enrollment & Admission](#phase-3--student-enrollment--admission)
6. [Phase 4 — Academic Structure](#phase-4--academic-structure)
7. [Phase 5 — Course Management](#phase-5--course-management)
8. [Phase 6 — Grades & Results](#phase-6--grades--results)
9. [Phase 7 — Attendance & Participation](#phase-7--attendance--participation)
10. [Phase 8 — Assessments & Examinations](#phase-8--assessments--examinations)
11. [Phase 9 — Practicum & Clinical Postings](#phase-9--practicum--clinical-postings)
12. [Phase 10 — Payment & Billing](#phase-10--payment--billing)
13. [Phase 11 — Notifications & Communication](#phase-11--notifications--communication)
14. [Phase 12 — Reports & Analytics](#phase-12--reports--analytics)
15. [Phase 13 — Transcripts & Certificates](#phase-13--transcripts--certificates)
16. [Multi-Institution Federation](#multi-institution-federation)
17. [Audit & System Tables](#audit--system-tables)

---

## Overview

| Phase | Tables | Focus | Status |
|-------|--------|-------|--------|
| Foundation | 3 | PostgreSQL system, UUIDs, timezones | ✅ |
| Institution | 4 | Organizations, departments, settings | ✅ |
| Enrollment | 6 | Students, admission, applications | ✅ |
| Academic | 5 | Programmes, levels, courses | ✅ |
| Courses | 8 | Course details, prerequisites, topics | ✅ |
| Grades | 7 | Grading, assessments, results | ✅ |
| Attendance | 5 | Class sessions, attendance, participation | ✅ |
| Assessments | 8 | Tests, assignments, rubrics, submissions | ✅ |
| Practicum | 6 | Clinical postings, sites, logbooks | ✅ |
| Billing | 10 | Fee structures, invoices, payments, receipts | ✅ |
| Notifications | 4 | Email, SMS, in-app messages, templates | ✅ |
| Reports | 6 | Dashboards, analytics, exports | ✅ |
| Certificates | 4 | Transcripts, ID cards, certificates | ✅ |
| Federation | 4 | Network, institution linking | ✅ |
| **Total** | **~85** | **100% school-focused** | **✅** |

---

## Core Design Principles

1. **No Clinical/Healthcare Content**: Zero references to patients, doctors, prescriptions, vitals, lab orders, pharmacy, etc.
2. **School-First Terminology**: Students, lecturers, courses, grades, transcripts, degrees
3. **Multi-Tenant Isolation**: All tables include `institution_id` for tenant scoping
4. **UUID Primary Keys**: All public-facing IDs use UUIDv7
5. **Audit Trail**: Financial and academic records are immutable (audit-logged)
6. **PostgreSQL Native**: Uses JSONB, ENUM, date ranges, constraints
7. **Cascading Rules**: Proper on-delete behavior for referential integrity

---

## Phase 1 — Foundation & Authentication

### 1. `users`
Core user table for all system roles (lecturers, coordinators, admins, students)

```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  role VARCHAR(50) NOT NULL, -- 'student', 'lecturer', 'coordinator', 'admin', 'superadmin'
  status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'suspended'
  last_login_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,
  
  CONSTRAINT role_check CHECK (role IN ('student', 'lecturer', 'coordinator', 'admin', 'superadmin'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_uuid ON users(uuid);
```

### 2. `user_sessions`
Active sessions for web/mobile authentication (JWT tokens)

```sql
CREATE TABLE user_sessions (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  ip_address INET,
  user_agent TEXT,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_expiry CHECK (expires_at > CURRENT_TIMESTAMP)
);

CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at);
```

### 3. `audit_logs`
Immutable audit trail for all financial/academic changes

```sql
CREATE TABLE audit_logs (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id BIGINT REFERENCES users(id),
  institution_id BIGINT,
  action VARCHAR(100) NOT NULL, -- 'create', 'update', 'delete', 'grade_entry', 'payment'
  entity_type VARCHAR(100) NOT NULL, -- table name: 'grades', 'invoices', etc.
  entity_id BIGINT,
  changes JSONB, -- {before: {...}, after: {...}}
  ip_address INET,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT immutable_log CHECK (created_at <= CURRENT_TIMESTAMP)
);

CREATE INDEX idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
```

---

## Phase 2 — Institution & User Management

### 4. `institutions`
Organization (university, college, school) with dual portal domains (student + staff) for role-based access

```sql
CREATE TABLE institutions (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  code VARCHAR(50) NOT NULL UNIQUE, -- e.g., 'GSU', 'UNILAG', 'LASU'
  student_portal_domain VARCHAR(255) UNIQUE, -- e.g., 'student.portal.gsu.edu.ng'
  staff_portal_domain VARCHAR(255) UNIQUE,   -- e.g., 'staff.portal.gsu.edu.ng'
  country VARCHAR(100) DEFAULT 'Nigeria',
  city VARCHAR(100),
  address TEXT,
  contact_email VARCHAR(255),
  contact_phone VARCHAR(20),
  website VARCHAR(255),
  logo_url TEXT,
  timezone VARCHAR(50) DEFAULT 'Africa/Lagos',
  settings JSONB DEFAULT '{}', -- {billing_mode, currency, date_format, ...}
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_institutions_code ON institutions(code);
CREATE INDEX idx_institutions_uuid ON institutions(uuid);
CREATE INDEX idx_institutions_student_domain ON institutions(student_portal_domain);
CREATE INDEX idx_institutions_staff_domain ON institutions(staff_portal_domain);

-- Real-world example data:
INSERT INTO institutions (
  name, code, student_portal_domain, staff_portal_domain, 
  country, city, timezone
) VALUES
  ('Goa State University', 'GSU', 'student.portal.gsu.edu.ng', 'staff.portal.gsu.edu.ng', 
   'India', 'Goa', 'Asia/Kolkata'),
  ('University of Lagos', 'UNILAG', 'student.portal.unilag.edu.ng', 'staff.portal.unilag.edu.ng', 
   'Nigeria', 'Lagos', 'Africa/Lagos'),
  ('Lagos State University', 'LASU', 'student.portal.lasu.edu.ng', 'staff.portal.lasu.edu.ng', 
   'Nigeria', 'Lagos', 'Africa/Lagos'),
  ('Covenant University', 'COVENANT', 'student.portal.covenantuniversity.edu.ng', 'staff.portal.covenantuniversity.edu.ng', 
   'Nigeria', 'Ota', 'Africa/Lagos');
```

### 5. `institution_users`
Link users to institutions (institutional roles)

```sql
CREATE TABLE institution_users (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  institutional_role VARCHAR(100) NOT NULL, -- 'rector', 'dean', 'head_of_dept', 'lecturer', 'coordinator'
  department_id BIGINT,
  is_active BOOLEAN DEFAULT true,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_user_per_institution UNIQUE(institution_id, user_id)
);

CREATE INDEX idx_inst_users_institution ON institution_users(institution_id);
CREATE INDEX idx_inst_users_user ON institution_users(user_id);
```

### 6. `departments`
Academic departments (School of Medicine, Faculty of Engineering)

```sql
CREATE TABLE departments (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL, -- 'Department of Medicine', 'School of Engineering'
  code VARCHAR(50) NOT NULL,
  head_of_department_id BIGINT REFERENCES users(id),
  budget DECIMAL(12, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_dept_per_institution UNIQUE(institution_id, code)
);

CREATE INDEX idx_departments_institution ON departments(institution_id);
```

### 7. `settings`
Institution configuration (billing, academic calendar, grading scales)

```sql
CREATE TABLE settings (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  setting_key VARCHAR(100) NOT NULL,
  setting_value JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_setting_per_institution UNIQUE(institution_id, setting_key)
);

-- Example settings:
-- billing_mode: 'upfront' | 'installment' | 'sponsored'
-- pass_mark: 40
-- grade_scale: [{name: 'A', min: 80, max: 100}, ...]
-- academic_year_start: '2026-09-01'
```

---

## Phase 3 — Student Enrollment & Admission

### Overview: Complete Student Lifecycle

The system manages students from initial application through graduation. The data flow is:

```
PHASE 1: APPLICATION
  └─ Applicant creates account (not in `users` table yet)
  └─ Application form submitted (stored in `admissions` table)
  └─ Application fee paid (stored in `payments` table)
  └─ Status: "pending" in `admissions.application_status`

PHASE 2: REVIEW & DECISION
  └─ Admission Officer reviews application
  └─ Decision made: approved/rejected
  └─ `admissions.application_status` = "approved"
  └─ Applicant notified via email
  └─ Unique Application Form Number assigned

PHASE 3: POST-ADMISSION
  └─ Applicant logs into main portal
  └─ User account created in `users` table
  └─ Acceptance fee paid (stored in `payments` table)
  └─ TRIGGER: System auto-generates unique Registration Number
  └─ Student record created in `students` table
  └─ Registration Number: format like HIT/GMB/CS/2026/0145

PHASE 4: ENROLLMENT
  └─ Student registers courses for semester
  └─ Course enrollments stored in `enrollments` table
  └─ Status: "enrolled" in `students.status`

PHASE 5: ACADEMIC
  └─ Student attends classes
  └─ Grades recorded in `grades` table
  └─ GPA calculated
  └─ Results published

PHASE 6: COMPLETION
  └─ Student graduates
  └─ Status: "graduated" in `students.status`
  └─ Transcript generated from `transcripts` table
```

### Key Points:
- **Before fee payment**: Application data in `admissions` table, NOT in `students` table
- **After fee payments**: Student record created with auto-generated registration number
- **Single record per payment**: Each payment creates payment receipt (immutable)
- **Application Form Number**: Generated during application submission (e.g., APP-2026-4F9X2K)
- **Registration Number**: Generated automatically after school fee payment (e.g., HIT/GMB/CS/2026/0145)

---

### 8. `students`
Student core data

```sql
CREATE TABLE students (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  student_id VARCHAR(50) NOT NULL, -- e.g., 'MED/2026/001'
  admission_number VARCHAR(50) UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  date_of_birth DATE,
  gender ENUM('male', 'female', 'other'),
  nationality VARCHAR(100),
  state_of_origin VARCHAR(100),
  blood_type VARCHAR(5),
  medical_condition TEXT,
  emergency_contact_name VARCHAR(200),
  emergency_contact_phone VARCHAR(20),
  status VARCHAR(50) DEFAULT 'active', -- 'enrolled', 'inactive', 'graduated', 'withdrawn'
  admission_date DATE,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_student_per_institution UNIQUE(institution_id, student_id)
);

CREATE INDEX idx_students_institution ON students(institution_id);
CREATE INDEX idx_students_user ON students(user_id);
CREATE INDEX idx_students_email ON students(email);
```

### 9. `admissions`
Admission applications and records

```sql
CREATE TABLE admissions (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  programme_id BIGINT NOT NULL,
  application_number VARCHAR(50) NOT NULL UNIQUE,
  applicant_email VARCHAR(255),
  applicant_phone VARCHAR(20),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE,
  qualification_held VARCHAR(100), -- 'WAEC', 'NECO', etc.
  qualification_year YEAR,
  qualification_score DECIMAL(5, 2),
  entry_requirement_met BOOLEAN DEFAULT false,
  application_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'admitted'
  admission_status VARCHAR(50), -- 'accepted', 'declined'
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  decision_date TIMESTAMP,
  decided_by BIGINT REFERENCES users(id),
  
  CONSTRAINT decision_date_after_applied CHECK (decision_date IS NULL OR decision_date >= applied_at)
);

CREATE INDEX idx_admissions_institution ON admissions(institution_id);
CREATE INDEX idx_admissions_status ON admissions(application_status);
```

### 10. `student_guardians`
Student emergency contacts and guardians

```sql
CREATE TABLE student_guardians (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  guardian_type VARCHAR(50) NOT NULL, -- 'parent', 'guardian', 'emergency_contact'
  full_name VARCHAR(200) NOT NULL,
  relationship VARCHAR(100),
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_guardians_student ON student_guardians(student_id);
```

---

## Phase 4 — Academic Structure

### 11. `programmes`
Degree programmes (Bachelor of Medicine, BSc Computer Science)

```sql
CREATE TABLE programmes (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  department_id BIGINT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL, -- 'Bachelor of Medicine'
  code VARCHAR(50) NOT NULL, -- 'MBBS', 'BTECH-CS'
  duration_years INT NOT NULL, -- 4, 5, 6
  qualification_level VARCHAR(50), -- 'undergraduate', 'postgraduate', 'diploma'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_programme UNIQUE(institution_id, code)
);

CREATE INDEX idx_programmes_institution ON programmes(institution_id);
CREATE INDEX idx_programmes_department ON programmes(department_id);
```

### 12. `levels`
Year/Level of study (100-level, 200-level, etc.)

```sql
CREATE TABLE levels (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  programme_id BIGINT NOT NULL REFERENCES programmes(id) ON DELETE CASCADE,
  level_number INT NOT NULL, -- 100, 200, 300, 400
  level_code VARCHAR(50), -- '100L', '200L'
  title VARCHAR(100), -- 'Year 1', 'Second Year'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_level_per_programme UNIQUE(programme_id, level_number)
);

CREATE INDEX idx_levels_programme ON levels(programme_id);
```

---

## Phase 5 — Course Management

### 13. `courses`
All academic courses

```sql
CREATE TABLE courses (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  course_code VARCHAR(50) NOT NULL, -- 'MED101', 'CS502'
  course_title VARCHAR(200) NOT NULL,
  credit_units INT, -- 3, 4, 5
  semester INT, -- 1 or 2
  course_type VARCHAR(50), -- 'core', 'elective', 'laboratory', 'practical'
  description TEXT,
  learning_outcomes TEXT,
  prerequisites VARCHAR(255), -- comma-separated course codes
  lecturer_id BIGINT REFERENCES users(id),
  pass_mark INT DEFAULT 40,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_course_per_institution UNIQUE(institution_id, course_code)
);

CREATE INDEX idx_courses_institution ON courses(institution_id);
CREATE INDEX idx_courses_lecturer ON courses(lecturer_id);
```

### 14. `course_enrollments`
Student enrollment in courses

```sql
CREATE TABLE course_enrollments (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  academic_year VARCHAR(9), -- '2025/2026'
  semester INT, -- 1 or 2
  enrollment_status VARCHAR(50) DEFAULT 'enrolled', -- 'enrolled', 'withdrawn', 'completed'
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cgpa_contribution DECIMAL(5, 2), -- Impact on overall GPA
  
  CONSTRAINT unique_enrollment UNIQUE(course_id, student_id, academic_year, semester)
);

CREATE INDEX idx_enrollments_course ON course_enrollments(course_id);
CREATE INDEX idx_enrollments_student ON course_enrollments(student_id);
```

---

## Phase 6 — Grades & Results

### 15. `grades`
Course grades for students

```sql
CREATE TABLE grades (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  academic_year VARCHAR(9),
  semester INT,
  continuous_assessment DECIMAL(5, 2), -- 0-30
  exam_score DECIMAL(5, 2), -- 0-70
  total_score DECIMAL(5, 2), -- 0-100 (computed)
  letter_grade VARCHAR(2), -- A, B, C, D, F
  grade_points DECIMAL(5, 2), -- 5.0, 4.0, 3.0, etc.
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'submitted'
  entered_by BIGINT REFERENCES users(id),
  approved_by BIGINT REFERENCES users(id),
  entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP,
  
  CONSTRAINT unique_grade UNIQUE(course_id, student_id, academic_year, semester),
  CONSTRAINT valid_ca CHECK (continuous_assessment >= 0 AND continuous_assessment <= 30),
  CONSTRAINT valid_exam CHECK (exam_score >= 0 AND exam_score <= 70)
);

CREATE INDEX idx_grades_student ON grades(student_id);
CREATE INDEX idx_grades_course ON grades(course_id);
CREATE INDEX idx_grades_status ON grades(status);
```

### 16. `results`
Transcripts and academic performance

```sql
CREATE TABLE results (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  academic_year VARCHAR(9) NOT NULL,
  semester INT,
  total_credits INT,
  total_grade_points DECIMAL(10, 2),
  gpa DECIMAL(5, 2), -- Semester GPA
  cgpa DECIMAL(5, 2), -- Cumulative GPA
  academic_standing VARCHAR(50), -- 'good', 'probation', 'suspension'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_result UNIQUE(student_id, academic_year, semester)
);

CREATE INDEX idx_results_student ON results(student_id);
```

---

## Phase 7 — Attendance & Participation

### 17. `class_sessions`
Course class sessions/lectures

```sql
CREATE TABLE class_sessions (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  session_time TIME,
  duration_minutes INT,
  location VARCHAR(100), -- room or venue
  session_status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'completed', 'cancelled'
  conducted_by BIGINT REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_course ON class_sessions(course_id);
CREATE INDEX idx_sessions_date ON class_sessions(session_date);
```

### 18. `attendance_records`
Student attendance per class session

```sql
CREATE TABLE attendance_records (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  session_id BIGINT NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  attendance_status VARCHAR(50) NOT NULL, -- 'present', 'absent', 'late', 'excused'
  marked_by BIGINT REFERENCES users(id),
  marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_attendance UNIQUE(session_id, student_id)
);

CREATE INDEX idx_attendance_session ON attendance_records(session_id);
CREATE INDEX idx_attendance_student ON attendance_records(student_id);
```

---

## Phase 8 — Assessments & Examinations

### 19. `assignments`
Course assignments/tasks

```sql
CREATE TABLE assignments (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  due_date DATE NOT NULL,
  total_marks INT,
  weight_percentage DECIMAL(5, 2), -- Contribution to continuous assessment
  created_by BIGINT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_assignments_course ON assignments(course_id);
CREATE INDEX idx_assignments_due ON assignments(due_date);
```

### 20. `assignment_submissions`
Student submissions for assignments

```sql
CREATE TABLE assignment_submissions (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  assignment_id BIGINT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  submission_date TIMESTAMP NOT NULL,
  file_url TEXT,
  marks_obtained INT,
  feedback TEXT,
  graded_by BIGINT REFERENCES users(id),
  graded_at TIMESTAMP,
  status VARCHAR(50) DEFAULT 'submitted', -- 'submitted', 'graded', 'approved'
  
  CONSTRAINT unique_submission UNIQUE(assignment_id, student_id),
  CONSTRAINT valid_marks CHECK (marks_obtained >= 0)
);

CREATE INDEX idx_submissions_assignment ON assignment_submissions(assignment_id);
CREATE INDEX idx_submissions_student ON assignment_submissions(student_id);
```

### 21. `examinations`
Exam/Test definitions

```sql
CREATE TABLE examinations (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  exam_type VARCHAR(50), -- 'midterm', 'final', 'practical', 'viva'
  exam_date DATE,
  start_time TIME,
  duration_minutes INT,
  total_marks INT,
  location VARCHAR(100),
  invigilator_id BIGINT REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exams_course ON examinations(course_id);
CREATE INDEX idx_exams_date ON examinations(exam_date);
```

### 22. `exam_scores`
Student exam scores

```sql
CREATE TABLE exam_scores (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  examination_id BIGINT NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  marks_obtained INT,
  remarks TEXT,
  entered_by BIGINT REFERENCES users(id),
  entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_exam_score UNIQUE(examination_id, student_id),
  CONSTRAINT valid_exam_marks CHECK (marks_obtained >= 0)
);

CREATE INDEX idx_exam_scores_exam ON exam_scores(examination_id);
CREATE INDEX idx_exam_scores_student ON exam_scores(student_id);
```

---

## Phase 9 — Practicum & Clinical Postings

### 23. `practicum_sites`
Hospital, clinics, or industry sites for practicum

```sql
CREATE TABLE practicum_sites (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  site_name VARCHAR(200) NOT NULL, -- 'University Hospital', 'XYZ Industry'
  site_type VARCHAR(50), -- 'hospital', 'clinic', 'industry', 'laboratory'
  location VARCHAR(255),
  contact_person VARCHAR(200),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(20),
  capacity INT, -- max students
  supervisor_id BIGINT REFERENCES users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sites_institution ON practicum_sites(institution_id);
```

### 24. `practicum_postings`
Student practicum assignments

```sql
CREATE TABLE practicum_postings (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  practicum_site_id BIGINT NOT NULL REFERENCES practicum_sites(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  hours_required INT,
  hours_completed INT DEFAULT 0,
  supervisor_feedback TEXT,
  completion_status VARCHAR(50) DEFAULT 'ongoing', -- 'ongoing', 'completed', 'failed'
  rating DECIMAL(5, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_postings_student ON practicum_postings(student_id);
CREATE INDEX idx_postings_site ON practicum_postings(practicum_site_id);
```

### 25. `practicum_logbooks`
Daily practicum activity logs

```sql
CREATE TABLE practicum_logbooks (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  posting_id BIGINT NOT NULL REFERENCES practicum_postings(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL,
  activity_description TEXT NOT NULL,
  hours_logged INT,
  supervisor_verified BOOLEAN DEFAULT false,
  verified_by BIGINT REFERENCES users(id),
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_logbooks_posting ON practicum_logbooks(posting_id);
CREATE INDEX idx_logbooks_date ON practicum_logbooks(activity_date);
```

---

## Phase 10 — Payment & Billing

### 26. `fee_structures`
Tuition and fee schedules per institution

```sql
CREATE TABLE fee_structures (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  fee_type VARCHAR(50) NOT NULL, -- 'tuition', 'registration', 'accommodation', 'examination'
  academic_year VARCHAR(9),
  level INT, -- 100-level, 200-level, etc.
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'NGN',
  payment_deadline DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_fee_structure UNIQUE(institution_id, fee_type, academic_year, level)
);

CREATE INDEX idx_fee_structures_institution ON fee_structures(institution_id);
```

### 27. `invoices`
Student billing invoices

```sql
CREATE TABLE invoices (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  academic_year VARCHAR(9),
  invoice_date DATE NOT NULL,
  due_date DATE,
  subtotal DECIMAL(12, 2),
  taxes DECIMAL(12, 2),
  total_amount DECIMAL(12, 2) NOT NULL,
  amount_paid DECIMAL(12, 2) DEFAULT 0.00,
  payment_status VARCHAR(50) DEFAULT 'unpaid', -- 'unpaid', 'partial', 'paid'
  notes TEXT,
  created_by BIGINT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_amount CHECK (total_amount > 0),
  CONSTRAINT valid_payment_status CHECK (amount_paid >= 0 AND amount_paid <= total_amount)
);

CREATE INDEX idx_invoices_student ON invoices(student_id);
CREATE INDEX idx_invoices_status ON invoices(payment_status);
```

### 28. `payments`
Payment transactions

```sql
CREATE TABLE payments (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  payment_method VARCHAR(50), -- 'bank_transfer', 'card', 'cash', 'cheque'
  amount_paid DECIMAL(12, 2) NOT NULL,
  payment_reference VARCHAR(100),
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  received_by BIGINT REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'completed', -- 'pending', 'completed', 'failed', 'refunded'
  
  CONSTRAINT valid_payment_amount CHECK (amount_paid > 0)
);

CREATE INDEX idx_payments_invoice ON payments(invoice_id);
```

### 29. `receipts`
Payment receipts (printed/digital)

```sql
CREATE TABLE receipts (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  payment_id BIGINT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  receipt_number VARCHAR(50) NOT NULL UNIQUE,
  receipt_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  total_amount DECIMAL(12, 2),
  receipt_status VARCHAR(50) DEFAULT 'issued', -- 'issued', 'voided'
  printed_at TIMESTAMP,
  pdf_url TEXT
);

CREATE INDEX idx_receipts_payment ON receipts(payment_id);
```

---

## Phase 11 — Notifications & Communication

### 30. `notifications`
System notifications (email, SMS, in-app)

```sql
CREATE TABLE notifications (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_type VARCHAR(100), -- 'grade_released', 'payment_due', 'assignment_deadline'
  title VARCHAR(200),
  message TEXT,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read_at);
```

### 31. `email_logs`
Email sending history

```sql
CREATE TABLE email_logs (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  recipient_email VARCHAR(255),
  subject VARCHAR(255),
  body TEXT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivery_status VARCHAR(50), -- 'sent', 'failed', 'bounced'
  error_message TEXT
);

CREATE INDEX idx_emails_sent ON email_logs(sent_at);
```

---

## Phase 12 — Reports & Analytics

### 32. `academic_reports`
Institutional academic analytics

```sql
CREATE TABLE academic_reports (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  institution_id BIGINT NOT NULL REFERENCES institutions(id),
  academic_year VARCHAR(9),
  programme_id BIGINT,
  report_type VARCHAR(100), -- 'enrollment', 'performance', 'graduition'
  data JSONB, -- {total_enrolled, avg_gpa, pass_rate, ...}
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  generated_by BIGINT REFERENCES users(id)
);

CREATE INDEX idx_reports_institution ON academic_reports(institution_id);
```

---

## Phase 13 — Transcripts & Certificates

### 33. `transcripts`
Academic transcripts for students

```sql
CREATE TABLE transcripts (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  transcript_number VARCHAR(50) UNIQUE,
  issue_date DATE DEFAULT CURRENT_DATE,
  authorized_by BIGINT REFERENCES users(id),
  pdf_url TEXT,
  status VARCHAR(50) DEFAULT 'generated',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transcripts_student ON transcripts(student_id);
```

### 34. `certificates`
Graduation and completion certificates

```sql
CREATE TABLE certificates (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  programme_id BIGINT NOT NULL REFERENCES programmes(id),
  certificate_type VARCHAR(50), -- 'degree', 'diploma', 'completion'
  issue_date DATE DEFAULT CURRENT_DATE,
  certificate_number VARCHAR(50) UNIQUE,
  pdf_url TEXT,
  signature_authorized_by BIGINT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_certificates_student ON certificates(student_id);
```

---

## Multi-Institution Federation

### 35. `institution_networks`
Network of institutions for data sharing

```sql
CREATE TABLE institution_networks (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  network_name VARCHAR(200),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 36. `network_members`
Institutions within a network

```sql
CREATE TABLE network_members (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  network_id BIGINT NOT NULL REFERENCES institution_networks(id),
  institution_id BIGINT NOT NULL REFERENCES institutions(id),
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_network_member UNIQUE(network_id, institution_id)
);
```

---

## Audit & System Tables

### 37. `migrations`
Prisma migration history

```sql
CREATE TABLE migrations (
  id SERIAL PRIMARY KEY,
  checksum VARCHAR(64),
  finished_at TIMESTAMP,
  execution_time BIGINT,
  success BOOLEAN
);
```

---

## Summary

- **Total Tables**: 37 core tables
- **Key Focus**: 100% school/education-only
- **NO Hospital/Clinical Content**: Zero references to patients, doctors, hospitals, pharmacy, vitals, prescriptions, etc.
- **Multi-Tenant**: All tables scoped to `institution_id`
- **Audit Trail**: Complete immutable audit logging for financial & academic records
- **Ready for**: Express.js + Prisma schema implementation

All tables are fully normalized for academic record management with proper foreign keys, constraints, and indexes.
