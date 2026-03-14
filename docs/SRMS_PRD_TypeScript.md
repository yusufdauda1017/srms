# SRMS — Product Requirements Document

**School Records Management System**  
*Comprehensive School Administration & Academic Management Platform*

---

## Executive Summary

SRMS is a modern, cloud-native school records management system designed for educational institutions (universities, colleges, polytechnics, secondary schools) to streamline student enrollment, academic records management, course administration, grading, billing, and institutional reporting.

**Vision**: Transform school administration through intuitive digital systems that reduce manual paperwork, improve data accuracy, enable data-driven decision-making, and enhance the student experience.

**Target Users**: Students, lecturers, coordinators, department heads, academic deans, finance officers, administrators

**Release Timeline**: 20 weeks from project start  
**Target Markets**: Nigeria (primary), East Africa region  
**Business Model**: SaaS with per-student or per-institution licensing

---

## Market Analysis

### Target Market Size
- **Nigeria**: ~50 universities, ~120 polytechnics, ~300 colleges
- **East Africa**: ~200 higher education institutions
- **Secondary Schools**: ~10,000 schools in target regions

### Problem Statement

**Current Challenges (Without SRMS):**
1. **Manual Record Keeping**: Student records in physical files or unstructured spreadsheets
2. **Data Inconsistency**: Duplicate student records, conflicting GPA calculations
3. **Limited Visibility**: Administrators cannot easily track student progress, enrollment trends
4. **Billing Delays**: Manual invoicing delays, difficulty tracking payments
5. **Communication Gaps**: No centralized notification system for academic events
6. **Compliance Risk**: Difficulty maintaining audit trails for financial/academic records
7. **Limited Analytics**: No data-driven insights for institutional planning
8. **Practicum Coordination**: Manual tracking of student clinical/practicum postings

### SRMS Value Proposition

| Pain Point | SRMS Solution | Impact |
|-----------|--------------|--------|
| Manual record keeping | Digital student profiles, searchable database | 80% reduction in admin time |
| Data inconsistency | Single source of truth with validation | 100% data accuracy |
| Poor visibility | Real-time dashboards & reports | Faster decision-making |
| Billing delays | Automated invoice generation & tracking | 50% collection improvement |
| Communication gaps | Automated notifications & announcements | Better student engagement |
| Compliance gaps | Immutable audit logs for all transactions | Audit-ready system |
| No analytics | Built-in analytics & reporting | Data-driven planning |
| Practicum chaos | Structured logbook & supervisor tracking | Better student outcomes |

---

## Product Overview

### Core Features

#### 1. Student Management
- **Student Registration**: Full enrollment workflow with validation
- **Admission Management**: Application tracking and approval workflow
- **Student Profiles**: Comprehensive student information management
- **Multi-Programme Support**: Students can pursue multiple qualifications
- **Status Tracking**: Active, inactive, graduated, withdrawn status management

#### 2. Academic Management
- **Course Management**: Create, organize, assign lecturers to courses
- **Prerequisites**: Automatic validation of course prerequisites
- **Enrollment**: Course registration with capacity management
- **Grading System**: Continuous assessment + exam scores → automatic GPA calculation
- **Transcripts**: Generate official academic transcripts
- **Academic Standing**: Automatic classification (good standing, probation, suspension)

#### 3. Attendance & Participation
- **Class Sessions**: Schedule and track class meetings
- **Attendance Marking**: Simple one-click marking for lecturers
- **Attendance Reports**: View attendance trends by student/course
- **Low Attendance Alerts**: Auto-notification when attendance falls below threshold
- **Participation Track**: Record student class participation

#### 4. Assessment Management
- **Assignments**: Create timed assignments with due dates
- **Submission Tracking**: Students submit via file upload, lecturers grade
- **Examinations**: Schedule exams and enter exam scores
- **Assessment Analytics**: Identify weak students early

#### 5. Practicum & Clinical Postings
- **Site Management**: Register practicum sites (hospitals, clinics, industry)
- **Student Assignments**: Assign students to practicum sites
- **Logbook Tracking**: Students log daily activities with supervisor verification
- **Hours Tracking**: Monitor total hours completed vs. required
- **Evaluation**: Supervisor ratings and feedback

#### 6. Billing & Payment
- **Fee Structure**: Define fees per programme, level, academic year
- **Automatic Invoicing**: Auto-generate invoices for all students
- **Payment Tracking**: Record payments and mark invoices as paid
- **Receipt Generation**: Email or print payment receipts
- **Payment Reminders**: Auto-send due date and overdue notifications
- **Financial Dashboard**: Revenue, collection rate, outstanding balance

#### 7. Reporting & Analytics
- **Student Dashboards**: Own grades, transcripts, account balance
- **Lecturer Dashboards**: Grade entry, attendance, class performance
- **Coordinator Dashboards**: Enrollment trends, academic performance
- **Finance Dashboards**: Revenue, collections, outstanding amount
- **Custom Reports**: Export data (CSV, PDF, Excel)
- **Predictive Analytics**: Identify students at risk of failure

#### 8. Notifications & Communication
- **Email Notifications**: Grades released, payments due, assignments submitted
- **SMS Notifications**: Urgent notifications (low attendance, overdue payments)
- **In-App Notifications**: Real-time notifications visible in dashboard
- **Announcement Broadcast**: Send institution-wide announcements
- **Scheduled Reminders**: Auto-reminders for key deadlines

#### 9. Multi-Tenant Support
- **Institution Isolation**: Complete data separation by institution
- **Institution Networks**: Optional federation for cross-institutional sharing
- **Customizable Settings**: Per-institution grading scales, billing currencies, academic calendars

---

## System Architecture

The SRMS platform consists of **two major portals**, both accessing a single centralized database to ensure seamless data transfer and consistency.

### Portal 1: Admission Application Portal

**Subdomain Example**: `apply.institute.edu.ng`

**Purpose**: Handle new student admissions workflow

**Key Features**:
- Student registration and account creation
- Online application form completion
- Document upload (certificates, photos, identification)
- Application form fee payment
- Payment receipt generation
- Application tracking and status monitoring
- Unique Application Form Number assignment (e.g., `APP-2026-4F9X2K`)
- Downloadable application verification documents

**User Role**: Prospective Students (unauthenticated applicants)

**Process Flow**:
1. Prospective student creates account
2. Student pays application form fee (various payment methods: bank transfer, card, online gateway)
3. Student completes and submits application form
4. System generates unique application form number
5. Student downloads application and biodata forms for printing (if required)
6. Admission Officer reviews and approves/rejects
7. Approved student receives admission notification
8. Student proceeds to main portal with credentials

---

### Portal 2: Main Student Portal / Academic System

**Subdomain Example**: `portal.institute.edu.ng`

**Purpose**: Central academic and administrative operations

**Key Features**:
- Student course registration and enrollment
- School fees and acceptance fee payments
- Automatic registration number generation (e.g., `HIT/GMB/CS/2026/0145`)
- Result viewing and transcript download
- Academic records access
- Course registration slips
- Admission letter download
- Class schedule and enrollment management
- Automatic registration number assignment after school fee payment

