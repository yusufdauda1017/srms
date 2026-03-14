# Student Records Management System (SRMS)

🎓 A comprehensive, multi-tenant educational platform for managing student enrollment, academic records, and institutional operations.

> **Built with NestJS + React + TypeScript for scalability and reliability**

[![NestJS](https://img.shields.io/badge/NestJS-10.x-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16.x-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](#license)

## 🌟 Features

- **Dual Portal Architecture**: Separate student and staff portals with role-based access
- **Multi-Tenant System**: Support for unlimited institutions with complete data isolation
- **Complete Admission Workflow**: From application to enrollment
- **Academic Management**: Courses, grades, transcripts, GPA calculation
- **Financial Management**: Fee tracking, payment processing, invoicing
- **Reporting & Analytics**: Comprehensive institutional reports
- **Real-Time Notifications**: Email, SMS, and in-app alerts
- **Practicum Management**: Clinical postings and logbook tracking

## 🛠️ Technology Stack

### Backend
- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Runtime**: Node.js 20.x LTS
- **Database**: PostgreSQL 16.x
- **ORM**: Prisma 5.x
- **Caching**: Redis 7.x
- **API Documentation**: Swagger/OpenAPI

### Frontend
- **Framework**: React 18.x
- **Build Tool**: Vite 5.x
- **Language**: TypeScript 5.x
- **Styling**: TailwindCSS 3.x
- **UI Components**: shadcn/ui
- **State Management**: Zustand
- **HTTP Client**: Axios

### Infrastructure
- **Reverse Proxy**: Nginx 1.26.x
- **Containerization**: Docker
- **Orchestration**: Docker Compose (development)
- **Queue System**: Bull (Redis-based)

## 📋 Prerequisites

- Node.js 20.x LTS
- npm or yarn
- Docker & Docker Compose
- PostgreSQL 16.x (for development without Docker)
- Redis 7.x (for development without Docker)

## 🚀 Quick Start

### Option 1: Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/srms.git
cd srms

# Set up environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start all services
docker-compose up -d

# Migrate database
docker-compose exec backend npm run prisma:migrate

# Access the application
# Frontend: http://localhost:5173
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

# Update DATABASE_URL in .env to your local PostgreSQL

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed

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

# Start development server
npm run dev

# App available at http://localhost:5173
```

## 📚 Project Structure

```
srms/
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── modules/        # Feature modules
│   │   ├── config/         # Configuration
│   │   ├── common/         # Guards, interceptors, decorators
│   │   └── main.ts
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── package.json
├── frontend/                # React + Vite app
│   ├── src/
│   │   ├── pages/          # Route pages
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom hooks
│   │   ├── store/          # Zustand stores
│   │   └── App.tsx
│   └── package.json
├── docs/                    # Documentation
│   ├── SRMS_PRD_TypeScript.md
│   ├── SRMS_Database_Schema.md
│   ├── SRMS_Developer_Guidelines.md
│   └── SRMS_Implementation_Plan.md
├── docker-compose.yml
└── .gitignore
```

## 🗄️ Database

### Architecture
- Single PostgreSQL database for all institutions
- Multi-tenancy via `institution_id` field
- Complete data isolation at application level

### Setup
```bash
# Create database
createdb srms_db

# Run migrations
npm run prisma:migrate

# View database
npm run prisma:studio
```

## 🔐 Authentication

- JWT-based authentication
- Role-based access control (RBAC)
- 9 distinct user roles with granular permissions
- Secure password hashing with bcryptjs

## 📖 Documentation

Complete documentation is available in the `/docs` folder:

- [Product Requirements Document](./docs/SRMS_PRD_TypeScript.md)
- [Database Schema](./docs/SRMS_Database_Schema.md)
- [Developer Guidelines](./docs/SRMS_Developer_Guidelines.md)
- [Implementation Plan](./docs/SRMS_Implementation_Plan.md)

## 🧪 Testing

```bash
# Backend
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
