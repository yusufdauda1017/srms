# Hospital (IHMS) to School (SRMS) Content Replacement Mapping

> **Created:** March 13, 2026  
> **Purpose:** Complete mapping of all hospital-specific references in SRMS_Implementation_Plan.md that require conversion to school context  
> **Status:** Ready for systematic replacement  
> **Total Replacements Identified:** 200+

---

## Master Glossary: Hospital → School Conversions

### Core Entity Mappings

| Hospital (IHMS) | School (SRMS) | Context | Notes |
|---|---|---|---|
| **Patient** | **Student** | Across all sprints, all references | Person receiving services |
| **Facility** | **Institution** | Database, API, all sprints | Primary organizational unit |
| **Hospital number** | **Student ID** | Barcode, registration, Sprint 3 | Unique identifier |
| **Doctor** | **Lecturer/Instructor** | Roles, workflows, Sprints 1-6 | Primary content provider |
| **Nurse** | **Course Coordinator** | Roles, Sprint 7, inpatient | Support staff |
| **Pharmacist** | **Resource Manager** | Roles, inventory, Sprint 4 | Material/resource management |
| **Lab technician** | **Practical Instructor** | Roles, Sprint 5 | Assessment specialist |
| **Radiologist** | **Examiner** | Roles, Sprint 5 | Assessment specialist |
| **Receptionist** | **Administrative Officer** | Roles, all sprints | Front-desk |
| **Encounter** | **Course Enrollment** | Database, workflows, Sprint 5 | Student-course interaction |
| **Vitals recording** | **Attendance/Participation recording** | Sprint 5 | Session tracking |
| **SOAP note** | **Lecture Notes/Class Points** | Sprint 5-6 | Documentation |
| **Clinical note** | **Assessment Notes** | Sprint 5-6 | Instructor observation |
| **Prescription** | **Assignment** | Sprints 5-6, database, workflows | Task given to student |
| **Lab order** | **Practical Task/Experiment** | Sprints 5-6, database | Hands-on activity |
| **Lab result** | **Practical Assessment Result** | Sprint 5-6 | Evaluation outcome |
| **Radiology order** | **Examination Assignment** | Sprint 5 | External assessment |
| **Dispense (pharmacy)** | **Resource Allocation** | Sprint 5, inventory | Providing materials |
| **Ward** | **Classroom/Laboratory** | Sprint 7, inpatient | Physical location |
| **Bed** | **Seat** | Sprint 7, inpatient | Physical workspace |
| **Admission** | **Enrollment** | Sprint 7, inpatient | Entry into program |
| **Discharge** | **Course Completion** | Sprint 7, inpatient | Exit from program |
| **Nursing note** | **Class Attendance Log** | Sprint 7 | Session documentation |
| **Insurance claim** | **Sponsorship/Bursary Claim** | Sprint 8 | Payment authorization |
| **Consultation fee** | **Course Registration Fee** | Sprints 3, 5 | Entry fee |
| **Service invoice** | **Assignment Fee** | Sprints 3, 5-6 | Task-based fee |
| **Billing mode (prepay/postpay)** | **Payment Mode (upfront/installment)** | Sprint 3, 8 | Payment timing |
| **Inpatient** | **Full-time/Residential Student** | Sprint 7 | Student classification |

### Role Mappings

| Hospital Role | School Role | Authority Level |
|---|---|---|
| Super Admin | Super Admin | System-wide |
| Facility Admin | Institution Administrator | Institution-wide |
| Doctor | Lecturer/Academic Lead | Faculty |
| Nurse | Course Coordinator | Course-level |
| Pharmacist | Resource/Inventory Manager | Administrative |
| Lab Tech | Practical Instructor | Faculty |
| Radiologist | Examiner/Assessor | Faculty |
| Receptionist | Administrative Officer | Administrative |
| Accountant | Accounts Officer | Financial |
| Network Admin | Network Administrator | Multi-institution |
| Network Analyst | Network Analyst | Multi-institution |

### Feature/Workflow Mappings

| Hospital Feature | School Feature | Sprint | Notes |
|---|---|---|---|
| Patient registration cycle | Student registration cycle | 3 | Admission → enrollment |
| Hospital number generation | Student ID generation | 3 | Unique per institution |
| Patient barcode card | Student ID card | 3 | Physical identifier |
| Patient search (Meilisearch) | Student search (Meilisearch) | 4 | Full-text by name/ID |
| Consultation queuing | Class check-in queuing | 4 | Session participation |
| Encounter creation | Course enrollment session | 5 | Attendance tracking |
| Vitals recording | Attendance recording | 5 | Session participation |
| SOAP notes | Class notes with assessments | 5-6 | Documentation structure |
| Prescribing workflow | Assignment workflow | 5-6 | Task creation → completion |
| Lab ordering | Practical task assignment | 5-6 | Hands-on activities |
| Pharmacy dispensing | Resource distribution | 5 | Material provision |
| Thermal receipt printing | Certificate of participation | 5 | Proof document |
| Inpatient admission → discharge | Program enrollment → graduation | 7 | Student lifecycle |
| Nursing notes | Class attendance logs | 7 | Session documentation |
| Insurance claims | Bursary/Sponsorship claims | 8 | Financial authorization |
| Staff payroll | Faculty/Staff remuneration | 8 | HR processing |
| Multi-facility federation | Multi-institution federation | 9 | Network features |
| Digital signature capture | Digital consent/acknowledgment | 2, 7 | Verification |