**User Roles**: Admitted Students, Lecturers, Academic Staff, Administrators

**Key Activities**:
- Course registration per semester
- Fee payment and receipt generation
- Result processing and GPA/CGPA calculation
- Academic session management (e.g., 2025/2026, 2026/2027)
- Semester-based course enrollment
- Automatic registration number generation

---

### Database Integration

**Single Centralized Database**: Both portals connect to the same PostgreSQL database

**Data Flow**:
- Application Portal → Application data stored in `applications` table
- Applicant approved → `students` table created
- Student logs into Main Portal with registration number
- All academic data (enrollments, grades, payments) stored in unified schema
- Real-time data consistency across both portals

**Benefits**:
- ✅ Seamless transition from applicant to student
- ✅ No manual data re-entry
- ✅ Admission data automatically available in academic system
- ✅ Payment history accessible across portals
- ✅ Complete audit trail for compliance

---

## Design Principles

### 1. User-Centric Design
- **Minimal Clicks**: Core workflows completable in 3-5 clicks
- **Familiar Patterns**: Follow established web UI conventions
- **Mobile-Responsive**: Works on desktop, tablet, mobile
- **Accessible**: WCAG 2.1 AA compliance (keyboard navigation, screen readers)

### 2. Data Integrity
- **Validation**: All inputs validated before storage
- **Immutability**: Financial & academic records cannot be deleted (only audited corrections)
- **Referential Integrity**: Database constraints prevent orphaned records
- **Audit Trail**: All changes logged with timestamp, user, and change details

### 3. Performance
- **Page Load < 2 seconds**: All pages load within 2 seconds
- **Search < 100ms**: Full-text search results in under 100ms
- **Concurrent Users**: Support 10,000+ simultaneous users
- **Uptime**: 99.9% SLA (maximum 8 hours downtime/year)

### 4. Security
- **Authentication**: JWT-based with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Encryption**: SSL/TLS for transit, AES-256 for sensitive data at rest
- **Password Security**: bcrypt hashing with 10+ rounds
- **Password Policy**: Minimum 8 characters, special characters required
- **Session Management**: Auto-logout after 30 minutes inactivity

### 5. Scalability
- **Horizontal Scaling**: Stateless servers enable easy scaling
- **Database Replication**: Master-slave for read/write splitting
- **Caching**: Redis for session and frequently accessed data
- **CDN**: Static assets served via CDN for global users

### 6. Reliability
- **Automated Backups**: Daily database backups with 30-day retention
- **Disaster Recovery**: RTO 4 hours, RPO 1 hour
- **Health Monitoring**: 24/7 uptime monitoring with alerts
- **Auto-Failover**: Automatic failover to standby database

### 7. Compliance
- **Data Privacy**: GDPR-compliant (right to access, deletion, portability)
- **Audit Logs**: Track all user actions for compliance
- **Export Capability**: Export all user data in standard formats
- **Retention Policies**: Configurable data retention periods

---

## System User Roles & Permissions

The SRMS platform implements **role-based access control (RBAC)** with 9 distinct user roles, each having defined permissions and responsibilities. This ensures that every user accesses only features relevant to their responsibilities.

### 1. Super Administrator
**Authority Level**: Highest

**Responsibilities**:
- Full system control and configuration
- Manage all user accounts and roles
- Configure system-wide settings
- Monitor system activity and performance
- Manage security and backups
- Assign institutional roles to staff members
- System maintenance and updates

**Modules Accessible**: All

**Key Permissions**:
- ✓ Create/Edit/Delete users
- ✓ Configure system settings
- ✓ View all audit logs
- ✓ Manage backups and recovery
- ✓ Manage SSL certificates and domains
- ✓ View all financial reports
- ✓ System monitoring dashboard

---

### 2. ICT Manager / Director
**Authority Level**: Very High (Below Super Admin)

**Responsibilities**:
- Oversee system performance and uptime
- Manage technical configuration
- Monitor system logs and security events
- Manage integrations and API connections
- Assist super admin in system maintenance
- Database monitoring and optimization

**Modules Accessible**: System monitoring, Technical configuration, Logs

**Key Permissions**:
- ✓ View system logs and audit trails
- ✓ Configure technical settings
- ✓ Monitor database performance
- ✓ Manage API integrations
- ✓ View server metrics
- ✗ User financial transactions
- ✗ Student academic records (unless assigned as Registrar)

---

### 3. Provost / Registrar
**Authority Level**: High

**Responsibilities**:
- Monitor overall academic and administrative activities
- Approve institutional reports
- Access financial summaries
- Monitor admission statistics
- Review student academic records
- Approve final results and graduation lists
- Oversee academic policies

**Modules Accessible**: Academic records, Admissions, Results, Reports, Financial summaries

**Key Permissions**:
- ✓ View all student academic records
- ✓ View all results and transcripts
- ✓ Approve result publications
- ✓ Generate academic reports
- ✓ View admission statistics
- ✓ Generate graduation lists
- ✓ View financial summaries
- ✗ Modify student grades directly
- ✗ Delete records
- ✗ Modify system settings

---

### 4. Accountant / Bursary Officer
**Authority Level**: High (Financial Operations)

**Responsibilities**:
- Manage all payments and financial transactions
- Monitor student school fees and balances
- Record institutional expenses
- Generate financial reports
- Verify payment receipts
- Track revenue streams
- Manage payment methods and channels

**Modules Accessible**: Payments, Billing, Financial reports

**Payments Handled**:
- Application form fees
- Acceptance fees
- School fees (tuition)
- Other institutional charges
- Departmental fees

**Key Permissions**:
- ✓ View all payment transactions
- ✓ Generate payment receipts
- ✓ Process refunds
- ✓ Generate financial reports
- ✓ View student fee balances
- ✓ Generate revenue summaries
- ✓ Export financial data
- ✗ Modify grades or academic records
- ✗ Approve admissions
- ✗ Delete financial records

---

### 5. Admission Officer
**Authority Level**: Medium-High

**Responsibilities**:
- Review student applications
- Verify submitted documents
- Approve or reject applications
- Communicate admission decisions
- Manage admission lists
- Generate admission notifications

**Modules Accessible**: Applications, Admissions, Admission portal data

**Key Permissions**:
- ✓ View all applications
- ✓ Approve/Reject applications
- ✓ View uploaded documents
- ✓ Verify applicant information
- ✓ Generate admission letters
- ✓ Generate admission lists
- ✓ Send admission notifications
- ✗ Modify student grades
- ✗ Access financial transactions
- ✗ Access academic records (until approvedy)

---

### 6. Head of Department (HOD)
**Authority Level**: Medium

**Responsibilities**:
- Assign courses to lecturers
- Monitor departmental courses
- Supervise departmental lecturers
- Verify departmental results
- Manage course structures
- Monitor student progression in department

**Modules Accessible**: Department courses, Lecturer assignments, Results (department level), Student progress

**Key Permissions**:
- ✓ View department courses
- ✓ Assign lecturers to courses
- ✓ View department results
- ✓ Verify department results
- ✓ View student progress (department)
- ✓ Generate department reports
- ✓ Manage course structures
- ✗ Modify grades directly
- ✗ Access other departments
- ✗ Manage institution-wide settings

