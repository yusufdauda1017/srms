# 🏗️ Backend Refactoring Plan - Modular Architecture

**Status**: Planning Phase  
**Current Date**: March 20, 2026  
**Estimated Duration**: 2-3 hours  
**Risk Level**: LOW (no deletions, gradual migration)

---

## 📊 Current Structure (Problematic)

```
src/
├── routes/
│   ├── index.ts              ← Route aggregator
│   ├── auth.ts               ← Auth endpoints
│   ├── institution.ts        ← Institution endpoints
│   ├── institution-users.ts  ← Institution users endpoints
│   └── audit.ts              ← Audit log endpoints
│
├── services/
│   ├── auditService.ts       ← Audit logging
│   ├── connectionPoolManager.ts ← DB connections
│   ├── redis.ts              ← Cache management
│   └── tenantContext.ts      ← Tenant context
│
├── middleware/
│   ├── errorHandler.ts       ← Error handling
│   ├── setTenantContext.ts   ← Set tenant in request
│   └── tenantDetection.ts    ← Detect tenant from domain
│
├── config/
│   └── database.ts
│
├── types/
│   └── express.d.ts
│
├── utils/
│   ├── jwt.ts
│   ├── logger.ts
│   └── tenantDbManager.ts
│
└── index.ts
```

**Problems:**
- ❌ Logic scattered across folders
- ❌ Hard to find all auth code (spread between routes + services)
- ❌ Adding admissions feature will be messy
- ❌ Difficult to test in isolation
- ❌ No clear module boundaries

---

## ✅ Target Structure (Professional)

```
src/
├── 📂 modules/                           ← FEATURE-BASED ORGANIZATION
│   │
│   ├── 📂 shared/                        ← Shared across all modules
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   ├── tenantDetection.ts
│   │   │   └── setTenantContext.ts
│   │   ├── services/
│   │   │   ├── connectionPoolManager.ts
│   │   │   ├── redis.ts
│   │   │   ├── tenantContext.ts
│   │   │   ├── audit.service.ts         ← Extracted
│   │   │   └── logger.ts
│   │   └── types/
│   │       └── express.d.ts
│   │
│   ├── 📂 auth/
│   │   ├── auth.controller.ts           ← From routes/auth.ts
│   │   ├── auth.service.ts              ← Business logic
│   │   ├── auth.routes.ts               ← Routes
│   │   ├── auth.interface.ts            ← Types for auth
│   │   ├── auth.middleware.ts           ← Auth-specific middleware
│   │   └── index.ts                     ← Public exports
│   │
│   ├── 📂 institutions/
│   │   ├── institution.controller.ts    ← From routes/institution.ts
│   │   ├── institution.service.ts       ← Business logic
│   │   ├── institution.routes.ts        ← Routes
│   │   ├── institution.interface.ts     ← Types
│   │   └── index.ts
│   │
│   ├── 📂 users/
│   │   ├── user.controller.ts           ← From routes/institution-users.ts
│   │   ├── user.service.ts              ← Business logic
│   │   ├── user.routes.ts               ← Routes
│   │   ├── user.interface.ts            ← Types
│   │   └── index.ts
│   │
│   ├── 📂 students/                     ← FUTURE: Phase 5
│   │   ├── student.controller.ts
│   │   ├── student.service.ts
│   │   ├── student.routes.ts
│   │   ├── student.interface.ts
│   │   └── index.ts
│   │
│   └── 📂 admissions/                   ← FUTURE: New feature
│       ├── applicant.controller.ts
│       ├── applicant.service.ts
│       ├── application.controller.ts
│       ├── application.service.ts
│       ├── payment.controller.ts
│       ├── payment.service.ts
│       ├── admission.routes.ts
│       ├── admission.interface.ts
│       └── index.ts
│
├── 📂 config/
│   └── database.ts
│
├── 📂 utils/
│   ├── jwt.ts
│   ├── logger.ts (may move to shared)
│   └── tenantDbManager.ts
│
├── index.ts                              ← Main server file (UPDATED)
│
└── routes.ts                             ← NEW: Central route aggregator
```

---

## 🎯 Refactoring Steps

### **Phase 1: Setup & Planning** ✅ (This phase)
- [x] Analyze current structure
- [x] Create refactoring plan
- [x] Identify files to move
- [x] Plan import updates

### **Phase 2: Create New Structure** (Next)
- [ ] Create `modules/` directory
- [ ] Create `modules/shared/` subdirectories
- [ ] Create feature module directories

### **Phase 3: Move & Organize Files** (Critical)
- [ ] Move middleware to `modules/shared/middleware/`
- [ ] Move core services to `modules/shared/services/`
- [ ] Move auth logic to `modules/auth/`
- [ ] Move institutions logic to `modules/institutions/`
- [ ] Move users logic to `modules/users/`

### **Phase 4: Create Controllers & Interfaces**
- [ ] Extract auth controller from auth.ts
- [ ] Create auth.interface.ts with types
- [ ] Repeat for institutions, users

### **Phase 5: Update All Imports**
- [ ] Update index.ts imports
- [ ] Update route imports in each module
- [ ] Update service imports within modules
- [ ] Test imports work

### **Phase 6: Update Root Routes Aggregator**
- [ ] Create new `routes.ts` in src/
- [ ] Import all module routes
- [ ] Update `index.ts` to use new routes.ts
- [ ] Remove old routes/ folder (keep for reference)

### **Phase 7: Testing & Validation**
- [ ] Run backend tests
- [ ] Check all API endpoints
- [ ] Verify tenant detection still works
- [ ] Test error handling

---

## 📋 Files to Move/Create