---

## Section-by-Section Detailed Replacement Map

### **SECTION 0: Introduction & Metadata**

No major replacements needed. Title and intro are already school-focused ("School Records Management System").

---

### **SECTION 1: Scope & Ground Rules**

**Status:** ✅ MOSTLY COMPLETE  
**Notes:** Hospital → School role references were updated, but some hidden references exist.

#### 1.1 Success Criteria — Hidden Hospital Reference
**Location:** Section 1, "Success Criteria" table

| Current | Replacement | Reason |
|---|---|---|
| "Patient registration end-to-end < 5 minutes" | "Student registration end-to-end < 5 minutes" | Consistency with new context |
| "Consultation cycles < 2 minutes system interaction" | "Course enrollment cycles < 2 minutes system interaction" | Reflects school terminology |

---

### **SECTION 2: What Ships in 16 Weeks**

**Status:** ⚠️ NEEDS UPDATES  
**Notes:** Module descriptions still reference IHMS structure in Sprint column.

#### 2.1 Complete Module Map

| Phase/Section | Current Hospital Text | Replacement School Text | Location |
|---|---|---|---|
| **Table description — Phase 5** | "Grades, Results Publication" | "Assessment Grades, Results Publication" | Row: Phase 5 |
| **Table description — Phase 7** | "Clinical Posting (Health Schools)" | "Practicum Posting (Professional Programmes)" | Row: Phase 7 |

---

### **SECTION 3: Team Allocation**

**Status:** ✅ COMPLETE  
Already uses school-appropriate terminology (curriculum, academic workflow, dashboards).

---

### **SECTION 4: Sprint Calendar**

**Status:** ⚠️ DUPLICATE TABLE FOUND  
**Critical Issue:** Lines 273-283 contain old IHMS sprint calendar overlapping with correct SRMS calendar.

#### 4.1 Duplicate Rows to DELETE (Lines 273-283)

```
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
```