---

### 7. Examination Officer
**Authority Level**: Medium

**Responsibilities**:
- Manage examination schedules
- Verify submitted results from lecturers
- Compile semester results
- Process GPA and CGPA calculations
- Prepare academic transcripts
- Generate result sheets
- Monitor result deadlines

**Modules Accessible**: Results, GPA calculation, Transcripts, Result verification

**Key Permissions**:
- ✓ View submitted results
- ✓ Verify results accuracy
- ✓ Calculate GPA/CGPA
- ✓ Generate transcripts
- ✓ Publish results
- ✓ Generate result sheets
- ✓ View academic standing (probation, etc.)
- ✗ Modify grades (only verify)
- ✗ Approve admissions
- ✗ Access financial data

---

### 8. Lecturer
**Authority Level**: Medium (Classroom Level)

**Responsibilities**:
- Teach assigned courses
- Assess student performance
- Upload continuous assessment (CA) scores
- Upload examination scores
- Submit final results
- View registered students
- Communicate with students

**Modules Accessible**: Assigned courses, Student lists, Grading, Results

**Assessment Types Entered**:
- **Continuous Assessment (CA)**: Assignments, quizzes, practical exams
- **Examination Score**: Final exam marks
- **System Calculation**: Total = CA + Exam (automatic)

**Key Permissions**:
- ✓ View assigned courses
- ✓ View registered students (in their courses)
- ✓ Upload CA scores
- ✓ Upload exam scores
- ✓ View submitted scores (personal courses only)
- ✓ Download class lists
- ✗ Modify grades after submission
- ✗ View grades from other courses
- ✗ Access financial data
- ✗ Modify course structure

---

### 9. Student
**Authority Level**: Lowest (Personal Access Only)

**Objectives**:
- Apply for admission
- Pay fees
- Register courses
- View academic records
- Download documents
- Track progress

**Modules Accessible**: Application (if applicable), Course registration, Fees, Results, Profile

**Student Portal Activities**:
1. **Admission Phase**: 
   - Apply for admission (via Apply portal)
   - Pay application form fee
   - Upload documents
   - Track application status

2. **Post-Admission Phase**:
   - Pay acceptance fee
   - Access main student portal
   - Download admission letter
   - Pay school fees
   - Receive automatic registration number

3. **Academic Phase**:
   - Register courses each semester
   - View course schedule
   - View grades and results
   - Download transcripts
   - Download course registration slips

**Key Permissions**:
- ✓ View own profile
- ✓ Register courses
- ✓ View own grades and results
- ✓ Download own transcripts
- ✓ Pay fees
- ✓ View own payment history
- ✓ Download own documents
- ✓ Update own profile information
- ✗ View other students' records
- ✗ Modify grades
- ✗ Unenroll from courses (after deadline)

---

### Permissions Matrix

| Role | Student Records | Grades | Admissions | Payments | Reports | System Settings |
|------|-----------------|--------|-----------|----------|---------|-----------------|
| Super Admin | Full | Full | Full | Full | Full | Full |
| ICT Manager | Logs Only | No | No | Logs Only | Logs Only | Full |
| Provost/Registrar | View All | View All | View | View | Full | No |
| Accountant | Payment Only | No | No | Full | Full | No |
| Admission Officer | View | No | Full | No | Admission Only | No |
| HOD | Dept Only | View Dept | View | No | Dept Only | No |
| Exam Officer | View All | Process/Verify | No | No | Results Only | No |
| Lecturer | Own Courses | Add to Own | View | No | No | No |
| Student | Own Only | View Own | Own | Own | Own Only | Own Profile |

---

## User Personas & Workflows

### Persona 1: Student (Ahmed)
**Demographics**: 19 years old, 2nd year undergraduate, Technology-savvy

**Goals**:
- View grades immediately after exams
- Know registration deadline for next semester
- Pay tuition online
- Download transcript

**Workflow**:
1. Logs in via email/password
2. Views dashboard: GPA, pending balance, course schedule
3. Checks grades (released by lecturer → visible)
4. Enrolls in new courses (shows prerequisites)
5. Pays tuition (receives email receipt)
6. Downloads transcript (PDF emailed)

**Pain Points**: Long wait for results, manual enrollment queues, lost receipts

**Success Metric**: "I completed enrollment in 5 minutes and received my receipt instantly"

---

### Persona 2: Lecturer (Dr. Okafor)
**Demographics**: 45 years old, 10+ years teaching experience, moderate tech comfort

**Goals**:
- Enter student grades efficiently
- See which students are struggling
- Track attendance
- Communicate with students

**Workflow**:
1. Logs in to dashboard
2. Views enrolled students in courses
3. Enters continuous assessment scores (spreadsheet upload or manual)
4. Enters exam scores (same)
5. System auto-calculates grades & GPA
6. Reviews students in danger of failing
7. Sends announcement to encourage attendance

**Pain Points**: Complex grade entry process, cannot see attendance patterns

**Success Metric**: "I entered 100 students' grades in 30 minutes without errors"

---

### Persona 3: Coordinator (Chioma)
**Demographics**: 32 years old, department coordinator, highly organized

**Goals**:
- Oversee all students in programme
- Track admission pipeline
- Ensure academic standards
- Generate performance reports
- Coordinate practicum

**Workflow**:
1. Logs in to dashboard
2. Views enrollment metrics (400 students, 85% active)
3. Monitors admissions (50 pending applications)
4. Approves outstanding applications
5. Assigns students to practicum sites
6. Views practicum completion dashboard (90% finished, 10% ongoing)
7. Exports semester performance report
8. Identifies students below probation GPA → sends intervention notice

**Pain Points**: Manual tracking of admissions, no early warning system

**Success Metric**: "I identified 8 at-risk students and sent interventions before failures occurred"

---

### Persona 4: Finance Officer (Funke)
**Demographics**: 38 years old, accountant, detail-oriented

**Goals**:
- Track tuition revenue
- Monitor payment collections
- Reconcile payments against invoices
- Generate financial reports
- Manage fee structures

**Workflow**:
1. Logs in to dashboard
2. Views KPIs: Total revenue (₦500M YTD), collection rate (92%), outstanding (₦40M)
3. Reviews overdue invoices (₦40M from 150 students)
4. Sends auto-reminders to students with overdue balances
5. Reconciles bank transfers with invoice payments
6. Exports revenue report for management review
7. Updates fee structure for next academic year

**Pain Points**: Manual reconciliation, payment delays, no payment forecasting

**Success Metric**: "Reconciliation took 2 hours (was 1 week manual process), collection rate improved to 95%"

---

## Feature Detail Specifications

### Student Admission Process (Detailed Workflow)

The admission process spans two portals and multiple steps, from application through acceptance to main portal access.

#### **Phase 1: Application Portal Registration**
**Where**: `apply.institute.edu.ng`  
**Who**: Prospective Student (Unauthenticated)  
**Duration**: Day 1