### Move to `modules/shared/middleware/`
```
FROM: src/middleware/
  ✓ errorHandler.ts
  ✓ setTenantContext.ts
  ✓ tenantDetection.ts
```

### Move to `modules/shared/services/`
```
FROM: src/services/
  ✓ connectionPoolManager.ts
  ✓ redis.ts
  ✓ tenantContext.ts
  ✓ auditService.ts (extracted)
```

### Move to `modules/auth/`
```
FROM: src/routes/auth.ts
  → auth.controller.ts (endpoints)
  → auth.service.ts (business logic)
  → auth.routes.ts (route definitions)
  → auth.interface.ts (TypeScript types)
  → auth.middleware.ts (JWT verification, etc.)
  → index.ts (exports)
```

### Move to `modules/institutions/`
```
FROM: src/routes/institution.ts
  → institution.controller.ts
  → institution.service.ts
  → institution.routes.ts
  → institution.interface.ts
  → index.ts
```

### Move to `modules/users/`
```
FROM: src/routes/institution-users.ts
  → user.controller.ts
  → user.service.ts
  → user.routes.ts
  → user.interface.ts
  → index.ts
```

### Create (Empty for later) `modules/students/`
```
  ✓ student.controller.ts
  ✓ student.service.ts
  ✓ student.routes.ts
  ✓ student.interface.ts
  ✓ index.ts
```

### Create (Empty for later) `modules/admissions/`
```
  ✓ applicant.controller.ts
  ✓ applicant.service.ts
  ✓ application.controller.ts
  ✓ application.service.ts
  ✓ payment.controller.ts
  ✓ payment.service.ts
  ✓ admission.routes.ts
  ✓ admission.interface.ts
  ✓ index.ts
```

---

## 🔄 Import Changes Summary

### Current (OLD)
```typescript
import { authRoutes } from "./routes/auth";
import { institutionRoutes } from "./routes/institution";
import { auditRoutes } from "./routes/audit";
import { errorHandler } from "@middleware/errorHandler";
import { tenantDetectionMiddleware } from "@middleware/tenantDetection";
```

### New (AFTER REFACTOR)
```typescript
import { authRoutes } from "@modules/auth";
import { institutionRoutes } from "@modules/institutions";
import { userRoutes } from "@modules/users";
import { errorHandler } from "@modules/shared/middleware/errorHandler";
import { tenantDetectionMiddleware } from "@modules/shared/middleware/tenantDetection";
```

---

## ✨ Benefits After Refactoring

### 1. **Clear Module Boundaries**
- Auth module: all auth logic isolated
- Institutions module: all institution logic isolated
- Users module: all user logic isolated
- Students module: ready for Phase 5
- Admissions module: ready for new feature

### 2. **Easier to Develop**
- New developer wants to add student feature? Go to `modules/students/`
- New developer wants to understand auth? Go to `modules/auth/`

### 3. **Easier to Test**
```typescript
// Test auth module independently
import { authService } from "@modules/auth/auth.service";

// Test institutions module independently
import { institutionService } from "@modules/institutions/institution.service";
```

### 4. **Scales Beautifully**
```
Current: 5 routes + 4 services = MESSY
After: 5 modules × (controller + service + routes) = ORGANIZED
Future: Add admissions module without touching other code
```

### 5. **Feature Addition = 1 New Folder**
```
Want to add grades? → Create modules/grades/
Want to add payments? → Create modules/payments/
Want to add reports? → Create modules/reports/
```

---

## ⚠️ What Could Go Wrong & How We Prevent It

| Risk | Prevention |
|------|-----------|
| Breaking API endpoints | Test all endpoints after refactor |
| Circular imports | Structure modules properly with index.ts |
| Tenant detection breaks | Keep middleware in shared folder |
| Database connections fail | Test tenant switching after refactor |
| Missing imports | Use find/replace for path updates |

---

## ✅ Success Criteria

After refactoring, you should be able to:

- [x] All API endpoints work (test with Postman/curl)
- [x] Multi-tenant detection works (test with different subdomains)
- [x] Error handling works (test invalid requests)
- [x] New code structure is intuitive (developers can find code easily)
- [x] Ready to add admissions module (add `modules/admissions/` without changing existing code)

---

## 📆 Estimated Timeline

| Phase | Duration | Tasks |
|-------|----------|-------|
| Phase 1 (Setup) | 15 min | ✅ DONE - This plan |
| Phase 2 (Create dirs) | 5 min | Create folder structure |
| Phase 3 (Move files) | 20 min | Mv files to new locations |
| Phase 4 (Create controllers) | 25 min | Extract controllers from routes |
| Phase 5 (Update imports) | 30 min | Fix all import paths |
| Phase 6 (Update aggregator) | 10 min | Create new routes.ts |
| Phase 7 (Testing) | 15 min | Test endpoints |
| **TOTAL** | **120 min** | **2 hours** |

---

## 🚀 Ready to Start?

The plan is solid, low-risk, and will make your codebase professional-grade.

**Next**: Confirm you want to proceed, then I'll execute phases 2-7 automatically.

Would you like me to:
- ✅ Execute the full refactoring now? OR
- ❓ Go phase by phase with explanations?




so but i have the questuons before proceed 
1. you know i have  2 options in creating institutions
(a) used customs domain.
(b) used the subdomain
so i hopr you design it based on like that with options 
2. i have my folder modules which include everything regarding servie, middleware and route but in backend src folder i saw the folders of them.
3. in my db i saw domain table which is like 
domains                 Domain[]              @relation("InstitutionDomains")
is refreced to customs domain but you have to check it so that we will not confused so that if its customs domain so you should delete it and leave the new one