# SRMS — Implementation Roadmap

## School Records Management System 
**Complete 20-Week Development & Deployment Strategy**  
**TypeScript/Node.js Backend | React Frontend | PostgreSQL Database**

---

## Executive Summary

SRMS is a comprehensive school records management platform designed for multi-tenant educational institutions (universities, colleges, polytechnics). The system manages student enrollment, academic records, course management, grading, billing, attendance, and reporting across multiple connected institutions.

**Release Timeline**: 20 weeks (5 phases)  
**Target Go-Live**: Production deployment by Week 20  
**Team Size**: 6-8 engineers (2 backend, 2 frontend, 1 DevOps, 1 QA, 1 Product Manager)

---

## System Requirements Overview

### Core System Architecture

The SRMS consists of **two integrated portals** accessing a single database:

#### **Portal 1: Admission Application Portal**
- **URL**: `apply.{institution}.edu.ng`
- **Purpose**: Handle new student admissions
- **Users**: Prospective students (unauthenticated)
- **Key Workflows**:
  1. Student registration & account creation
  2. Application form fee payment
  3. Application form filling with document upload
  4. Unique Application Form Number generation (e.g., APP-2026-4F9X2K)
  5. Admission Officer review & approval/rejection
  6. Applicant notification

#### **Portal 2: Main Academic System**
- **URL**: `portal.{institution}.edu.ng`
- **Purpose**: Central operations (academic + financial)
- **Users**: Students, Lecturers, HODs, Finance Officers, Admins, Registrars
- **Key Workflows**:
  1. Acceptance fee payment
  2. Auto-generated Registration Number (HIT/GMB/CS/2026/0145)
  3. Course registration & enrollment
  4. Grade entry & result processing
  5. Fee management & payment tracking
  6. Transcript & report generation

### Complete Student Journey

```
APPLICANT JOURNEY (Weeks 1-4)
├─ Apply on admission portal: apply.institute.edu.ng
├─ Create account with email/phone/password
├─ Pay application form fee
├─ Complete & submit application form
├─ Upload required documents
├─ Receive unique Application Form Number
├─ Wait for Admission Officer review
└─ Decision: Approved → Proceed to Portal 2

ADMITTED STUDENT JOURNEY (Weeks 5-6)
├─ Receive admission approval email
├─ Log into main portal: portal.institute.edu.ng
│  (Credentials: Application Form Number + Default PIN)
├─ Change password & complete profile
├─ Download admission letter
├─ Pay acceptance fee
└─ AUTOMATIC: System generates Registration Number

ENROLLED STUDENT JOURNEY (Weeks 7+)
├─ Pay school fees for semester
├─ Register courses
├─ Download course registration slip
├─ Attend classes
├─ Submit assignments
├─ Take exams
├─ Wait for result compilation
├─ View grades & GPA
├─ Download transcript
└─ Repeat each semester until graduation
```

### 9 User Roles with RBAC

| Role | Level | Primary Responsibilities | Portal Access |
|------|-------|--------------------------|----------------|
| **Super Admin** | System | Full control, user management, settings | Both |
| **ICT Manager** | System | Technical operation, monitoring, logs | Both |
| **Provost/Registrar** | Institution | Academic oversight, result approval | Main |
| **Accountant** | Institution | Payment processing, financial reports | Main |
| **Admission Officer** | Institution | Application review, approval/rejection | Both |
| **HOD** | Department | Course assignment, result verification | Main |
| **Exam Officer** | Institution | Result compilation, GPA calculation | Main |
| **Lecturer** | Classroom | Grade entry, course management | Main |
| **Student** | Personal | Course registration, fee payment, results | Main |

### Multi-Tenancy Model

- **Dual Portal per Institution**: Each school gets two branded domains (student + staff)
- **Single Database**: All institutions share one PostgreSQL with institution_id isolation
- **Complete Data Isolation**: WHERE institution_id = X on all queries
- **Custom Domains**: Purchase domains from registrar, point DNS A records to backend IP
- **All Domains → Same Backend IP**: Load balancer routes all to same server(s)

### Key Financial Workflows

| Transaction Type | Portal | Status | Payment Methods | Automatic Results |
|-----------------|--------|--------|-----------------|------------------|
| Application Form Fee | Apply | Pending → Allowed to apply | Bank/Card/Mobile | Access to form |
| Acceptance Fee | Main | Approved → Registered | Bank/Card/Mobile | Registration Number auto-generated |
| School Fees | Main | Enrolled → Paid | Bank/Card/Mobile | Course registration enabled |
| Other Charges | Main | On-demand | Bank/Card/Mobile | Receipt issued |

---

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Runtime** | Node.js | 20.x LTS |
| **Backend Framework** | NestJS + TypeScript | 10.x / 5.x |
| **Database** | PostgreSQL + Prisma ORM | 16.x / 5.x |
| **Frontend Framework** | React + TypeScript | 18.x / 5.x |
| **Frontend Bundler** | Vite | 5.x |
| **Styling** | TailwindCSS | 3.x |
| **UI Components** | shadcn/ui | Latest |
| **Reverse Proxy** | Nginx | 1.26.x |
| **Caching** | Redis | 7.x |
| **API** | REST + OpenAPI 3.0 docs | - |
| **Authentication** | JWT (HS256/RS256) | - |
| **Real-Time** | Socket.io | 4.x |
| **Queue System** | Bull | 5.x |
| **Testing** | Jest (Backend), Vitest (Frontend), Playwright (E2E) | Latest |
| **Containerization** | Docker | 24.x |
| **CI/CD** | GitHub Actions | - |

---

## Project Phases Overview

| Phase | Duration | Focus | Go-Live |
|-------|----------|-------|---------|
| **Phase 1** | Weeks 1-3 | Foundation & API Auth | - |
| **Phase 2** | Weeks 4-6 | Student Enrollment | - |
| **Phase 3** | Weeks 7-9 | Academic Management | - |
| **Phase 4** | Weeks 10-14 | Billing & Reports | Pilot (100 users) |
| **Phase 5** | Weeks 15-20 | Scaling & Production | Full Production |