```
Step 1: Student visits admission portal
  → Student clicks "Create Account" or "New Applicant"
  
Step 2: Account Creation
  Required information:
  - Full name
  - Phone number
  - Email address (optional but recommended)
  - Password (min 8 characters)
  
Step 3: Email Verification
  → System sends verification email
  → Student clicks email link
  → Account activated and ready for application
  
System Output: User account created with applicant status
```

#### **Phase 2: Application Form Fee Payment**
**Duration**: Day 1-2

```
Step 1: Student logs into admission portal
  → Credentials: Email/Phone + Password
  
Step 2: Dashboard shows notification
  "Payment Required: Complete Application Form Fee"
  
Step 3: Payment Process
  - Student selects payment method:
    * Bank transfer
    * Online payment gateway (credit/debit card)
    * Mobile money / USSD
  - System displays unique payment reference
  - Student completes payment
  - Payment processor notifies system
  
Step 4: Payment Verification
  - System confirms payment receipt
  - Unique payment receipt generated
  
System Output: 
  - Payment receipt (downloadable PDF)
  - Access granted to application form
```

#### **Phase 3: Application Form Completion**
**Duration**: Day 2-7

```
Step 1: Student clicks "Fill Application Form"
  
Step 2: Personal Information Section
  - Full name
  - Gender (Male/Female/Other)
  - Date of birth
  - State of origin
  - Local government area
  - Contact information (phone, email)
  
Step 3: Academic Background Section
  - Previous school attended (name, location)
  - Qualification (O'Level, WAEC, JAMB, etc.)
  - Exam board
  - Year taken
  - Grade/Score
  - Subject results
  
Step 4: Document Upload
  Required documents:
  - Passport photograph (JPG, PNG, <2MB)
  - Certificate or exam results (PDF, <5MB)
  - Identification document (PDF, <5MB)
  - Optional: Previous transcript, references
  
Step 5: Form Submission
  - System validates all fields
  - Shows "Review & Submit" summary
  - Student confirms accuracy
  - Form submitted
  
System Output: 
  - Unique Application Form Number generated (e.g., APP-2026-4F9X2K)
  - Confirmation email sent with form number
```

#### **Phase 4: Downloadable Documents**
**Immediate After Submission**

```
Student can download:
1. Application Form (for printing if required)
2. Biodata Form (for printing if required)
3. Payment Receipt (PDF)

Student can print and submit physical copies if institution requires hardcopy submission.

System Output:
  - All documents in PDF format
  - Watermarked with application form number
  - Timestamped
```

#### **Phase 5: Admission Review (Admission Officer)**
**Duration**: Day 8-20  
**Who**: Admission Officer role

```
Step 1: Admission Officer logs in (staff portal)
  → Views "Pending Applications" queue
  
Step 2: Review Application
  - View all submitted information
  - Review uploaded documents (view/download)
  - Verify qualifications meet entry requirements
  - Check document authenticity
  
Step 3: Decision
  Possible actions:
  - ✓ Approve (move to admitted status)
  - ✗ Reject (with reason)
  - ⏳ Pending (request more info from applicant)
  
Step 4: Notification
  - System auto-generates decision letter
  - Sends decision email to applicant
  - Update application status in system
  
System Output:
  - Application status changed (Pending → Approved/Rejected)
  - Applicant notified via email
```

#### **Phase 6: Approved Applicant Transitions to Main Portal**
**Duration**: Day 21+  
**Who**: Approved Applicant (now becoming Student)

```
Step 1: Student receives "Admission Approved" email
  Email contains:
  - Admission letter
  - Next steps
  - Main portal access instructions
  - Temporary credentials for main portal
  
Step 2: Student logs into Main Portal
  URL: portal.institute.edu.ng
  Credentials: Application Form Number + Default PIN
  
Step 3: First Login - Profile Completion
  - Change default PIN to permanent password
  - Complete remaining profile information:
    * Emergency contact name & phone
    * Residential address
    * Next of kin details
  - Accept terms and conditions
  
Step 4: Download Admission Letter
  - Student can immediately download official admission letter
  - Can print and submit to relevant authorities
  
System Output:
  - Student profile fully created
  - Student ready for payment phase
```

---

### Student Enrollment Workflow

**Admit Student** → **Register Student** → **Enroll in Courses** → **View Schedule** → **View Grades**

```
1. ADMISSION PHASE (Weeks 1-4)
   - Student submits application (programme, qualifications)
   - [Auto-validation of entry requirements]
   - Coordinator reviews & approves/rejects
   - Approved student transitions to registered status
   - Welcome email sent

2. REGISTRATION PHASE (Weeks 5-6)
   - Student completes profile (emergency contact, address)
   - Student generates student ID
   - First invoice generated for tuition fee
   - Payment due by end of week 6

3. ENROLLMENT PHASE (Weeks 7-8)
   - Student selects courses (with prerequisite checking)
   - System validates: course capacity, open seats
   - Enrollment confirmed
   - Course materials available
   - Add/drop deadline communicated

4. ACTIVE PHASE (Weeks 9+)
   - Student attends classes
   - Lecturers take attendance
   - Assignments released & submitted
   - Exams scheduled & completed
   - Grades released
   - Student views transcript & GPA
```

**Decision Points:**
- Entry requirements not met → Application rejected
- Payment not received → Enrollment suspended
- Course full → Alternative course suggested
- Low attendance → Warning notification sent
- Failing grade → Academic support offered

---

### Grading System & GPA Calculation

**Grade Calculation**:
```
Continuous Assessment (CA): 0-30 points
- Class participation & discussions: 10 points
- Assignments & quizzes: 10 points
- Midterm exam: 10 points

Final Exam: 0-70 points

Total Score = CA + Final Exam
Examples:
- CA 25 + Exam 65 = 90 (Total)
- CA 20 + Exam 50 = 70 (Total)
```

**Letter Grade Assignment** (configurable per institution):
```
90-100: A (Grade Point: 5.0)
80-89:  B (Grade Point: 4.0)
70-79:  C (Grade Point: 3.0)
60-69:  D (Grade Point: 2.0)
0-59:   F (Grade Point: 0.0)
```

**GPA Calculation**:
```
Semester GPA = Σ(Grade Points × Credit Units) / Σ(Credit Units)

Example:
Course 1: CS101 (3 units, Grade B = 4.0 points) → 4.0 × 3 = 12.0
Course 2: CS102 (4 units, Grade A = 5.0 points) → 5.0 × 4 = 20.0
Course 3: CS103 (3 units, Grade C = 3.0 points) → 3.0 × 3 = 9.0
Course 4: CS104 (2 units, Grade D = 2.0 points) → 2.0 × 2 = 4.0

Semester GPA = (12.0 + 20.0 + 9.0 + 4.0) / (3 + 4 + 3 + 2)
             = 45.0 / 12
             = 3.75 (Good Standing)
```

**Academic Standing**:
```
GPA ≥ 3.5: Excellent Standing (Dean's List eligible)
GPA 2.5-3.49: Good Standing
GPA 1.5-2.49: Probation (warning letter sent)
GPA < 1.5: Suspension (may be dismissed)
```

---

### Acceptance Fee Payment & Registration Number Generation

After admission approval, students must pay acceptance fees before official enrollment.

#### **Process: Acceptance Fee Payment**