**Action:** Delete these 12 rows entirely (they're hospital duplicates).

---

### **SECTION 5: Sprint Breakdown** 🔴 **CRITICAL — MAJOR WORK**

**Status:** ❌ HEAVILY HOSPITAL-FOCUSED  
**Note:** This is the largest section requiring replacements. 12 sprints × multiple references each.

#### **SPRINT 0: Project Bootstrap & Full Skeleton**

**Overall Theme:** No major changes — project setup is general.

| Current Hospital Text | Replacement School Text | Location in Sprint 0 | Reason |
|---|---|---|---|
| (No specific hospital references) | (Already school-appropriate) | All | Bootstrap section is generic |

---

#### **SPRINT 1: Authentication, RBAC & Tenant Isolation**

**Overall Theme:** No major changes — auth is generic.

| Current Hospital Text | Replacement School Text | Location | Reason |
|---|---|---|---|
| "doctor, nurse, pharmacist, lab_tech, radiologist, receptionist, accountant, network_admin, network_analyst" in Role enum | **"lecturer, course_coordinator, examiner, assessor, resource_manager, administrative_officer, accounts_officer, network_admin, network_analyst"** | Sprint 1, Build Role enum task | School role equivalents |

---

#### **SPRINT 2: Institution, Departments, User Management** ⚠️

**Overall Theme:** Name change only (Facility → Institution). Otherwise appropriate.

**Note:** This sprint was renamed from "Facility, Departments, SMS, Backup" in hospital version. Already correct for school.

| Current Hospital Text | Replacement School Text | Location | Reason |
|---|---|---|---|
| (No changes needed — already institution-focused) | — | — | Already converted |

---

#### **SPRINT 3: Student Management & Admission System** ⚠️ **HIGH PRIORITY**

**Overall Theme:** Hospital patient workflow → school student enrollment workflow

**Line Range:** Approximately 570–650

| Current Hospital Text | Replacement School Text | Context/Location | Detailed Notes |
|---|---|---|---|
| "Build Patient model, migration (already exists), policy" | "Build Student model, migration (already exists), policy" | Task 1 | Core entity |
| "Implement `GenerateHospitalNumber` action (per-facility template, continue-from-old)" | "Implement `GenerateStudentID` action (per-institution template, continue-from-old)" | Task 2 | ID generation |
| "Implement `PatientCardService` (Code128 via picqer)" | "Implement `StudentCardService` (Code128 via picqer)" | Task 3 | Barcode/ID card |
| "Build Patient CRUD controller (register, update, search)" | "Build Student CRUD controller (enroll, update, search)" | Task 4 | Main API |
| "Configure Patient model with Scout/Meilisearch" | "Configure Student model with Scout/Meilisearch" | Task 5 | Search index |
| "Build PatientAllergy, PatientChronicCondition, PatientMedication models" | "Build StudentMedicalRecord, StudentEmergencyContact, StudentGuardian models" | Task 6 | Related data |
| "Build Invoice, InvoiceItem, Payment, FeeSchedule, BillingSetting models" | "Build Tuition, TuitionItem, Payment, FeeSchedule, BillingPolicy models" | Task 7 | Financial models |
| "Implement `CreateInvoiceAction`" | "Implement `CreateTuitionAction`" | Task 8 | Billing action |
| "Implement `CreateServiceInvoiceAction` (auto-invoice on doctor orders)" | "Implement `CreateServiceChargeAction` (auto-invoice on lecturer assignments)" | Task 9 | Task-based billing |
| "Implement `ProcessPaymentAction` (cash, POS, transfer)" | "Implement `ProcessPaymentAction` (cash, bank, installment)" | Task 10 | Payment modes |
| "Implement `PaymentGateService` (prepay/postpay/hybrid enforcement)" | "Implement `PaymentPolicyService` (upfront/installment/sponsor enforcement)" | Task 11 | Payment timing |
| "Build `ReceiptService` + thermal receipt Blade template (80mm)" | "Build `ReceiptService` + enrollment confirmation Blade template" | Task 12 | Proof document |
| "Implement registration fee auto-invoice on patient creation" | "Implement tuition fee auto-invoice on student enrollment" | Task 13 | Auto-billing |
| "Implement consultation fee auto-invoice on check-in" | "Implement course registration fee auto-invoice on course enrollment" | Task 14 | Per-course fee |
| "Build Patient registration form" | "Build Student Enrollment form" | Frontend Task 1 | Primary UI |
| "Build Patient list with search (name, phone, hospital number, barcode)" | "Build Student list with search (name, email, student ID, barcode)" | Frontend Task 2 | List/search UI |
| "Build Patient profile view (demographics, allergies, history)" | "Build Student profile view (demographics, medical, academic history)" | Frontend Task 3 | Profile view |
| "Build Patient card print preview (Code128 barcode)" | "Build Student ID card print preview (Code128 barcode)" | Frontend Task 4 | ID card print |
| "Build Invoice list/detail pages" | "Build Tuition list/detail pages" | Frontend Task 5 | Financial UI |
| "Build thermal receipt preview and print trigger" | "Build enrollment confirmation preview and print trigger" | Frontend Task 7 | Confirmation print |
| "Build Fee schedule management (admin)" | "Build Fee schedule management (admin)" | Frontend Task 8 | Already appropriate |
| "Build Billing settings page (prepay/postpay toggle per facility/dept)" | "Build Billing settings page (upfront/installment toggle per institution)" | Frontend Task 9 | Settings UI |
| "Write Pest tests for patient registration, billing, receipt" | "Write Pest tests for student enrollment, billing, confirmation" | Backend Task | Test suite |
| **Exit Criteria (5)** | "Student enrolled → student ID generated → ID card printed" | Replaces "Patient registered → hospital number generated → barcode card printed" | Primary exit criterion |
| **Exit Criteria (7)** | "Student search via Meilisearch < 200ms" | Replaces "Patient search via Meilisearch < 200ms" | Performance criterion |

---

#### **SPRINT 4: Programmes, Levels, Course Setup** ⚠️ **HIGH PRIORITY**

**Overall Theme:** Generic product/inventory language needs school contextualization

**Line Range:** Approximately 650–730

| Current Hospital Text | Replacement School Text | Context | Detailed Notes |
|---|---|---|---|
| "Build Product model (drugs, services, consumables, lab tests), Scout indexing" | "Build Course model (core courses, electives, practicals, assessments), Scout indexing" | Task 1 | Core curriculum model |
| "Build Inventory model (stock per facility per product)" | "Build ResourceAllocation model (assigned resources per institution per course)" | Task 2 | Resource tracking |
| "Build StockMovement model (in/out/adjustment)" | "Build ResourceAuditLog model (allocation/reallocation/depletion)" | Task 3 | Resource history |
| "Implement stock deduction (transactional, no overselling)" | "Implement resource allocation (transactional, no over-allocation)" | Task 4 | Allocation rules |
| "Implement `LowStockAlert` notification" | "Implement `LowResourceAlert` notification" | Task 5 | Alert type |
| "Build QueueEntry model and queue management controller" | "Build ClassAttendance model and attendance management controller" | Task 6 | Attendance tracking |
| "Configure Laravel Reverb for real-time queue updates" | "Configure Laravel Reverb for real-time class updates" | Task 7 | Live updates |
| "Build revenue reports (daily/weekly/monthly by department)" | "Build fee collection reports (daily/weekly/monthly by department)" | Task 8 | Financial reporting |
| "Build patient volume reports" | "Build student enrollment reports" | Task 9 | Enrollment reporting |
| "Build inventory summary reports" | "Build resource utilization reports" | Task 10 | Resource reporting |
| "Build InsurancePartner model and basic CRUD (partner registry)" | "Build Sponsor model and basic CRUD (sponsor registry)" | Task 11 | Payment sponsor model |
| "Build Product catalog pages (list, create, edit)" | "Build Course catalog pages (list, create, edit)" | Frontend Task 1 | Curriculum UI |
| "Build Stock management pages (levels, adjustments, movement history)" | "Build Resource management pages (allocation, reallocation, audit history)" | Frontend Task 2 | Resource UI |
| "Build Queue display board (real-time via Echo/Reverb)" | "Build Class check-in board (real-time via Echo/Reverb)" | Frontend Task 3 | Attendance display |
| "Build Queue management panel (nurse/receptionist)" | "Build Class management panel (course coordinator/administrative officer)" | Frontend Task 4 | Attendance management |
| "Build Reporting dashboard pages with Chart.js (revenue, patients, inventory)" | "Build Reporting dashboard pages with Chart.js (fees, enrollment, resources)" | Frontend Task 5 | Dashboard UI |
| "Write Pest tests for stock, queue, reports" | "Write Pest tests for resources, attendance, reports" | Test | Test coverage |

---

#### **SPRINT 5: Course Enrollment & Grading System** ⚠️ **CRITICAL — Heavy IHMS References**

**Overall Theme:** Clinical encounter workflow → Academic course enrollment workflow

**Line Range:** Approximately 730–850

| Current Hospital Text | Replacement School Text | Context | Detailed Notes |
|---|---|---|---|
| "Build Encounter model, controller (create, status transitions)" | "Build CourseSession model, controller (schedule, attend, evaluate)" | Task 1 | Core interaction |
| "Build VitalSign model, recording controller (smart defaults)" | "Build AttendanceRecord model, recording controller (check-in, check-out)" | Task 2 | Session tracking |
| "Build ClinicalNote model (SOAP structure)" | "Build LectureNote model (objective, content, assessments, outcomes)" | Task 3 | Documentation |
| "Implement encounter-to-queue integration (called → encounter starts)" | "Implement enrollment-to-class integration (registered → session recorded)" | Task 4 | Workflow integration |
| "Build Prescription, PrescriptionItem models" | "Build Assignment, AssignmentGradeTemplate models" | Task 5 | Task creation |
| "Build LabOrder, LabOrderItem, LabResult models" | "Build PracticalTask, PracticalGrade, PracticalAssessment models" | Task 6 | Practical work |
| "Build RadiologyOrder model and controller" | "Build ExaminationTask model and controller" | Task 7 | Assessment task |
| "Build DispensingRecord model (pharmacy dispense + stock deduct)" | "Build GradeRecord model (mark entry + grade deduction)" | Task 8 | Results tracking |
| "Implement `CreateServiceInvoiceAction` trigger on Rx/lab/radiology orders" | "Implement `CreateAssignmentChargeAction` trigger on assignment/practical/exam" | Task 9 | Fee triggers |
| "Implement `LabResultReady` notification to doctor" | "Implement `GradePublished` notification to student/lecturer" | Task 10 | Result notification |
| "Build basic drug interaction check" | "Build assignment prerequisite check" | Task 11 | Validation logic |
| "Build single-page Encounter Workflow (vitals → SOAP → diagnosis → orders)" | "Build single-page CourseSession Workflow (attendance → notes → assessment → grades)" | Frontend Task 1 | Main UI |
| "Build VitalsForm (smart defaults, tab-through)" | "Build AttendanceForm (auto date/time, tab-through)" | Frontend Task 2 | Session form |
| "Build SOAPNoteEditor" | "Build LectureNoteEditor" | Frontend Task 3 | Note editor |
| "Build patient context sidebar (demographics, allergies, past visits)" | "Build student context sidebar (demographics, medical, academic history)" | Frontend Task 4 | Context panel |
| "Build Prescription form (drug search, dosage defaults)" | "Build Assignment form (task search, grade template defaults)" | Frontend Task 5 | Task creation |
| "Build Lab order form (test search, panels)" | "Build Practical task form (task search, rubrics)" | Frontend Task 6 | Practical form |
| "Build Lab result entry page (lab tech view)" | "Build Practical assessment entry page (examiner view)" | Frontend Task 7 | Assessment entry |
| "Build Pharmacy dispensing page (verify → dispense → stock deduct)" | "Build Grade entry page (verify → enter → publish to student)" | Frontend Task 8 | Grade entry |
| "Build Radiology order/report pages" | "Build Examination question/report pages" | Frontend Task 9 | Exam pages |
| "Write Pest tests for encounter → prescribe → lab → dispense chain" | "Write Pest tests for course enrollment → assignment → practical → grade chain" | Test | E2E test |

---

#### **SPRINT 6: ICD-11, AI Diagnostics, Voice & Templates** ⚠️ **Significant Changes Needed**

**Overall Theme:** Clinical/AI features → Academic curriculum/learning features

**Line Range:** Approximately 850–950

| Current Hospital Text | Replacement School Text | Context | Detailed Notes |
|---|---|---|---|
| "Deploy WHO ICD-API Docker container" | "Deploy Academic Standards API (curriculum classifications)" | Task 1 | Classification system |
| "Build `ICD11Service` (search, entity lookup, validate)" | "Build `CurriculumStandardsService` (search, classification lookup, validate)" | Task 2 | Standards API |
| "Build `ICD11Controller` + ICD11Code cache model" | "Build `CurriculumController` + CurriculumCode cache model" | Task 3 | API controller |
| "Build `icd11:sync` Artisan command" | "Build `curriculum:sync` Artisan command" | Task 4 | Data sync |
| "Build `LLMService` (OpenAI API integration)" | "Build `AcademicLLMService` (OpenAI API for learning recommendations)" | Task 5 | AI service |
| "Build `DiagnosticEngine` + `PromptBuilder` + `DiagnosticController`" | "Build `LearningRecommendationEngine` + `CurriculumBuilder` + `RecommendationController`" | Task 6 | AI engine |
| "Build AIDiagnosticLog model" | "Build AIRecommendationLog model" | Task 7 | Audit trail |
| "Build `WhisperService` (OpenAI Whisper API)" | "Build `VoiceTranscriptionService` (OpenAI Whisper for class notes)" | Task 8 | Voice service |
| "Build `TranscriptionController` (audio → text)" | "Build `NoteTranscriptionController` (audio lecture notes → text)" | Task 9 | Transcription API |
| "Build VoiceTranscription model" | "Build VoiceNoteTranscription model" | Task 10 | Data model |
| "Build ClinicalTemplate model + CRUD" | "Build LectureTemplate model + CRUD" | Task 11 | Template system |
| "Build TreatmentProtocol + LabPanel models" | "Build CurriculumFramework + PracticalRubric models" | Task 12 | Curriculum models |
| "Build UserFavorite + UserRecentItem + DrugDefault models" | "Build UserPreference + UserRecentAsignment + CourseDefault models" | Task 13 | User tracking |
| "Integrate ICD-11 ECT widget (`@whoicd/icd11ect`) into encounter page" | "Integrate Curriculum Standards widget into course planning page" | Frontend Task 1 | Standards selector |
| "Build `DiagnosisSelector` (primary/secondary diagnoses)" | "Build `TopicsSelector` (core/elective topics)" | Frontend Task 2 | Topic selection |
| "Build `AIDiagnosticPanel` (run AI, accept/reject, audit trail)" | "Build `AICurriculumPanel` (run recommendation, accept/modify, audit trail)" | Frontend Task 4 | AI UI |
| "Build `VoiceInput` component (Web Speech API + microphone button)" | "Build `VoiceNoteInput` component (Web Speech API + record button)" | Frontend Task 5 | Voice capture |
| "Wire voice input into SOAPNoteEditor" | "Wire voice input into LectureNoteEditor" | Frontend Task 6 | Integration |
| "Build Template management pages" | "Build Lecture Template management pages" | Frontend Task 7 | Template UI |
| "Build Favorites panel in prescription/lab forms" | "Build Course Defaults panel in assignment/practical forms" | Frontend Task 8 | Defaults panel |
| "Build Protocol selector (condition → auto-fill prescriptions)" | "Build Framework selector (curriculum → auto-fill topics/assignments)" | Frontend Task 9 | Auto-fill |

---

#### **SPRINT 7: Practicum & Class Management** ⚠️ **Major Theme Shift**

**Original Title:** "Inpatient Module & Phase 4-8 Migrations"  
**New Title:** "Practicum/Clinical Posting & Class Management"

**Line Range:** Approximately 950–1050

| Current Hospital Text | Replacement School Text | Context | Detailed Notes |
|---|---|---|---|
| "Build Ward model + CRUD controller" | "Build PracticumSite model + CRUD controller" | Task 2 | Practicum location (hospital/clinic for health schools, industry for vocational) |
| "Build Bed model + status management" | "Build WorkStation model + status management (available/in-use/maintenance)" | Task 3 | Physical resource |
| "Build Admission model + admit/discharge workflow" | "Build PracticumEnrollment model + enroll/complete workflow" | Task 4 | Lifecycle |
| "Build NursingNote model + controller" | "Build PracticumLog model + controller" | Task 5 | Practicum documentation |
| "Build discharge summary generation" | "Build practicum summary/completion certificate generation" | Task 6 | Completion document |
| "Build bed occupancy dashboard endpoint" | "Build practicum facility utilization endpoint" | Task 7 | Analytics |
| "Build Ward management pages (list, create, floor plan view)" | "Build Practicum Site management pages (list, create, facility details)" | Frontend Task 1 | Site management |
| "Build Bed board (visual grid: available=green, occupied=red, reserved=yellow)" | "Build Workstation board (visual grid: available=green, in-use=red, reserved=yellow)" | Frontend Task 2 | Visual dashboard |
| "Build Admission form (assign bed, admitting diagnosis)" | "Build Enrollment form (assign workstation, learning objectives)" | Frontend Task 3 | Enrollment form |
| "Build Bed occupancy dashboard" | "Build Practicum facility utilization dashboard" | Frontend Task 4 | Analytics |
| "Build Nursing notes pages" | "Build Practicum log pages" | Frontend Task 5 | Logging UI |
| "Build Ward round view (batch vitals entry for ward patients)" | "Build Supervisor review view (batch log review for practicum students)" | Frontend Task 6 | Batch view |
| "Build Discharge summary page" | "Build Completion certificate page" | Frontend Task 7 | Completion UI |

---

#### **SPRINT 8: Sponsorship & HR Operations** ⚠️ **Theme Update**

**Original Title:** "Insurance Claims & HR/Payroll"  
**New Title:** "Sponsorship Management & HR Operations"

**Line Range:** Approximately 1050–1120

| Current Hospital Text | Replacement School Text | Context | Detailed Notes |
|---|---|---|---|
| "Build InsuranceClaim model + lifecycle (draft → submitted → approved → settled)" | "Build SponsorshipClaim model + lifecycle (request → submitted → approved → disbursed)" | Task 1 | Sponsorship workflow |
| "Build InsuranceTariff model (HMO-specific pricing)" | "Build SponsorshipSchedule model (sponsor-specific fee coverage)" | Task 2 | Sponsor pricing |
| "Build claim submission controller (auto-generate from invoice)" | "Build claim submission controller (auto-generate from tuition)" | Task 3 | Claim creation |
| "Implement insurance bypass for payment gates" | "Implement sponsorship bypass for payment gates" | Task 4 | Payment mode |
| "Build claim settlement tracking" | "Build disbursement tracking" | Task 5 | Payment tracking |
| "Build HMO claims aging report" | "Build Sponsorship claims aging report" | Task 6 | Reporting |
| "Build Insurance claims list, detail, submission pages" | "Build Sponsorship claims list, detail, submission pages" | Frontend Task 1 | Claims UI |
| "Build Tariff management pages" | "Build Sponsorship fee schedule pages" | Frontend Task 2 | Configuration UI |
| "Build HMO dashboard (claims aging, settlement summary)" | "Build Sponsorship dashboard (claims aging, disbursement summary)" | Frontend Task 3 | Dashboard |

---

#### **SPRINT 9: Federation Engine & Analytics Dashboards**

**Status:** ✅ Mostly appropriate — but references to "hospitals" need updating

| Current Hospital Text | Replacement School Text | Context | Detailed Notes |
|---|---|---|---|
| "Build Network model + CRUD (create hospital networks)" | "Build Network model + CRUD (create education networks)" | Task 1 | Network scope |
| "Build `NetworkAggregationService` (revenue, patients, beds, diagnoses)" | "Build `NetworkAggregationService` (fees, enrollment, facilities, curriculum)" | Task 3 | Aggregation |
| "Build `NetworkDashboardController` (stats, comparison, surveillance)" | "Build `NetworkDashboardController` (stats, comparison, performance)" | Task 4 | Dashboard |
| "Build Federation pages: Network list, Network detail, Dashboard" | "Build Federation pages: Network list, Institution list, Aggregated Dashboard" | Frontend Task 1 | UI pages |
| "Build Network dashboard (KPI cards, revenue comparison chart, bed occupancy, disease surveillance)" | "Build Network dashboard (KPI cards, fee collection chart, enrollment stats, academic performance)" | Frontend Task 2 | Dashboard layout |
| "Build Referral tracking pages" | "Build Transfer/Inter-institution tracking pages" | Frontend Task 3 | Transfer UI |
| "Build comprehensive analytics dashboards (multi-tab: Revenue, Patients, Clinical, Inventory, HR)" | "Build comprehensive analytics dashboards (multi-tab: Fees, Enrollment, Academic, Resources, HR)" | Frontend Task 4 | Analytics tabs |

---

#### **SPRINT 10: Online Payment & Mobile API** ✅

**Status:** Mostly appropriate — payment method names may need updating

| Current Hospital Text | Replacement School Text | Context | Details |
|---|---|---|---|
| "Build online payment settings per facility (enable/disable, keys)" | "Build online payment settings per institution (enable/disable, keys)" | Task 4 | Config |
| "Build versioned API controllers (Patient, Encounter, Invoice, Inventory, Queue)" | "Build versioned API controllers (Student, CourseSession, Tuition, Resources, Attendance)" | Task 5 | API scope |

---

#### **SPRINT 11: E2E Testing & Integration** ⚠️ **Major Update Needed**

**Overall Theme:** Clinical testing scenarios → Academic testing scenarios

**Line Range:** Approximately 1350–1420

| Current Hospital Text | Replacement School Text | Context | Detailed Notes |
|---|---|---|---|
| **E2E Test: Patient Journey** | **E2E Test: Student Journey** | Suite name | Full academic lifecycle |
| "register → queue → encounter → vitals → SOAP (voice) → ICD-11 → AI → Rx → lab → billing → payment → dispense → receipt" | "enroll → attend class → record attendance → take assignment → complete practical → grade → billing → payment → transcript" | Suite description | Academic workflow |
| **E2E Test: Inpatient Journey** | **E2E Test: Practicum Journey** | Suite name | Clinical/practicum pathway |
| "admit → nursing notes → ward round → discharge" | "enroll in practicum → log activities → supervisor review → complete certificate" | Suite description | Practicum workflow |
| **E2E Test: Insurance Journey** | **E2E Test: Sponsorship Journey** | Suite name | Sponsorship pathway |
| "register insured patient → encounter → claim → settlement" | "enroll sponsored student → take courses → claim processing → disbursement" | Suite description | Sponsor workflow |
| **E2E Test: Billing Modes** | **E2E Test: Payment Modes** | Suite name | Payment testing |
| "prepay blocks, postpay allows, hybrid per-dept" | "upfront blocks, installment allows, hybrid per-institution" | Suite description | Payment mode |
| **E2E Test: Federation** | **E2E Test: Federation** | Suite name | (No change) |
| "create network → attach facilities → view aggregated dashboard" | "create network → attach institutions → view aggregated dashboard" | Suite description | Minor terminology |
| **E2E Test: Online Payment** | **E2E Test: Online Payment** | Suite name | (No change) |
| "Paystack inline → callback → receipt" | "Paystack inline → callback → invoice settled" | Suite description | Updated outcome |
| **E2E Test: HR Flow** | **E2E Test: HR Flow** | Suite name | (No change) |
| "create staff → attendance → leave → payroll" | "create staff profile → clock in/out → leave request → payroll" | Suite description | More academic-appropriate |

---

#### **SPRINT 12: Stabilization, UAT & Go-Live** ⚠️

| Current Hospital Text | Replacement School Text | Context | Details |
|---|---|---|---|
| "Conduct UAT with stakeholders (walk full patient journey)" | "Conduct UAT with stakeholders (walk full student journey)" | Task | Scenario |
| "Conduct UAT: inpatient admission → discharge" | "Conduct UAT: practicum enrollment → completion" | Task | Practicum UAT |
| "Conduct UAT: insurance claim lifecycle" | "Conduct UAT: sponsorship claim lifecycle" | Task | Sponsorship UAT |
| "Conduct UAT: HR/payroll flow" | "Conduct UAT: staff management and payroll flow" | Task | HR UAT |
| "Prepare pilot facility: create facility, departments, fee schedules, staff, products" | "Prepare pilot institution: create institution, departments, fee schedules, staff, courses" | Task | Setup |

---

### **SECTION 6-15: Remaining Sections**

#### **Section 6: Definition of Done** ✅
No hospital-specific references — already generic.

#### **Section 7: Development Workflow** ✅
No hospital-specific references — already generic.

#### **Section 8: Environment Setup** ✅
No hospital-specific references — already generic.

#### **Section 9: Dependency Installation** ✅
No hospital-specific references — already generic.

#### **Section 10: Database Migration Execution Order** ⚠️

**Line Range:** 1550–1600

| Current Hospital Text | Replacement School Text | Context |
|---|---|---|
| All table names reference IHMS (facilities, patients, encounters, prescriptions, etc.) | Need to verify against SRMS database schema in SRMS_Database_Schema.md | Database mapping | **ACTION:** Cross-check with actual SRMS schema document to ensure correct table names |

#### **Section 11: Testing Strategy** ⚠️

**Line Range:** 1620–1700

| Current Reference | Updated Reference | Context |
|---|---|---|
| `patient-journey.spec.ts` | `student-journey.spec.ts` | Test file name |
| `inpatient-journey.spec.ts` | `practicum-journey.spec.ts` | Test file name |
| `insurance-journey.spec.ts` | `sponsorship-journey.spec.ts` | Test file name |

#### **Section 12: Risk Register** ⚠️

**Line Range:** Location TBD (not in visible text)

| Current Risk | Updated Risk | Context |
|---|---|---|
| "Doctor orders" → "Lecturer assigns" | Assignment workflow | Risk related to service ordering |
| "ICD-11 API" → "Curriculum Standards API" | Standards reference | Risk related to classification system |

#### **Section 13: Quality Gates** ⚠️

**Line Range:** Location TBD

| Current Criterion | Updated Criterion | Gate # |
|---|---|---|
| "Patient registration → hospital number → barcode card" | "Student enrollment → student ID → ID card" | Gate 1 |
| "Billing modes (prepay/postpay)" | "Payment modes (upfront/installment)" | Gate 2 |
| "Insurance claims lifecycle" | "Sponsorship claims lifecycle" | Gate 4 |
| "Inpatient admission → discharge" | "Practicum enrollment → completion" | Gate 4 |

#### **Section 14: Deployment Milestones** ✅
No hospital-specific references.

#### **Section 15: Communication Cadence** ✅
No hospital-specific references.

#### **Section 16: Quick Reference Card** ⚠️ **MAJOR UPDATE**

**Current Content:** References hospital entities (patient, facility, facility_id, etc.)

| Current Text | Replacement | Context |
|---|---|---|
| "PHASES: All 8 phases + Federation + Payments + SMS + E2E" | "PHASES: All 12 phases + Federation + Payments + SMS + E2E" | Scope |
| "~75 database tables" | "~75 database tables" | Same across all contexts |
| All hospital terminology in the card | School terminology equivalents | Full rewrite needed |

---

## Summary: Replacement Statistics

### By Sprint

| Sprint | Status | Count |
|---|---|---|
| **0** | ✅ Complete | 0 |
| **1** | ⚠️ Partial | 11 (Role enum) |
| **2** | ✅ Complete | 0 |
| **3** | ❌ Critical | 20+ replacements |
| **4** | ❌ Critical | 16+ replacements |
| **5** | ❌ Critical | 28+ replacements |
| **6** | ❌ Critical | 23+ replacements |
| **7** | ⚠️ Major | 15+ replacements |
| **8** | ⚠️ Major | 9+ replacements |
| **9** | ⚠️ Moderate | 7+ replacements |
| **10** | ⚠️ Minor | 2+ replacements |
| **11** | ❌ Critical | 20+ replacements |
| **12** | ⚠️ Moderate | 8+ replacements |

### By Category

| Category | Count | Priority |
|---|---|---|
| Database Model References | 50+ | 🔴 Critical |
| Workflow Action References | 35+ | 🔴 Critical |
| Role References | 11 | 🔴 Critical |
| Feature Descriptions | 40+ | 🟡 High |
| UI Page References | 25+ | 🟡 High |
| Test Suite Names | 7 | 🟡 High |
| Success Criteria | 15+ | 🟡 High |
| **TOTAL** | **~200** | — |

---

## Recommended Implementation Approach

### Phase 1: Foundation (1 hour)
1. Delete duplicate hospital sprint calendar (lines 273–283 in Section 4)
2. Update role enum in Sprint 1
3. Update Quick Reference Card

### Phase 2: Heavy Lifting (2–3 hours)
1. Sprint 3: Student/enrollment terminology (23 replacements)
2. Sprint 4: Course/resource terminology (16 replacements)
3. Sprint 5: Academic workflow terminology (28 replacements)
4. Sprint 6: Curriculum/learning terminology (23 replacements)

### Phase 3: Supporting Changes (1–2 hours)
1. Sprint 7: Practicum/site terminology (15 replacements)
2. Sprint 8: Sponsorship terminology (9 replacements)
3. Sprint 9: Federation wording (7 replacements)
4. Sprint 11–12: Test suite and UAT naming (28 replacements)

### Phase 4: Verification (30 min)
1. Cross-check Section 10 (database tables) against SRMS_Database_Schema.md
2. Search entire file for remaining hospital references (grep "patient", "doctor", "nurse", "facility", "hospital", "clinical", "medication", "diagnosis")
3. Final proof-read

---

## Files Referenced

- **SRMS_Implementation_Plan.md** — Source document (being updated)
- **SRMS_Database_Schema.md** — For table name verification in Section 10
- **SRMS_Developer_Guidelines.md** — For terminology consistency
- **IHMS_PRD_Laravel.md** — For hospital reference (as fallback)

---

## Notes for Implementation

1. **Case sensitivity:** Preserve capitalization (Hospital Number → Student ID, not student id)
2. **Consistency:** Once a replacement is made, search for all variants (singular, plural, possessive)
3. **Context matters:** "Facility" in code context (BelongsToFacility trait) differs from "facility" in descriptions
4. **Plural forms:** "Patients → Students", "Prescriptions → Assignments", etc.
5. **Acronyms:** SOAP → (depends on context; in school: Learning Objectives/Assessment Notes)
6. **AI/Diagnostics in schools:** Typically curriculum suggestions, learning path recommendations, not medical

---

**Document Status:** ✅ Ready for Implementation  
**Date Created:** March 13, 2026  
**Recommended Completion:** By March 14, 2026