---

## Phase 1: Foundation & Authentication (Weeks 1-3)

### Objectives
- Set up project structure (monorepo with `/backend` and `/frontend`)
- Implement PostgreSQL schema deployment
- Build core authentication & authorization layer
- Build institution detection middleware for Custom Domain Model
- Create initial API documentation

### Sprint 1.1: Project Setup & Infrastructure (Week 1)

**Deliverables:**
- GitHub repository with branch protection rules
- Docker Compose for local PostgreSQL + Redis
- Node.js project structure with TypeScript configuration
- ESLint + Prettier rules established
- GitHub Actions CI/CD pipeline (lint, test, build)

**Backend Tasks:**
```typescript
// src/modules/auth/auth.controller.ts
// src/modules/auth/auth.service.ts
// src/database/migrations/* (Prisma migrations)
// src/config/database.config.ts
```

**Frontend Tasks:**
```typescript
// src/config/api.config.ts
// src/hooks/useAuth.ts
// src/layouts/AuthLayout.tsx
```

**Acceptance Criteria:**
- ✅ Local dev environment spins up with `docker-compose up`
- ✅ All tests pass (`npm run test`)
- ✅ Linting passes on all files (`npm run lint`)
- ✅ CI pipeline runs automatically on PR

---

### Sprint 1.2: Authentication System (Week 2)

**Deliverables:**
- User registration & login API endpoints
- JWT token generation (access + refresh tokens)
- Password hashing (bcrypt) & validation
- Role-Based Access Control (RBAC) middleware
- Email verification workflow

**Backend Implementation:**

```typescript
POST /api/auth/register
{
  email: string,
  password: string,
  fullName: string
}

POST /api/auth/login
{
  email: string,
  password: string
}
→ { accessToken, refreshToken, user }

POST /api/auth/refresh
{ refreshToken: string }
→ { accessToken }

GET /api/auth/me (protected)
→ { user: User }
```

**Database Tables Created:**
- `users` (with password_hash)
- `user_sessions`
- `audit_logs`

**Unit Tests:**
```typescript
// tests/auth.service.spec.ts
- Password hashing works
- JWT generation valid
- Token refresh works correctly
- Invalid credentials rejected
```

**Acceptance Criteria:**
- ✅ Users can register and receive verification email
- ✅ Login returns valid JWT tokens
- ✅ Expired tokens can be refreshed
- ✅ Protected routes return 401 without token
- ✅ Unit test coverage > 85%

---

### Sprint 1.3: Dual Portal Institution Detection & Domain Setup (Week 3)