```
Step 1: Student views dashboard notification
  "Action Required: Pay Acceptance Fee"
  Amount displayed (configurable per institution)
  Payment deadline shown
  
Step 2: Student initiates payment
  - Selects payment method (bank transfer, card, online gateway)
  - System displays payment reference
  - Student completes payment
  
Step 3: Payment verification
  - System verifies payment receipt
  - Generates payment receipt (PDF downloadable)
  - Updates student account status to "Fee Paid"
  
Step 4: Automatic Registration Number Generation
  TRIGGER: Acceptance fee payment confirmed
  
  System generates unique Registration Number:
  Format: {INSTITUTION_CODE}/{SCHOOL_TYPE}/{PROGRAMME}/{YEAR}/{SEQUENCE}
  
  Example: HIT/GMB/CS/2026/0145
  Where:
    - HIT = Health Institute Technology
    - GMB = General Medicine+Biology (School)
    - CS = Computer Science (Programme)
    - 2026 = Admission year
    - 0145 = Sequential number
  
  This number becomes the student's PERMANENT INSTITUTIONAL IDENTITY
  
Step 5: Student downloads documents
  Available for download:
  - Acceptance fee receipt
  - School fees invoice (first semester)
  - Admission letter (official)
  - Course registration form (pre-filled)
```

---

### Course Registration Workflow

Student must register courses each semester to participate in classes.

#### **Process: Semester Course Registration**

```
Step 1: Course Registration Opens
  - System opens registration for upcoming semester
  - Deadline communicated to all students
  - List of available courses displayed
  
Step 2: Student reviews available courses
  - Filter by programme, level, department
  - View course details:
    * Course code and name
    * Credit units
    * Prerequisites (if any)
    * Lecturer assigned
    * Class schedule
    * Available seats
    
Step 3: Prerequisite checking (automatic)
  IF student selects course with prerequisites:
    - System validates student completed prerequisites
    - Shows prerequisite results
    - Allows or prevents enrollment
    
Step 4: Course selection
  - Student checks courses to register
  - System validates:
    * Prerequisite completion ✓
    * Course capacity (not full) ✓
    * No schedule conflicts ✓
  - Total credit units displayed
  
Step 5: Form submission
  - Student reviews selected courses
  - Confirms registration
  - System processes submission
  
Step 6: Confirmation & download
  System generates:
  - Course Registration Slip (PDF)
  - Can be printed for records
  - Shows all registered courses, schedule, credit units
  
System Output:
  - Student status: "Courses Registered"
  - Registration slip downloadable
  - Course materials become available
  - Add/Drop deadline communicated
```

---

### Lecturer Activities & Grade Submission

Lecturers manage courses and student assessments.

#### **Process: Lecturer Grade Submission**

```
Step 1: Lecturer logs in
  - Views "My Courses" dashboard
  - Shows courses assigned for semester
  - Shows student enrollments per course
  
Step 2: Download class list
  - Lecturer downloads rooster of enrolled students
  - Contains student names, IDs, registration numbers
  
Step 3: Assessment scoring entry
  Lecturer uploads two types of scores:
  
  a) CONTINUOUS ASSESSMENT (CA) - 30 points max
     - Class participation/discussions: 10 points
     - Assignments and quizzes: 10 points
     - Midterm exam/test: 10 points
     - Uploaded as: CSV file or web form per student
     
  b) FINAL EXAM SCORE - 70 points max
     - Final examination results
     - Uploaded similarly
  
  System auto-calculates: Total = CA + Exam
  
Step 4: Verification before submission
  - Lecturer reviews all entered scores
  - System shows calculated totals
  - Lecturer can correct individual scores
  
Step 5: Result submission
  - Mark all scores as "Ready for Verification"
  - Submit to department/Examination Officer
  - Submission email sent to HOD
  
Step 6: Post-submission
  - Scores locked (no further modifications allowed)
  - Access only for viewing
  - Lecturer can download transcript of submission
  
Cannot modify grades after submission - audit trail maintained.
```

---

### Result Processing & Publication

Results compilation handled by Examination Officer.

#### **Process: Result Compilation & Publication**

```
Step 1: System collects results from all lecturers
  Status tracking:
  - Results submitted by lecturer: ✓
  - Pending verification: ⏳
  - Verified and locked: 🔒
  
Step 2: Examination Officer reviews all results
  - Verifies grade calculations
  - Checks for anomalies/outliers
  - Reviews scoring consistency across courses
  - Flag any suspicious patterns (e.g., all A's, bimodal distribution)
  
Step 3: GPA and CGPA calculation
  Semester GPA calculated automatically:
    GPA = Σ(Grade Points × Credit Units) / Σ(Credit Units)
    
  CGPA (Cumulative GPA) calculated:
    CGPA = Total earned points / Total credit units (all semesters)
    
  Academic standing assigned:
    - GPA ≥ 3.5: Excellent Standing (Dean's List eligible)
    - GPA 2.5-3.49: Good Standing
    - GPA 1.5-2.49: Probation (warning letter sent)
    - GPA < 1.5: Suspension (intervention required)
  
Step 4: Result verification
  - HOD verifies and approves departmental results
  - Provost reviews and approves final results
  
Step 5: Result publication
  Trigger: Provost approval
  
  System:
  - Publishes results to student portal
  - Sends email notification to all students
  - Makes transcripts available for download
  - Generates academic transcripts
  
Step 6: Student access
  Student can now:
  - View grades per course
  - View semester GPA
  - View CGPA (cumulative)
  - View academic standing
  - Download official transcript
  
Step 7: Academic support intervention
  For students on probation:
  - System sends automated academic support notification
  - Suggests tutoring resources
  - Recommends course selection for next semester
```

---

### Practicum Management Workflow

**Phase 1: Site Setup** (by Admin)
- Institution registers practicum sites (hospitals, clinics, industry)
- Registers supervisor contact information
- Sets capacity (max students per site)

**Phase 2: Student Assignment** (by Coordinator)
- Selects students eligible for practicum
- Assigns to sites based on programme & capacity
- Sets start/end dates & required hours (typically 480 hours = 12 weeks)

**Phase 3: Execution** (by Student + Supervisor)
- Student logs in daily
- Records activity: "Assisted in surgery", "Observed patient intake", etc.
- Records hours worked (e.g., 8 hours)
- Supervisor verifies entry (approves or requests clarification)

**Phase 4: Completion** (by Supervisor)
- Supervisor rates student (1-5 stars)
- Provides feedback (strengths, areas for improvement)
- Marks practicum complete
- Student receives certificate

**Reporting**:
```
Dashboard metrics:
- Total students assigned: 150
- Completed: 135 (90%)
- In progress: 14 (9%)
- Failed: 1 (1%)

Average rating: 4.2/5.0
Most common site: University Hospital (45 students)
```

---

### Billing & Payment Flow

**Revenue Cycle**:
```
1. FEE STRUCTURE SETUP (Admin)
   - Tuition per level: ₦500,000
   - Registration fee: ₦50,000
   - Lab fee: ₦30,000
   - Exam fee: ₦20,000

2. INVOICE GENERATION (Automatic)
   - System generates invoices on academic year start
   - Tuition invoice: ₦500,000 (due in 2 weeks)
   - Registration invoice: ₦50,000 (due in 1 week)

3. STUDENT PAYMENT
   - Student receives invoice via email
   - Student makes bank transfer (includes reference)
   - System detects payment (matches via reference)
   - Receipt generated automatically

4. PAYMENT TRACKING
   - Invoice status: Unpaid → Paid
   - Payment recorded with reference
   - Receipt emailed to student

5. RECONCILIATION (Finance)
   - Daily bank statement import
   - Unmatched payments reviewed
   - Manually matched payments linked to invoices
```

**Payment Status Dashboard** (for Finance Officer):
```
Total Revenue (2025): ₦2.5 Billion
- YTD Collected: ₦2.3 Billion (92%)
- Outstanding: ₦200 Million (8%)
- Overdue: ₦50 Million (2%)

Breakdown by Programme:
- Medicine: ₦800M (100 students)
- Engineering: ₦600M (120 students)
- Law: ₦400M (80 students)

Collection by Month:
- Jan: 95% (₦200M collected)
- Feb: 88% (₦180M collected)
- Mar: 92% (₦185M collected)
```

---

## User Interface (UX) Principles

### Dashboard Design (Student View)
```
┌─────────────────────────────────────────┐
│ SRMS Dashboard - Welcome, Ahmed         │
├─────────────────────────────────────────┤
│ Academic Summary | Financial | Schedule  │
├─────────────────────────────────────────┤
│                                         │
│  Quick Stats:                           │
│  ┌──────────────────────────────────┐  │
│  │ GPA: 3.45    │ Level: 200L      │  │
│  │ Outstanding: ₦50,000 Due: 15 Mar│  │
│  └──────────────────────────────────┘  │
│                                         │
│  Recent Grades:                         │
│  ┌──────────────────────────────────┐  │
│  │ CS201 (Data Structures)    B 78  │  │
│  │ CS202 (Database Design)    A 85  │  │
│  │ CS203 (Web Dev)            C 72  │  │
│  └──────────────────────────────────┘  │
│                                         │
│  This Week's Schedule:                  │
│  └─ Mon 10am: CS201 Lecture (Room 201)  │
│  └─ Tue 2pm: CS202 Lab (Lab A)          │
│  └─ Thu 10am: CS203 Seminar (Room 305)  │
│                                         │
│  Actions Available:                     │
│  [View Full Transcript] [Pay Now]       │
│  [Download Schedule] [Contact Lecturer] │
│                                         │
└─────────────────────────────────────────┘
```

### Click Count Optimization

| Workflow | Target Clicks | Current |
|----------|--------------|---------|
| Student views own grade | ≤ 3 clicks | 2 clicks |
| Student enrolls in course | ≤ 5 clicks | 4 clicks |
| Student pays invoice | ≤ 4 clicks | 3 clicks |
| Lecturer enters 100 grades | ≤ 50 clicks | Spreadsheet upload |
| Coordinator approves applicant | ≤ 3 clicks | 2 clicks |
| Finance views revenue report | ≤ 2 clicks | 1 click |

---

## AI & Intelligent Features

### 1. Grade Prediction
**Feature**: Predict student's likely grade before exams
**Inputs**: 
- Historical grades (previous semesters)
- Current attendance (90%+)
- Assignment submission rate (95%)
- Current assessment scores (CA: 25/30)

**Output**: 
```
Based on your performance:
Predicted Grade: B (78-82 range)
Confidence: 85%

To improve to A:
- Maintain current attendance
- Increase assignment scores to 95%+
- Review Week 3-4 concepts identified as weak
```

### 2. At-Risk Student Identification
**Triggers**:
- Attendance < 75%
- Failed 2+ assignments
- GPA trending down
- Failing midterm exam

**Action**:
```
Alert to Lecturer & Coordinator:
"Ahmed (CS201) showing risk factors:
- Attendance: 60% (below 75% threshold)
- Midterm: 42/100 (below pass mark)

Recommended interventions:
1. Reach out to understand attendance barriers
2. Offer tutoring sessions (Wed 4pm)
3. Provide additional practice materials
"
```

### 3. Course Recommendation Engine
**Based On**:
- Programme requirements
- Current GPA & performance trend
- Career interests (optional survey)
- Completed prerequisites

**Output**:
```
Recommended Electives for Next Semester:
1. Advanced Data Structures (related to current strength)
2. Cloud Computing (aligns with career interest: cloud engineer)
3. Database Administration (prerequisite for advanced course)

Not Recommended:
- Cryptography (requires CS301, which you haven't taken)
```

### 4. Practicum Performance Analytics
**Metrics**:
- Student's daily hours logged (trending)
- Supervisor satisfaction score
- Completed activities vs. programme requirements
- Comparison to peer group

**Output**:
```
Your Practicum Performance:
⭐⭐⭐⭐ 4.2/5.0 rating from supervisor

Hours: 420/480 completed (87.5%)
- On track to complete in 10 days
- Average daily hours: 8.5 (excellent)

Feedback: "Excellent clinical skills, strong communication with patients"

Peer Comparison:
- Your rating: 4.2/5 (above group average of 3.8)
- Your hours: 420 (group average: 400)
```

---

## Success Metrics & KPIs

### User Adoption
- **Week 4**: 50% of students logged in
- **Month 3**: 80% of students active (daily/weekly)
- **Month 6**: 95% student engagement
- **Month 12**: 98% of institution using system

### System Performance
- **Page Load Time**: < 2 seconds (99th percentile)
- **API Response Time**: < 500ms (p99)
- **System Uptime**: 99.9% (8.7 hours downtime/year)
- **Search Performance**: < 100ms for full-text search

### Data Quality
- **Data Completeness**: 99.5%+ (all required fields populated)
- **Grade Accuracy**: 100% (vs. manual verification)
- **Payment Reconciliation**: 100% (no unmatched payments)
- **Duplicate Records**: 0% (validation prevents duplicates)

### Business Impact
- **Processing Time Reduction**: 80% (admissions, grading, billing)
- **Staff Productivity**: 60% improvement (admin time saved)
- **Data Accuracy**: 99%+ (vs. 85% manual systems)
- **Student Satisfaction**: NPS > 50 (Net Promoter Score)
- **Revenue Collection**: 95%+ (vs. 85% average)

### Cost Metrics
- **Cost per Student per Year**: ₦2,000-5,000 (SaaS model)
- **ROI Payback Period**: 6-9 months for institutions

---

## Roadmap & Release Plan

### Release 1.0 (Weeks 1-5)
**Core Functionality** ✅
- ✅ Student registration & profile
- ✅ Course management & enrollment
- ✅ Basic grading system
- ✅ Attendance tracking
- ✅ Simple reporting

### Release 1.1 (Weeks 6-10)
**Enhanced Academic Management** ✅
- ✅ Advanced grading & GPA calculation
- ✅ Transcript generation
- ✅ Practicum management
- ✅ Improved dashboards

### Release 1.2 (Weeks 11-15)
**Billing & Reports** ✅
- ✅ Invoice generation & tracking
- ✅ Payment processing
- ✅ Financial reports
- ✅ Advanced analytics