**Deliverables:**
- Dual Portal Institution Detection Middleware (student + staff portals)
- Custom domain purchasing & configuration guide
- DNS A record setup (all domains → single backend IP)
- SSL certificate setup (Let's Encrypt wildcard)
- Multi-tenancy enforcement across all queries
- Portal-based authorization (student vs. staff access)
- Unit tests for dual portal isolation

**Part 1: Domain Purchasing & Infrastructure Setup**

**Step 1: Purchase Custom Domains** (~$15/year per domain)
- Use Namecheap, GoDaddy, or similar registrar
- For each institution, purchase TWO domains:
  - Student portal: `student.portal.{institution}.edu.ng`
  - Staff portal: `staff.portal.{institution}.edu.ng`
- Example for GSU:
  - `student.portal.gsu.edu.ng` ($15/year)
  - `staff.portal.gsu.edu.ng` ($15/year)
  - Total: ~$30/year per institution

**Step 2: Point DNS A Records to Backend IP**
- Get your backend server's public IP (e.g., `203.0.113.45`)
- For EACH domain, create DNS A records in registrar:
  ```
  student.portal.gsu.edu.ng     A  203.0.113.45
  staff.portal.gsu.edu.ng       A  203.0.113.45
  student.portal.unilag.edu.ng  A  203.0.113.45
  staff.portal.unilag.edu.ng    A  203.0.113.45
  student.portal.lasu.edu.ng    A  203.0.113.45
  staff.portal.lasu.edu.ng      A  203.0.113.45
  ```
- Wait 24-48 hours for DNS propagation
- Verify: `nslookup student.portal.gsu.edu.ng` should return `203.0.113.45`

**Step 3: SSL Certificate Setup (Let's Encrypt - FREE)**
- Install Certbot on your server:
  ```bash
  sudo apt-get install certbot python3-certbot-nginx  # Ubuntu/Debian
  # or
  brew install certbot                                 # macOS
  ```
- Request wildcard certificates for each institution:
  ```bash
  # For GSU (covers both student.portal.gsu.edu.ng and staff.portal.gsu.edu.ng)
  sudo certbot certonly --dns-manual \
    -d student.portal.gsu.edu.ng \
    -d staff.portal.gsu.edu.ng
  
  # Certbot will ask you to create DNS TXT records for verification
  # Follow the prompts and let it verify ownership
  ```
- Certificates typically expire in 90 days - set up auto-renewal:
  ```bash
  sudo systemctl enable certbot.timer
  sudo certbot renew --dry-run  # Test renewal process
  ```

**Step 4: Store Domain Names in Database**
```sql
-- Insert institutions with DUAL portal domains
INSERT INTO institutions (name, code, student_portal_domain, staff_portal_domain, timezone)
VALUES
  ('Goa State University', 'GSU', 'student.portal.gsu.edu.ng', 'staff.portal.gsu.edu.ng', 'Asia/Kolkata'),
  ('University of Lagos', 'UNILAG', 'student.portal.unilag.edu.ng', 'staff.portal.unilag.edu.ng', 'Africa/Lagos'),
  ('Lagos State University', 'LASU', 'student.portal.lasu.edu.ng', 'staff.portal.lasu.edu.ng', 'Africa/Lagos');

-- Create indexes for fast lookup
CREATE INDEX idx_institutions_student_portal ON institutions(student_portal_domain);
CREATE INDEX idx_institutions_staff_portal ON institutions(staff_portal_domain);
```

**Part 2: Dual Portal Middleware Implementation**

```typescript
// src/middleware/institution.middleware.ts
export async function detectInstitution(req, res, next) {
  const hostname = req.hostname; 
  // e.g., 'student.portal.gsu.edu.ng' or 'staff.portal.gsu.edu.ng'
  
  const institution = await db.institutions.findFirst({
    where: {
      OR: [
        { student_portal_domain: hostname },
        { staff_portal_domain: hostname }
      ]
    }
  });
  
  if (!institution) {
    return res.status(403).json({
      error: 'Institution not found for this domain'
    });
  }
  
  // Determine which portal was used
  const portalType = hostname === institution.student_portal_domain 
    ? 'student' 
    : 'staff';
  
  req.institutionId = institution.id;
  req.institution = institution;
  req.portalType = portalType; // 'student' or 'staff'
  next();
}

// Apply in app.ts BEFORE all routes
app.use(detectInstitution);
```

**Local Testing Setup** (Without purchasing domains)
```bash
# Add to /etc/hosts (Mac/Linux):
# /etc/hosts
127.0.0.1 student.portal.gsu.edu.ng
127.0.0.1 staff.portal.gsu.edu.ng
127.0.0.1 student.portal.unilag.edu.ng
127.0.0.1 staff.portal.unilag.edu.ng
127.0.0.1 student.portal.lasu.edu.ng
127.0.0.1 staff.portal.lasu.edu.ng

# Or Windows hosts file: C:\Windows\System32\drivers\etc\hosts
# (Same content as above)
```

Test each portal separately:
```bash
# Student portal - GSU
curl -H "Host: student.portal.gsu.edu.ng" http://localhost:3000/api/courses

# Staff portal - GSU
curl -H "Host: staff.portal.gsu.edu.ng" http://localhost:3000/api/courses

# Student portal - UNILAG
curl -H "Host: student.portal.unilag.edu.ng" http://localhost:3000/api/courses
```

**Unit Tests:**
```typescript
// tests/institution.middleware.spec.ts
describe('Dual Portal Institution Detection', () => {
  // Student portal tests
  ✓ Detects student portal from hostname
  ✓ Returns 403 for unknown student domain
  ✓ Attaches portalType='student' for student domains
  ✓ Student portal only sees student role data
  
  // Staff portal tests
  ✓ Detects staff portal from hostname
  ✓ Returns 403 for unknown staff domain
  ✓ Attaches portalType='staff' for staff domains
  ✓ Staff portal only sees lecturer/staff role data
  
  // Isolation tests
  ✓ GSU student portal doesn't see UNILAG data
  ✓ GSU staff portal doesn't see UNILAG data
  ✓ Different portals of same institution can coexist
  
  // Performance tests
  ✓ Domain lookup <50ms (cached)
  ✓ Portal detection deterministic (same domain always = same portal)
});
```

**Acceptance Criteria:**
- ✅ Dual portal middleware detects both student & staff portals
- ✅ portalType correctly assigned ('student' or 'staff')
- ✅ All 6 test domains working (2 per institution × 3 institutions)
- ✅ Unknown domain returns 403
- ✅ institutionId + portalType attached to all requests
- ✅ Student & staff UIs access correct roles/data
- ✅ Complete data isolation (institution_id + portalType filtering)
- ✅ Unit test coverage > 90%
- ✅ Domain lookup performance: <50ms
- ✅ DNS propagation verified (nslookup tests passed)
- ✅ SSL certificates installed & auto-renewal configured
- ✅ /etc/hosts configured for local development testing

---

### Sprint 1.4: Authorization & API Documentation (Week 3)

**Deliverables:**
- Role-Based Access Control (RBAC) middleware
- Route protection based on user roles
- OpenAPI 3.0 documentation (Swagger)
- Permission system for resources
- API logging & request tracking

**Implementation:**

```typescript
// src/middleware/authorize.middleware.ts
@Authorize(['admin', 'rector'])
GET /api/institutions
→ List all institutions (admin only)

@Authorize(['lecturer', 'coordinator'])
GET /api/courses/:courseId/students
→ Get enrolled students (lecturer only)

@Authorize(['student'])
GET /api/students/:studentId/grades
→ Get own grades (student only)
```

**Swagger Documentation:**
- All endpoints documented with request/response schemas
- Authentication flow documented
- Error codes and status codes documented
- Auto-generated from TypeScript types

**Test Coverage:**
```typescript
// tests/authorization.spec.ts
- Student cannot access admin endpoints
- Lecturer can access own courses
- Coordinator can view institution data
- Invalid roles rejected
```

**Acceptance Criteria:**
- ✅ All API endpoints documented in Swagger
- ✅ RBAC enforced across all protected routes
- ✅ Audit logs track all user actions
- ✅ Postman collection available for testing

---

**Phase 1 Milestone: Authentication Ready** ✅
- Backend API server running
- JWT authentication working
- Institution detection middleware deployed
- RBAC middleware deployed
- API documentation complete
- Test coverage > 85%

**Gate Criteria:**
- ✅ All Sprint 1 tests passing
- ✅ API documentation 100% complete
- ✅ Code review approved by 2 engineers
- ✅ Deployment to staging successful

---

## Phase 2: Student Enrollment & Admission (Weeks 4-6)

### Objectives
- Student registration and profile management
- Admission workflow & application tracking
- Programme selection & level assignment
- Student guardian/emergency contact management

### Sprint 2.1: Institution & Student Profile Setup (Week 4)

**Deliverables:**
- Institution CRUD operations
- Multi-tenant isolation (institution_id scoping)
- Student profile creation
- Student information management
- Department hierarchy setup

**Backend Endpoints:**

```typescript
POST /api/institutions
{ name, code, country, city, timezone }

GET /api/institutions/:id
GET /api/institutions

POST /api/students
{ firstName, lastName, email, phone, dateOfBirth, gender, nationalId }

GET /api/students/:studentId
PUT /api/students/:studentId
{ address, phone, emergencyContact }
```

**Database Tables:**
- `institutions`
- `departments`
- `students`
- `student_guardians`

**Frontend Components:**
```jsx
<InstitutionForm />
<StudentRegistrationWizard />
<StudentProfilePage />
<GuardianManagementPanel />
```

**Acceptance Criteria:**
- ✅ Admins can create/manage institutions
- ✅ Students can complete registration with all required fields
- ✅ Student profiles editable after initial creation
- ✅ Multi-tenant isolation enforced (users see only their institution)
- ✅ Data validation on all inputs

---

### Sprint 2.2: Admission & Application Management (Week 5)

**Deliverables:**
- Application submission workflow
- Admission status tracking
- Entry requirement validation
- Decision notification system
- Admission letter generation

**Admission Workflow:**

```
1. Student submits application (programme, qualifications)
2. Admission officer reviews (check entry requirements)
3. Admission decision (approve/reject/conditional)
4. Student accepts/declines
5. Student transitions to enrolled status
6. Admission letter generated
```

**Backend Endpoints:**

```typescript
POST /api/admissions/applications
{ programmeId, qualificationHeld, qualificationScore }

GET /api/admissions/applications (coordinator view)
PUT /api/admissions/applications/:id (coordinator decision)
{ status: 'approved' | 'rejected' }

GET /api/admissions/:id (student view - own application)
```

**Database Tables:**
- `admissions`
- `programmes`
- `levels`

**Frontend Workflows:**
```jsx
<ApplicationSubmissionFlow />
<AdmissionDashboard (coordinator) />
<ApplicationStatusTracker (student) />
```

**Notifications:**
- Application submitted → Coordinator notification
- Decision made → Student email notification
- Automated reminders for pending decisions

**Acceptance Criteria:**
- ✅ Application submission validated
- ✅ Entry requirements checked automatically
- ✅ Admission decision process documented
- ✅ Students notified of decisions
- ✅ Admission letters can be generated as PDF
- ✅ Dashboard shows admission pipeline

---

### Sprint 2.3: Course Enrollment (Week 6)

**Deliverables:**
- Course catalog display
- Course enrollment management
- Prerequisite validation
- Enrollment confirmation workflow
- Student course schedule viewing

**Backend Endpoints:**

```typescript
GET /api/programmes/:programmeId/courses
GET /api/courses/:courseId (with prerequisites)

POST /api/course-enrollments
{ courseId, academicYear, semester }

GET /api/students/:studentId/enrollments (registered courses)
DELETE /api/course-enrollments/:id (drop course)
```

**Enrollment Validation:**
```typescript
// Check prerequisites
- If CS501 requires CS401, verify student completed CS401 with grade >= C
- Prevent double enrollment in same course
- Enforce course capacity limits
- Check academic standing (GPA requirements)
```

**Database Tables:**
- `courses`
- `course_enrollments`
- `levels`

**Frontend Components:**
```jsx
<CourseCatalog />
<CourseEnrollmentForm />
<StudentScheduleView />
<EnrollmentConfirmation />
```

**Test Cases:**
```typescript
// tests/enrollment.spec.ts
- Student can register for course without prerequisites
- Student blocked from course if prerequisite not met
- Same course cannot be enrolled twice
- Capacity limits enforced
- Withdrawal successful with deadline check
```

**Acceptance Criteria:**
- ✅ Students can view available courses
- ✅ Course enrollment validates prerequisites
- ✅ Enrollment deadlines enforced
- ✅ Course capacity limits respected
- ✅ Withdrawal transactions processed
- ✅ Enrollment history maintained

---

**Phase 2 Milestone: Student Enrollment Complete** ✅
- Student registration functional
- Admission workflow operational
- Course enrollment working
- Multi-tenant verified

**Gate Criteria:**
- ✅ All enrollment tests passing
- ✅ 50+ students can be created in test
- ✅ Enrollment workflow end-to-end tested
- ✅ Data integrity validated

---

## Phase 3: Academic Management (Weeks 7-9)

### Objectives
- Course management and lecturer assignments
- Grading system implementation
- Assessment & examination management
- Academic transcript generation
- Attendance tracking

### Sprint 3.1: Course & Lecturer Management (Week 7)

**Deliverables:**
- Course creation and metadata
- Lecturer assignment to courses
- Learning outcomes definition
- Course prerequisites setup
- Course materials / syllabus management

**Backend Endpoints:**

```typescript
POST /api/courses
{
  courseCode,
  courseTitle,
  creditUnits,
  semester,
  description,
  learningOutcomes,
  prerequisites,
  passMark
}

PUT /api/courses/:id/assign-lecturer
{ lecturerId }

GET /api/lecturers/:lecturerId/courses
GET /api/courses/:courseId/details
```

**Database Tables:**
- `courses` (updated with learning outcomes)
- `course_enrollments`

**Backend Implementation:**

```typescript
// src/modules/courses/courses.service.ts
- Create course with validation
- Assign lecturer to course
- Calculate GPA weights
- Archive old courses
```

**Frontend UI:**
```jsx
<CourseCreationForm />
<LecturerAssignmentForm />
<CourseDetailPage />
<SyllabusUploadComponent />
```

**Acceptance Criteria:**
- ✅ Coordinators can create/edit courses
- ✅ Lecturers can be assigned to courses
- ✅ Course capacity enforced
- ✅ Learning outcomes stored
- ✅ Course archive functionality

---

### Sprint 3.2: Grading System (Week 8)

**Deliverables:**
- Grade entry by lecturers
- Automatic grade calculation (CA + Exam)
- GPA computation (semester & cumulative)
- Grade scale configuration
- Academic standing assessment
- Grade approval workflow

**Grading Workflow:**

```
1. Lecturer enters continuous assessment scores (0-30)
2. Lecturer enters exam scores (0-70)
3. System calculates: Total = CA + Exam (0-100)
4. Automatic letter grade assignment (A, B, C, D, F)
5. Grade points calculated (5.0, 4.0, 3.0, 2.0, 1.0, 0.0)
6. Coordinator reviews & approves
7. Student sees grade
8. GPA automatically recalculated
```

**Backend Endpoints:**

```typescript
POST /api/grades (batch upload)
{
  courseId,
  studentId,
  continuousAssessment: 25,
  examScore: 65
}
→ Validates & auto-calculates total, letterGrade, gradePoints

GET /api/students/:studentId/grades
PUT /api/grades/:id (lecturer correction)
POST /api/grades/:id/approval (coordinator)

GET /api/students/:studentId/gpa
→ { semesterGPA, cumulativeGPA }
```

**Grade Calculation Engine:**

```typescript
// src/modules/grades/grade-calculator.ts

calculateLetterGrade(totalScore: number): string
- 80-100: A (5.0 points)
- 70-79: B (4.0 points)
- 60-69: C (3.0 points)
- 50-59: D (2.0 points)
- 0-49: F (0.0 points)

calculateGPA(gradePoints: number[], credits: number[]): number
→ sum(gradePoints × credits) / sum(credits)

determineAcademicStanding(gpa: number): string
- GPA >= 3.5: Excellent
- GPA 2.5-3.49: Good
- GPA 1.5-2.49: Probation
- GPA < 1.5: Suspension
```

**Database Tables:**
- `grades`
- `results`
- `exam_scores`

**Frontend Screens:**
```jsx
<GradeEntryForm /> (lecturer)
<GradeBatchUpload /> (coordinator)
<GradeApprovalDashboard /> (coordinator)
<StudentTranscriptView /> (student)
<GPACalculator /> (display)
```

**Test Coverage:**
```typescript
// tests/grading.spec.ts
- GPA calculation correct for 4-year program
- Academic standing transitions correct
- Grade approval workflow enforced
- Student cannot see unapproved grades
- Denied access to modify own grades
```

**Acceptance Criteria:**
- ✅ Lecturers can enter CA and exam scores
- ✅ System auto-calculates total score and grade
- ✅ GPA calculated correctly (semester + cumulative)
- ✅ Academic standing determined based on GPA
- ✅ Grade approval required before visibility
- ✅ Grade history audit trail maintained
- ✅ Transcript can be generated

---

### Sprint 3.3: Assessment & Attendance (Week 9)

**Deliverables:**
- Assignment creation and distribution
- Student assignment submission tracking
- Attendance marking system
- Class session scheduling
- Participation tracking
- Assessment analytics

**Backend Endpoints:**

```typescript
POST /api/courses/:courseId/assignments
{
  title,
  description,
  dueDate,
  totalMarks,
  weightPercentage
}

POST /api/assignments/:id/submissions
{ studentId, fileUrl, submissionDate }

GET /api/assignments/:id/submissions (lecturer view)

POST /api/class-sessions
{ courseId, sessionDate, sessionTime, location }

POST /api/attendance
{
  sessionId,
  studentId,
  status: 'present' | 'absent' | 'late' | 'excused'
}

GET /api/students/:id/attendance (attendance report)
```

**Attendance Calculations:**
```typescript
attendanceRate = totalPresent / totalSessions × 100
participationScore = (discussion_points / total_class_discussions) × 100
```

**Database Tables:**
- `assignments`
- `assignment_submissions`
- `class_sessions`
- `attendance_records`

**Frontend Components:**
```jsx
<AssignmentCreationForm />
<SubmissionTrackerView />
<AttendanceMarkingSheet />
<AttendanceReportView /> (student)
```

**Automated Processes:**
- Late submission notifications
- Attendance alerts (< 75% triggers warning)
- Participation calculations

**Acceptance Criteria:**
- ✅ Lecturers can create timed assignments
- ✅ Students can submit via file upload
- ✅ Late submissions tracked (apply penalty if configured)
- ✅ Attendance marked per session
- ✅ Attendance reports generated
- ✅ Alerts for low attendance triggered
- ✅ Participation tracked automatically

---

**Phase 3 Milestone: Academic Management Ready** ✅
- Course management complete
- Grading system operational
- Attendance tracking functional
- Transcripts generating

**Gate Criteria:**
- ✅ GPA calculations verified against manual samples
- ✅ 1,000+ grades processed without errors
- ✅ Attendance system tested with 500+ records
- ✅ Academic standing transitions correct

---

## Phase 4: Billing & Reports (Weeks 10-14)

### Objectives
- Fee structure definition and management
- Invoice generation and tracking
- Payment processing & receipts
- Financial dashboards & reporting
- Practicum site management

### Sprint 4.1: Fee Management & Invoicing (Week 10)

**Deliverables:**
- Fee structure definition (tuition, registration, exam)
- Automatic invoice generation
- Payment status tracking
- Invoice delivery (email, printable)
- Payment reminders

**Backend Endpoints:**

```typescript
POST /api/fee-structures
{
  feeType: 'tuition' | 'registration' | 'examination',
  academicYear,
  level,
  amount
}

GET /api/invoices (student view - own invoices)
GET /api/invoices (admin view - all)

POST /api/invoices/generate-batch
{ academicYear, level, feeType }

GET /api/invoices/:id/pdf (generate PDF)
```

**Invoice Generation Logic:**
```typescript
// Automatic invoice creation for:
1. Tuition fee (first day of academic year)
2. Registration fee (per semester)
3. Exam fee (per examination)

Invoice record:
{
  invoiceNumber: 'INV-2026-00001',
  studentId,
  amount: 500000.00,
  currency: 'NGN',
  dueDate: '2026-10-31',
  paymentStatus: 'unpaid',
  createdAt: timestamp
}
```

**Database Tables:**
- `fee_structures`
- `invoices`

**Frontend Screens:**
```jsx
<StudentInvoiceListView />
<InvoiceDetailView />
<InvoicePrintPreview />
<BillingDashboard /> (admin)
```

**Email Notifications:**
- Invoice issued notification
- Payment due reminder (7 days before)
- Overdue payment notification
- Payment confirmation receipt

**Acceptance Criteria:**
- ✅ Invoices auto-generated per academic year
- ✅ Correct amounts calculated per fee structure
- ✅ Students notified via email
- ✅ Invoice PDF downloadable
- ✅ Payment due dates respected

---

### Sprint 4.2: Payment Processing (Week 11)

**Deliverables:**
- Payment method configuration (bank transfer, card, cash)
- Payment recording & reconciliation
- Receipt generation & tracking
- Payment confirmation notifications
- Payment history report

**Payment Flow:**

```
1. Student receives invoice
2. Student makes payment (bank transfer, card, cash, check)
3. Payment recorded with reference number
4. Receipt generated automatically
5. Invoice marked as paid/partial
6. Student notified
```

**Backend Endpoints:**

```typescript
POST /api/payments
{
  invoiceId,
  amountPaid,
  paymentMethod,
  paymentReference
}

GET /api/invoices/:id (shows payment history)
GET /api/receipts/:id/pdf

POST /api/payments/reconcile (admin batching)
```

**Receipt Data:**
```typescript
{
  receiptNumber: 'RCP-2026-00001',
  invoiceNumber: 'INV-2026-00001',
  studentId,
  amount: 500000,
  paymentMethod: 'bank_transfer',
  paymentDate: timestamp,
  institutionCopy / studentCopy
}
```

**Database Tables:**
- `payments`
- `receipts`

**Payment Reconciliation:**
- Daily reconciliation with bank statements
- Identification of unmatched payments
- Automatic matching of transfers with payment reference

**Acceptance Criteria:**
- ✅ Payments recorded accurately
- ✅ Multiple payment methods supported
- ✅ Receipts generated automatically
- ✅ Payment status updated on invoice
- ✅ Reconciliation report available
- ✅ Partial payments tracked

---

### Sprint 4.3: Practicum Management (Week 12)

**Deliverables:**
- Practicum site registration & management
- Student practicum posting assignment
- Practicum logbook (daily activity tracking)
- Attendance in practicum sites
- Practicum evaluation by supervisors

**Practicum Workflow:**

```
1. Institution registers practicum sites (hospitals, clinics, industry)
2. Coordinator assigns students to sites (practicum posting)
3. Student completes daily practicum logbook entries
4. Supervisor verifies attendance & activities
5. Practicum completion evaluation
6. Student receives practicum certificate
```

**Backend Endpoints:**

```typescript
POST /api/practicum-sites
{
  siteName,
  siteType,
  location,
  supervisorId,
  capacity
}

POST /api/practicum-postings (bulk assign)
{
  studentIds: [1,2,3],
  siteId,
  startDate,
  endDate,
  hoursRequired: 480
}

POST /api/practicum-logbooks
{
  postingId,
  activityDate,
  activityDescription,
  hoursLogged
}

PUT /api/practicum-logbooks/:id/verify (supervisor)
{ verified: true }

GET /api/practicum-postings/:id (progress view)
```

**Database Tables:**
- `practicum_sites`
- `practicum_postings`
- `practicum_logbooks`

**Frontend Components:**
```jsx
<PracticumSiteForm /> (admin)
<PracticumAssignmentBulkForm /> (coordinator)
<LogbookEntryForm /> (student)
<SupervisorVerificationDashboard />
<PracticumProgressTracker />
```

**Automatic Calculations:**
- Total hours logged vs. required
- Completion percentage
- Practicum completion status (ongoing/completed/failed)

**Acceptance Criteria:**
- ✅ Practicum sites can be registered
- ✅ Students assigned to sites
- ✅ Daily logbook entries recorded
- ✅ Supervisor verification workflow enforced
- ✅ Hours tracking accurate
- ✅ Practicum completion status updated

---

### Sprint 4.4: Financial & Academic Reports (Week 13-14)

**Deliverables:**
- Revenue dashboards (invoices, payments, outstanding)
- Student financial statements (per semester)
- Enrollment analytics
- Academic performance reports
- Practicum completion reports
- Automated report generation
- Report scheduling & distribution

**Dashboard Metrics:**

```typescript
Financial Dashboard (Admin):
- Total revenue (MTD, YTD)
- Outstanding balance
- Payment collection rate
- Overdue invoices
- Revenue by programme

Academic Dashboard (Coordinator):
- Total students enrolled
- Completion rate
- Average GPA per programme
- Failure rate analysis
- Practicum completion rate

Student Dashboard (Student):
- Own outstanding balance
- Payment history
- Academic standing
- Grades progress
```

**Backend Endpoints:**

```typescript
GET /api/reports/revenue
{ fromDate, toDate, groupBy: 'month' | 'programme' }

GET /api/reports/enrollment
GET /api/reports/academic-performance
GET /api/reports/practicum-completion

POST /api/reports/export (CSV, PDF, Excel)
POST /api/reports/schedule (recurring)
```

**Database Tables:**
- `academic_reports` (cached analytics)

**Frontend Dashboards:**
```jsx
<FinancialDashboard />
<EnrollmentAnalytics />
<AcademicPerformanceReport />
<PracticumCompletionDashboard />
<ReportBuilder /> (custom queries)
```

**Scheduled Reports:**
- Monthly financial statement → sent to admin
- Semester academic report → sent to coordinators
- Performance notifications → sent to students

**Acceptance Criteria:**
- ✅ Dashboard metrics calculate correctly
- ✅ Reports can be exported (CSV, PDF, Excel)
- ✅ Data filters work (date range, programme, level)
- ✅ Performance acceptable (< 2 sec load time)
- ✅ Scheduled reports deliver on time

---

**Phase 4 Milestone: Production-Ready** ✅
- Billing system operational
- Reports generating
- Practicum management working
- Ready for pilot rollout

**Gate Criteria:**
- ✅ 1,000+ invoices processed successfully
- ✅ Payment reconciliation 100% accurate
- ✅ Report queries perform < 2 seconds
- ✅ Load testing passed (1,000 concurrent users)
- ✅ Security audit completed

**Pilot Deployment:**
- Single institution (100 students)
- All features enabled
- 2-week validation period
- Daily support monitoring

---

## Phase 5: Scaling & Production (Weeks 15-20)

### Objectives
- Production deployment & infrastructure
- Multi-institution scaling
- Advanced analytics & AI-driven insights
- System optimization & monitoring
- User training & documentation

### Sprint 5.1: Production Infrastructure (Week 15)

**Deliverables:**
- Cloud deployment (AWS/GCP/Azure)
- Database replication & backups
- Load balancing & auto-scaling
- CDN for static assets
- SSL/TLS certificates
- Monitoring & alerting
- Log aggregation

**Infrastructure Setup:**

```dockerfile
# Docker containerization
- Backend service (Express.js)
- Frontend service (React)
- PostgreSQL database
- Redis cache
- Nginx reverse proxy

# Kubernetes orchestration (optional scaling)
- Deployment manifests
- Service definitions
- Persistent volume claims
- Auto-scaling policies
```

**Monitoring Stack:**
```yaml
- Prometheus (metrics)
- Grafana (dashboards)
- ELK Stack (logging)
- Sentry (error tracking)
- New Relic / DataDog (APM)
```

**Backup Strategy:**
- Daily automated database backups
- 30-day retention
- Cross-region replication
- Monthly backup verification
- RTO: 4 hours, RPO: 1 hour

**Acceptance Criteria:**
- ✅ Infrastructure reproducible via code
- ✅ Auto-scaling works (scales from 100 → 10K users)
- ✅ Database backups automated & tested
- ✅ Monitoring dashboard live
- ✅ Alerts configured for all error scenarios

---

### Sprint 5.2: Multi-Institution Federation (Week 16)

**Deliverables:**
- Institution network setup
- Cross-institutional data sharing (opt-in)
- Unified reporting across network
- Student transfer workflows
- Network analytics dashboard

**Federation Model:**

```typescript
// One institution can belong to one network
// Network can have multiple institutions
// Enables:
- Cross-institution student transfers
- Shared course catalogs
- Unified reporting
- Bulk operations across network

Example: ASUU Network
- University of Lagos
- University of Ibadan
- University of Nigeria
- Share practicum sites & courses
```

**Backend Endpoints:**

```typescript
POST /api/networks (admin only)
{ networkName, description }

POST /api/networks/:id/members
{ institutionIds: [1, 2, 3] }

GET /api/networks/:id/analytics
→ Aggregated metrics across institutions

POST /api/student-transfers (cross-institution)
{ fromInstitution, toInstitution, studentId }
```

**Database Tables:**
- `institution_networks`
- `network_members`

**Acceptance Criteria:**
- ✅ Networks can be created & configured
- ✅ Member institutions added/removed
- ✅ Cross-institution queries work
- ✅ Data isolation maintained (no data leakage)
- ✅ Network analytics dashboard functional

---

### Sprint 5.3: Advanced Analytics & Optimization (Week 17)

**Deliverables:**
- Grade prediction analytics (machine learning)
- Student at-risk identification
- Course recommendation engine
- Performance optimization (database query tuning)
- Full-text search (Meilisearch or Elasticsearch)

**ML Features:**

```typescript
Grade Prediction Model:
- Input: Student's historical grades, attendance, engagement
- Output: Predicted GPA for upcoming semester
- Use case: Early intervention for at-risk students

Student At-Risk Detection:
- Flags: Low attendance (< 75%), Failed 2+ courses, Low GPA trend
- Action: Auto-notify coordinator for intervention

Course Recommendation:
- Based on: Programme requirements, student performance, preferences
- Display: Suggested electives, prerequisite alternatives
```

**Performance Optimizations:**
- Database query indexing strategy
- Redis caching for frequently accessed data
- API response compression
- Frontend code splitting and lazy loading
- Image optimization

**Search Implementation:**
```typescript
// Meilisearch indexing
- Students by name, email, student_id
- Courses by code, title, description
- Institutions by name, code
- Real-time search with typo tolerance
```

**Acceptance Criteria:**
- ✅ Grade prediction accuracy > 80%
- ✅ At-risk detection sensitivity > 90%
- ✅ Search results < 100ms
- ✅ API response time < 500ms (99th percentile)
- ✅ Frontend load time < 3 seconds

---

### Sprint 5.4: User Training & Documentation (Week 18)

**Deliverables:**
- User documentation (admin, student, lecturer, coordinator guides)
- Video tutorials
- Knowledge base / FAQ
- API documentation (OpenAPI + SDKs)
- Administrator onboarding training

**Documentation Structure:**

```
/docs
├── admin-guide/
│   ├── institution-setup.md
│   ├── user-management.md
│   ├── financial-configuration.md
│   └── reporting.md
├── lecturer-guide/
│   ├── course-management.md
│   ├── grade-entry.md
│   └── practicum-supervision.md
├── student-guide/
│   ├── enrollment.md
│   ├── course-registration.md
│   ├── grade-viewing.md
│   └── payment.md
├── coordinator-guide/
│   ├── admission-management.md
│   ├── academic-planning.md
│   └── institution-reports.md
├── api-docs/
│   ├── openapi.yaml
│   ├── authentication.md
│   └── rate-limiting.md
└── deployment/
    ├── docker-setup.md
    ├── kubernetes.md
    └── monitoring.md
```

**Training Materials:**
- Admin training (2 days)
- Lecturer training (1 day)
- Student orientation (0.5 days)
- Coordinator workshop (1.5 days)

**Acceptance Criteria:**
- ✅ All user guides completed
- ✅ 10+ video tutorials available
- ✅ API documentation complete with examples
- ✅ FAQ covers 80% of common questions
- ✅ Support ticketing system ready

---

### Sprint 5.5: Full Production Launch & Optimization (Weeks 19-20)

**Deliverables:**
- Production data migration (historical records)
- Cutover from legacy system
- 24/7 support team on-call
- Performance monitoring & tuning
- Post-launch bug fixes & iterations

**Launch Checklist:**

```
Week 19 (Staging):
- ✅ Load testing: 10,000 concurrent users
- ✅ Security testing: Penetration test completed
- ✅ Data migration: Historical data verified
- ✅ User acceptance testing (UAT) passed
- ✅ Support team trained
- ✅ Crisis communication plan ready

Week 20 (Production Go-Live):
- ✅ Cutover completed successfully
- ✅ No data loss
- ✅ Systems stable (< 0.1% error rate)
- ✅ Support response time < 2 hours
- ✅ Monitoring dashboards active
```

**Post-Launch Processes:**
- Daily error monitoring reviews
- Weekly performance reports
- Monthly feature refinements
- Quarterly infrastructure upgrades

**Acceptance Criteria:**
- ✅ All institutions migrated successfully
- ✅ Zero data loss during cutover
- ✅ System uptime > 99.9%
- ✅ Support response time SLA met
- ✅ User satisfaction score > 4.0/5.0

---

**Phase 5 Complete: System Live in Production** ✅

---

## Quality Assurance & Testing Strategy

### Test Coverage Requirements

| Layer | Tool | Target Coverage |
|-------|------|-----------------|
| Unit | Jest | > 85% |
| Integration | Jest | > 70% |
| E2E | Playwright | All critical paths |
| Load | k6 | 10,000 concurrent users |
| Security | OWASP ZAP | No critical/high issues |

### Test Examples

```typescript
// Student Enrollment Test Journey
test('student-enrollment-journey.spec.ts', () => {
  // 1. Student registers
  registerStudent({ email, password });
  
  // 2. Student applies to programme
  submitAdmission({ programmeId, qualifications });
  
  // 3. Coordinator approves
  approveAdmission({ admissionId });
  
  // 4. Student enrolls in courses
  enrollCourses({ courseIds: [CS101, CS102] });
  
  // 5. Lecturer enters grades
  submitGrades({ courseId, grades });
  
  // 6. Student views transcript
  expect(studentGPA).toBeGreaterThan(0);
});
```

### Acceptance Test Criteria

```typescript
// Grade Calculation Test
test('GPA calculation is correct', () => {
  // Input: 4 courses, known scores
  const student = createTestStudent();
  enrollCourses(student, testCourses);
  submitGrades(student, testGrades);
  
  // Assert: GPA calculation matches manual calculation
  expect(student.gpa).toBe(3.45);
});
```

---

## Risk Management

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Data migration failure | High | Dry-run migration, rollback plan ready |
| Performance degradation | High | Load testing, auto-scaling, caching |
| Security breach | Critical | Penetration testing, encryption at rest/transit |
| User adoption | Medium | Training, documentation, support team |
| Integration challenges | Medium | Early API testing, mock servers ready |

---

## Success Metrics

**Technical KPIs:**
- System uptime: > 99.9%
- Page load time: < 2 seconds
- API response time (p99): < 500ms
- Build time: < 10 minutes

**Business KPIs:**
- User adoption rate: > 80% within 3 months
- Support ticket response time: < 2 hours
- User satisfaction (NPS): > 50
- Cost per transaction: < 10 NGN

**Data Quality:**
- Data completeness: 99.5%
- Grade reconciliation: 100%
- Payment reconciliation: 100%

---

## Summary

**20-Week Implementation Path:**
1. **Weeks 1-3**: Foundation & authentication ✅
2. **Weeks 4-6**: Student enrollment ✅
3. **Weeks 7-9**: Academic management ✅
4. **Weeks 10-14**: Billing & practicum ✅ (Pilot at end)
5. **Weeks 15-20**: Production scaling ✅

**Deliverables:**
- ✅ Production-grade Express.js + PostgreSQL backend
- ✅ Modern React frontend with real-time features
- ✅ Complete school records management system
- ✅ Multi-tenant institution support
- ✅ Comprehensive reporting & analytics
- ✅ 24/7 monitoring & alerting

**Team Velocity:**
- 2 sprints per week (3-4 weeks per phase)
- Daily standups for coordination
- Weekly demo with stakeholders
- Code reviews on all PRs (2 approvals minimum)

---

## Appendix: Database Migration Path

```sql
-- Week 1: Create auth & audit tables
CREATE TABLE users, user_sessions, audit_logs

-- Week 2: Create institution & enrollment tables
CREATE TABLE institutions, departments, programmes, levels, 
            students, admissions, student_guardians

-- Week 3: Create course & grading tables
CREATE TABLE courses, course_enrollments, grades, results

-- Week 4: Create assessment tables
CREATE TABLE assignments, assignment_submissions, examinations

-- Week 5: Create attendance & practicum tables
CREATE TABLE class_sessions, attendance_records, 
            practicum_sites, practicum_postings

-- Week 6: Create billing tables
CREATE TABLE fee_structures, invoices, payments, receipts

-- Week 7: Create notification & report tables
CREATE TABLE notifications, email_logs, academic_reports

-- Final: Create federation & certificate tables
CREATE TABLE institution_networks, network_members, 
            transcripts, certificates
```

---

**Document Created**: March 13, 2026  
**Version**: 1.0 — Schema-Based Implementation Plan  
**Status**: ✅ Ready for 20-Week Rollout