### Release 2.0 (Future Roadmap)
**AI & Scaling** 🎯
- 🎯 Grade prediction
- 🎯 At-risk student detection
- 🎯 Course recommendation engine
- 🎯 Multi-institution federation
- 🎯 Mobile app (iOS/Android)
- 🎯 Voice-based query interface
- 🎯 Integration with external systems (e.g., bank APIs)

---

## Competitive Analysis

| Feature | SRMS | Competitor A | Competitor B |
|---------|------|--------------|--------------|
| Student Registration | ✅ | ✅ | ✅ |
| Course Enrollment | ✅ | ✅ | ✅ |
| Grading System | ✅ Advanced | ⭐ Basic | ⭐ Basic |
| GPA Calculation | ✅ Auto | 🔄 Manual | ⭐ Limited |
| Attendance Tracking | ✅ Digital | 🔄 Manual | ⭐ Paper |
| Practicum Management | ✅ Full | ❌ None | ⭐ Limited |
| Billing & Payments | ✅ Integrated | ⭐ Manual | 🔄 Partial |
| Analytics & Reports | ✅ Advanced | ⭐ Basic | ⭐ Limited |
| Mobile Responsive | ✅ Yes | ❌ No | ⭐ Partial |
| Multi-Tenant Support | ✅ Yes | ❌ No | ❌ No |
| Price | ₦2-5K/student/yr | ₦10-15K/student/yr | ₦8-12K/student/yr |

**Key Differentiators**:
1. **Practicum Management**: Only SRMS offers structured practicum tracking
2. **Pricing**: 50-75% cheaper than competitors
3. **User Experience**: Designed specifically for African educational context
4. **Multi-Tenant**: Support federation of institutions
5. **Analytics**: AI-driven insights (predictive grading, at-risk detection)

---

## Implementation Timeline

```
MONTH 1 (Weeks 1-4)
├─ Week 1: Project setup, architecture
├─ Week 2: Backend API foundation
├─ Week 3: Frontend auth & navigation
└─ Week 4: Integration & testing

MONTH 2 (Weeks 5-8)
├─ Week 5: Course & enrollment features
├─ Week 6: Attendance system
├─ Week 7: Grading system
└─ Week 8: Practicum management

MONTH 3 (Weeks 9-12)
├─ Week 9: Billing & payments
├─ Week 10: Financial reports
├─ Week 11: Academic reports & analytics
└─ Week 12: Mobile optimization

MONTH 4 (Weeks 13-16)
├─ Week 13: Load testing & optimization
├─ Week 14: Security hardening
├─ Week 15: User training & documentation
└─ Week 16: Staging deployment

MONTH 5 (Weeks 17-20)
├─ Week 17: UAT & bug fixes
├─ Week 18: Pilot with select institution
└─ Week 19-20: Production launch
```

---

## Success Criteria for Go-Live

**Functional Requirements**:
- ✅ All core features implemented & tested
- ✅ Database schema stable
- ✅ API documentation complete
- ✅ Frontend responsive on all devices

**Non-Functional Requirements**:
- ✅ System uptime > 99.9%
- ✅ Page load time < 2 seconds
- ✅ Support 10,000 concurrent users
- ✅ Zero critical security vulnerabilities

**User Acceptance**:
- ✅ 100+ pilot users trained
- ✅ User satisfaction score > 4.0/5.0
- ✅ NPS > 50
- ✅ Support response time < 2 hours

**Business Metrics**:
- ✅ Cost per transaction < ₦10
- ✅ Administrative time reduced 80%
- ✅ Data accuracy 99.5%+
- ✅ Payment collection improved 10-15%

---

## Appendix: Technical Architecture

### Multi-Tenancy Architecture: Dual Portal Custom Domain Model

**Model**: Each institution has TWO custom domains — one for students, one for staff — enabling role-specific user experiences.

**Examples**:
- GSU → `student.portal.gsu.edu.ng` (Student UI) + `staff.portal.gsu.edu.ng` (Staff UI)
- UniLag → `student.portal.unilag.edu.ng` (Student UI) + `staff.portal.unilag.edu.ng` (Staff UI)
- LASU → `student.portal.lasu.edu.ng` (Student UI) + `staff.portal.lasu.edu.ng` (Staff UI)

**Database**: Single PostgreSQL instance with `institution_id` + `role` fields on all tables for tenant AND role-based isolation.

**How It Works - Student Portal**:
1. Student requests: `https://student.portal.gsu.edu.ng/dashboard`
2. Dual Portal Middleware detects hostname: `student.portal.gsu.edu.ng`
3. Queries database: `institutions WHERE student_portal_domain = 'student.portal.gsu.edu.ng'`
4. Returns institution_id = 1 (GSU) + portalType = 'student'
5. All queries filtered by: `WHERE institution_id = 1 AND role IN ('student', 'admin')`
6. Student UI renders student-specific views (courses, grades, attendance, schedules)
7. Student only sees GSU student data (complete isolation)

**How It Works - Staff Portal**:
1. Lecturer requests: `https://staff.portal.gsu.edu.ng/grading`
2. Dual Portal Middleware detects hostname: `staff.portal.gsu.edu.ng`
3. Queries database: `institutions WHERE staff_portal_domain = 'staff.portal.gsu.edu.ng'`
4. Returns institution_id = 1 (GSU) + portalType = 'staff'
5. All queries filtered by: `WHERE institution_id = 1 AND role IN ('lecturer', 'admin')`
6. Staff UI renders staff-specific views (grading, attendance, class management, reports)
7. Lecturer only sees GSU staff data (complete isolation)

**Advantages**:
- ✅ **White-Label Dual UI**: Each institution hosts TWO branded domains
- ✅ **Role-Specific UX**: Students see student features, lecturers see lecturer features
- ✅ **Cost-Effective**: Single database, single backend, unlimited institutions
- ✅ **Secure**: Complete data isolation via institution_id + role filtering
- ✅ **Scalable**: Supports 1000+ institutions without infrastructure changes
- ✅ **Professional**: Matches enterprise solutions (Google Classroom, Blackboard)
- ✅ **User-Friendly**: No role confusion — dedicated portals for each user type

### Performance & Scaling Strategy

**Performance Targets**:
| Metric | Target | Implementation |
|--------|--------|-----------------|
| API Response Time | < 200ms | Database indexing, caching, pagination |
| Page Load Time | < 1s | Frontend optimization, compression |
| Search Response | < 100ms | Full-text search index, read replicas |
| Institution Lookup | < 50ms | Redis cache, connection pooling |
| Concurrent Users/Institution | 5000+ | Horizontal auto-scaling, load balancing |
| Database Query Time | < 50ms | Proper indexing, N+1 prevention |

**1. Database Optimization**:
```typescript
// Prevent N+1 queries - WRONG (100s of individual queries)
const students = await db.students.findMany({ where: { institution_id: 1 } });
const enrollments = await Promise.all(
  students.map(s => db.enrollments.findMany({ where: { student_id: s.id } }))
);

// CORRECT - Single optimized query
const students = await db.students.findMany({
  where: { institution_id: 1 },
  include: {
    enrollments: {
      select: { id: true, course_id: true, grade: true }
    }
  }
});

// Index strategy - Create indexes for frequent filters
CREATE INDEX idx_students_institution_id ON students(institution_id);
CREATE INDEX idx_enrollments_student_id ON enrollments(student_id);
CREATE INDEX idx_grades_institution_id ON grades(institution_id);
CREATE INDEX idx_courses_institution_id ON courses(institution_id);
```

**2. Caching Layer (Redis)**:
```typescript
// Cache institution lookups (institution_id is queried on EVERY request)
async function getInstitution(domain: string) {
  const cached = await redis.get(`institution:${domain}`);
  if (cached) return JSON.parse(cached);
  
  const institution = await db.institutions.findUnique({
    where: { student_portal_domain: domain }
  });
  
  // Cache for 1 hour (TTL = 3600 seconds)
  await redis.setex(`institution:${domain}`, 3600, JSON.stringify(institution));
  return institution;
}

// Cache frequently accessed data
async function getCourses(institutionId: number) {
  const cached = await redis.get(`courses:${institutionId}`);
  if (cached) return JSON.parse(cached);
  
  const courses = await db.courses.findMany({
    where: { institution_id: institutionId }
  });
  
  await redis.setex(`courses:${institutionId}`, 1800, JSON.stringify(courses));
  return courses;
}
```

**3. Read Replicas for Scaling**:
```
Write Operations:
  API Server → PostgreSQL Master (Write)
  
Read Operations:
  API Server → PostgreSQL Replica 1 (Read)
            → PostgreSQL Replica 2 (Read)
            → PostgreSQL Replica 3 (Read)
```
- Master handles: user registrations, grade entry, attendance marking
- Replicas handle: student dashboards, report generation, grade viewing, course lists
- Reduces master load by 70-80%

**4. Horizontal API Scaling**:
```
Request → Load Balancer
            ↓
  [API Server 1] [API Server 2] [API Server 3] [API Server N]
            ↓         ↓            ↓
  All query same [Redis Cache] & PostgreSQL
  
  For 1000+ institutions × 5000 users each (5M+ concurrent users):
  - Single API server: 500-1000 concurrent
  - 6 API servers: 3000-6000 concurrent (auto-scaling adds more)
  - Load balancer distributes evenly
```

**5. Asynchronous Job Processing (Bull Queue)**:
```typescript
// Heavy operations don't block API response
const gradeReportQueue = new Queue('grade-reports', {
  redis: { host: 'localhost', port: 6379 }
});

// User requests report → queued immediately → API responds quickly
app.post('/api/reports/grades', async (req, res) => {
  const job = await gradeReportQueue.add({
    institutionId: req.institutionId,
    semester: req.body.semester
  });
  
  res.json({ 
    success: true, 
    jobId: job.id,
    message: "Report generation started. You'll be notified when ready."
  });
});

// Process in background (can run on separate worker servers)
gradeReportQueue.process(async (job) => {
  const { institutionId, semester } = job.data;
  
  // Generate massive Excel file with 1000s of grades
  const report = await generateGradeReport(institutionId, semester);
  
  // Send email notification
  await sendEmail(req.user.email, {
    subject: 'Your Grade Report is Ready',
    attachment: report
  });
});
```

**6. Frontend & Network Optimization**:
```typescript
// Response compression (gzip)
app.use(compression({ threshold: 1024 })); // Only compress > 1KB

// API response pagination (never return all 10K records at once)
app.get('/api/students', async (req, res) => {
  const page = req.query.page || 1;
  const limit = 50; // Default page size
  
  const students = await db.students.findMany({
    where: { institution_id: req.institutionId },
    skip: (page - 1) * limit,
    take: limit,
    select: { id, name, email } // Only select needed fields
  });
  
  return res.json({
    data: students,
    pagination: { page, limit, total: totalCount }
  });
});

// Frontend: Lazy load images, code splitting, compression
// React + React Router enables code splitting per route
// TailwindCSS purges unused CSS → 50KB final stylesheet
// Images via CDN with WebP format + lazy loading
```

**7. Database Query Deep Optimization**:
```typescript
// MONITOR queries to find slow ones
EXPLAIN ANALYZE SELECT * FROM enrollments WHERE institution_id = 1 AND course_id = 5;

// Create composite indexes for common filters
CREATE INDEX idx_enrollments_institution_course 
  ON enrollments(institution_id, course_id);

// Avoid LIKE queries on large tables (slow!)
// WRONG: SELECT * FROM students WHERE name LIKE '%john%';
// RIGHT: Use full-text search index
CREATE INDEX idx_students_search ON students USING GIN(
  to_tsvector('english', CONCAT(name, ' ', email))
);
SELECT * FROM students 
WHERE to_tsvector('english', CONCAT(name, ' ', email)) 
  @@ plainto_tsquery('english', 'john');
```

**Scaling to 1000+ Institutions**:
- ✅ Single PostgreSQL database (with read replicas) ✅ Supports millions of students
- ✅ Horizontal API scaling (add servers as needed)
- ✅ Redis caching (reduce DB queries by 70%)
- ✅ CDN for static files
- ✅ Async processing for heavy operations
- ✅ Cost: ~$500-1000/month infrastructure (can start at $100/month)
- ✅ No code changes needed — just add servers

### Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Runtime | Node.js | 20.x LTS |
| Backend Framework | NestJS + TypeScript | 10.x / 5.x |
| Frontend Framework | React + TypeScript | 18.x / 5.x |
| Frontend Bundler | Vite | 5.x |
| Database | PostgreSQL | 16.x |
| ORM | Prisma | 5.x |
| Styling | TailwindCSS | 3.x |
| UI Components | shadcn/ui | Latest |
| Reverse Proxy | Nginx | 1.26.x |
| Caching | Redis | 7.x |
| Real-time | Socket.io | 4.x |
| Queue System | Bull | 5.x |
| Testing | Jest, Vitest, Playwright | Latest |
| Containerization | Docker | 24.x |
| Deployment | Docker, Kubernetes | Latest |

### Deployment Architecture
```
CDN (Global)
    ↓
Load Balancer
    ↓
[API Server 1] [API Server 2] [API Server 3] ...
    ↓
PostgreSQL (Master) ← Writes
    ↓
PostgreSQL (Replica 1, 2, 3...) ← Reads
    ↓
Redis Cache (Session, Caching, Queues)
```

---

## Glossary

- **GPA**: Grade Point Average — cumulative academic performance metric
- **CA**: Continuous Assessment — coursework grades (attendance, assignments, midterm)
- **RBAC**: Role-Based Access Control — permission system based on user roles
- **SaaS**: Software as a Service — cloud-hosted subscription model
- **Practicum**: Structured work experience in academic programme (e.g., clinical rotations for healthcare students)
- **Transcript**: Official academic record showing all grades and GPA
- **Probation**: Academic status when GPA falls below minimum (warning for poor performance)
- **Audit Trail**: Immutable log of all system changes for compliance

---

**Document Version**: 2.0 (SRMS-Focused)  
**Last Updated**: March 13, 2026  
**Status**: ✅ Ready for Development Sprint Planning
