# Nigerian IHMS — Product Requirements Document (PRD)

> **Integrated Hospital Management System for the Nigerian Healthcare Market**  
> **Laravel 12 + Inertia.js 2.x (React 19.2) Implementation**  
> **AI-Powered Clinical Decision Support, Voice-Enabled Documentation & ICD-11 Classification**  
> **Federated Hospital Network with Cross-Facility Reporting**  
> **Phased Implementation Plan with Role-Based Access Control**

---

## Document Information

| Property | Value |
|----------|-------|
| **Version** | 3.3 |
| **Date** | February 15, 2026 |
| **Status** | Draft |
| **Project Type** | Fresh Build (Greenfield) |
| **Architecture Style** | Federated Multi-Tenant SaaS (On-Premise & Cloud) |
| **Architecture Pattern** | Domain-Driven Modular Monolith |
| **Framework** | Laravel 12 + Inertia.js 2.x (React 19.2) |
| **AI Engine** | OpenAI GPT-4o API — Clinical Decision Support (requires internet) |
| **Voice Engine** | Web Speech API (offline) + OpenAI Whisper API (online) — Voice-to-Text Documentation |

---

## Executive Summary

This PRD outlines the phased development of a **scalable, AI-powered Integrated Hospital Management System (IHMS)** designed specifically for the Nigerian healthcare market. The system will support the entire spectrum of healthcare facilities—from small clinics to teaching hospitals—using Laravel 12’s elegant, maintainable architecture prioritizing **simplicity**, **scalability**, and **clinical intelligence**.

### Core Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Simplicity** | Multi-role RBAC via Laravel Gates/Policies, Eloquent ORM, minimal abstraction |
| **Scalability** | Multi-tenant from day one, read replicas, query separation, horizontal scaling ready |
| **Tenant Isolation** | `facility_id` via request-scoped TenantContext + Global Scopes, zero cross-facility data access |
| **Modularity** | Domain-driven module structure, Laravel Pennant feature flags, phase-based activation |
| **Nigerian Context** | NHIS/HMO integration, Naira currency, local regulatory compliance |
| **Paperless First** | Digital workflows, e-signatures, zero paper dependency |
| **Clinical Efficiency** | Minimal clicks, smart defaults, templates, auto-complete — doctors document in seconds, not minutes |
| **Data Integrity** | Database transactions on all multi-table writes, UUIDv7 public identifiers |
| **Auditability** | Comprehensive polymorphic audit log for every data change, immutable trail |
| **Observability** | Structured logging, health checks, Laravel Pulse, Sentry error tracking |
| **On-Premise Resilience** | Designed for on-premise LAN deployment, graceful degradation during WAN outages |
| **Full-Text Search** | Laravel Scout + Meilisearch for instant fuzzy search across patients, drugs, ICD-11 codes |
| **ICD-11 Classification** | WHO ICD-11 Embedded Coding Tool (ECT) with local API deployment — structured, multi-axial, URI-based coding |
| **AI-Powered Intelligence** | Clinical decision support — AI-assisted diagnosis, treatment suggestions, drug interaction alerts |
| **Voice-First Documentation** | Voice-to-text for all clinical notes — doctors speak, system transcribes and structures |
| **Hospital Federation** | Network-of-hospitals model — group state-owned, NGO, or private hospital chains under a single network with cross-facility analytics, patient referral tracking, and consolidated reporting |
| **Light/Dark Mode** | System-aware theming with manual override — light, dark, and system preference modes via CSS variables and `@custom-variant`, persisted per user |

---

## Unique Value Proposition

### The Problem

Nigerian healthcare facilities face critical challenges:
- **Paper-based chaos**: Lost files, illegible handwriting, duplicate records
- **Revenue leakage**: Unbilled services, manual invoicing errors, insurance claim denials
- **Operational blindness**: No real-time visibility into bed occupancy, staff productivity, inventory
- **Compliance burden**: Manual NHIS reporting, audit failures, accreditation struggles
- **Fragmented systems**: Billing disconnected from clinical, pharmacy from prescriptions

### Our Solution: **100% Paperless Hospital Operations**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          PAPERLESS HOSPITAL ECOSYSTEM                           │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   DIGITAL PATIENT JOURNEY (with Payment Gates 💰)                              │
│                                                                                 │
│   NEW PATIENT:                                                                  │
│   ┌──────────┐  💰 ┌──────────┐  💰 ┌──────────┐    ┌──────────┐              │
│   │  Register │ →  │ Pay Folder│ →  │Pay Consult│ →  │ See      │              │
│   │ (Create   │    │   Fee     │    │   Fee     │    │ Doctor   │              │
│   │  Patient) │    │ (₦2,000)  │    │ (₦3,000)  │    │          │              │
│   └──────────┘    └──────────┘    └──────────┘    └──────────┘              │
│                                                                                 │
│   RETURNING PATIENT:                                                            │
│   ┌──────────┐  💰 ┌──────────┐    ┌──────────┐                                │
│   │ Check-in │ →  │Pay Consult│ →  │ See      │                                │
│   │(Scan Card)│    │   Fee     │    │ Doctor   │                                │
│   └──────────┘    └──────────┘    └──────────┘                                │
│                                                                                 │
│   AFTER CONSULTATION (Doctor Orders):                                           │
│   ┌──────────┐  💰 ┌──────────┐    ┌──────────┐    ┌──────────┐               │
│   │ Lab/Rx/  │ →  │ Pay at   │ →  │ Service  │ →  │ Results/ │               │
│   │ Radiology│    │ Billing  │    │ Rendered │    │ Dispense │               │
│   │ Order    │    │ (Prepay) │    │          │    │          │               │
│   └──────────┘    └──────────┘    └──────────┘    └──────────┘               │
│                                                                                 │
│   💰 = Payment Gate (configurable: Prepay / Postpay / Hybrid per facility)     │
│   Insurance patients bypass payment gates → charges go to HMO/NHIS claim       │
│   Emergency patients bypass payment gates → billed after stabilization         │
│                                                                                 │
│   UNIFIED CLINICAL WORKFLOW                                                 │
│   ┌──────────────────────────────────────────────────────────────────────────┐  │
│   │  Consultation → Lab Order → Results → Prescription → Dispensing → Billing│  │
│   │       ↓            ↓           ↓            ↓             ↓          ↓   │  │
│   │   [Auto-linked] [Auto-billed] [Auto-alert] [Auto-stock] [Auto-deduct] [✓]│ │
│   └──────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│   REAL-TIME INTELLIGENCE                                                        │
│   • Live bed occupancy dashboard                                                │
│   • Revenue per department per hour                                             │
│   • Stock levels with auto-reorder alerts                                       │
│   • Staff productivity metrics                                                  │
│   • Insurance claim aging reports                                               │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Key Differentiators

| Feature | Traditional Systems | Nigerian IHMS |
|---------|---------------------|---------------|
| **Patient Flow** | Paper folders, manual tracking | Barcode check-in, digital queue |
| **Registration** | Paper forms, lost folders | Digital registration with configurable folder fee |
| **Clinical Notes** | Handwritten, illegible | Structured SOAP with **voice-to-text** + AI structuring |
| **Lab Results** | Paper printouts, manual delivery | Auto-push to doctor dashboard |
| **Prescriptions** | Paper scripts, lost in transit | E-prescription to pharmacy queue |
| **Billing** | Post-service manual entry, revenue leakage | Configurable payment gates — prepay, postpay, or hybrid per facility/department |
| **Service Payment** | Patient pays at end (or forgets) | Auto-invoice on doctor's order, service blocked until paid (prepay) or tracked on balance (postpay) |
| **Insurance** | Manual claim forms, 60-day delays | Auto-submission, 7-day settlement, payment gates auto-bypassed |
| **Inventory** | Monthly stock count | Real-time deduction on dispense |
| **Reporting** | Excel spreadsheets | Live dashboards, one-click exports |
| **Diagnosis** | Fully manual, experience-dependent | **AI-assisted** differential diagnosis + treatment suggestions |

### The Paperless Promise

**Zero Paper Touchpoints:**
1. ✅ Digital patient registration (no paper forms)
2. ✅ Electronic consent capture (signature pad/touch)
3. ✅ Digital vital signs entry (no paper charts)
4. ✅ E-prescriptions (no paper scripts)
5. ✅ Digital lab/radiology orders (no request forms)
6. ✅ Electronic results delivery (no paper printouts)
7. ✅ Digital nursing notes (no bedside charts)
8. ✅ Thermal receipts (80mm, dual-copy: patient + hospital) & e-receipts (WhatsApp/SMS/Email)
9. ✅ Digital discharge summary (patient portal)
10. ✅ Electronic audit trail (no paper logs)

---

## Clinical Workflow Optimization (Minimal Clicks Philosophy)

> **Design Goal:** A doctor should complete a full consultation in **under 60 seconds** of system interaction

### The Problem with Traditional EMRs

| Pain Point | Traditional EMR | Nigerian IHMS Solution |
|------------|-----------------|------------------------|
| Too many clicks | 15+ clicks to prescribe one drug | 2-3 clicks with smart defaults |
| Redundant typing | Re-enter patient info every visit | Auto-populated from context |
| Slow searches | Scroll through 500+ drugs | Fuzzy search + favorites + recent |
| No defaults | Start from scratch every time | Templates + protocols + last visit |
| Context switching | Jump between screens | Single-page workflow with sections |

### Core UX Principles for Clinical Staff

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                     MINIMAL CLICKS PHILOSOPHY                                    │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   1️⃣  SMART DEFAULTS                                                            │
│   • Default dosage, frequency, duration pre-filled for common drugs             │
│   • Default lab panels for common conditions (Malaria panel, Typhoid panel)     │
│   • Default vital signs within normal range (nurse just confirms or edits)      │
│                                                                                  │
│   2️⃣  FAVORITES & RECENTS                                                       │
│   • Doctor's top 20 most-prescribed drugs (1-click access)                      │
│   • Recent prescriptions for this patient ("repeat last")                       │
│   • Favorite lab order combinations                                             │
│   • Frequently used ICD-11 diagnosis codes                                      │
│                                                                                  │
│   3️⃣  TEMPLATES & PROTOCOLS                                                     │
│   • Consultation templates by specialty (Pediatrics, O&G, Surgery)              │
│   • SOAP note templates with pre-filled structures                              │
│   • Treatment protocols (Malaria → Artesunate + Lumefantrine + Paracetamol)     │
│   • Facility-specific protocols (customizable by admin)                         │
│                                                                                  │
│   4️⃣  AUTO-COMPLETE & FUZZY SEARCH                                              │
│   • Type 3 letters → instant suggestions ("art" → Artesunate)                   │
│   • ICD-11 code search via WHO Embedded Coding Tool ("fever" → 1A07, 1C11)     │
│   • Patient search by partial name, phone, or hospital number                   │
│   • Fuzzy matching handles typos ("paracetmol" → Paracetamol)                  │
│                                                                                  │
│   5️⃣  CONTEXTUAL ACTIONS                                                        │
│   • Patient context persists across all tabs (no re-selection)                  │
│   • Previous visit summary visible during current consultation                  │
│   • Lab results inline with clinical notes (no tab switching)                   │
│   • One-click "Order Same Labs" from previous visit                            │
│                                                                                  │
│   6️⃣  BULK & BATCH OPERATIONS                                                   │
│   • Order multiple labs in one action                                           │
│   • Prescribe multiple drugs in one submission                                  │
│   • Batch vital signs entry for ward rounds                                     │
│   • Bulk discharge processing                                                   │
│                                                                                  │
│   7️⃣  VOICE & SHORTCUT READY                                                    │
│   • Keyboard shortcuts for power users (Ctrl+P = Prescribe, Ctrl+L = Lab)       │
│   • **Voice-to-text active** for clinical notes, SOAP, prescriptions, nursing    │
│   • Barcode scan for patient identification                                     │
│                                                                                  │
│   8️⃣  AI-POWERED CLINICAL INTELLIGENCE                                           │
│   • AI diagnostic suggestions based on symptoms, vitals, and patient history    │
│   • Drug interaction warnings powered by AI knowledge base                      │
│   • Treatment protocol recommendations with evidence-based references           │
│   • Differential diagnosis ranking with confidence scores                       │
│   • Smart clinical note structuring from voice dictation                        │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Click Count Targets

| Action | Traditional EMR | Our Target | How |
|--------|-----------------|------------|-----|
| **Find patient** | 5-8 clicks | 1 scan or 2 clicks | Barcode scan or type-ahead search |
| **Record vitals** | 12+ clicks | 4 clicks | Smart defaults, tab-through fields |
| **Write SOAP note** | 20+ clicks | 1-2 clicks | **Voice dictation** + AI auto-structuring |
| **Prescribe 1 drug** | 8-15 clicks | 2-3 clicks | Favorites + smart defaults |
| **Prescribe 5 drugs** | 40-75 clicks | 8-12 clicks | Protocol template + batch add |
| **Order lab panel** | 10-20 clicks | 2 clicks | Pre-defined panels |
| **Diagnose patient** | Manual only | 1 click | **AI diagnostic suggestion** from vitals + symptoms |
| **Complete consultation** | 60-100 clicks | 10-18 clicks | Voice + AI + single-page workflow |

### Implementation Patterns

**Database Migrations for Efficiency:**

```php
<?php
// database/migrations/2026_02_07_create_user_favorites_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Doctor's favorite drugs (personalized quick-access)
        Schema::create('user_favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->enum('favorite_type', ['drug', 'lab_test', 'diagnosis', 'template', 'protocol']);
            $table->unsignedBigInteger('item_id');
            $table->integer('display_order')->default(0);
            $table->integer('use_count')->default(0);
            $table->timestamp('last_used_at')->nullable();
            $table->timestamps();
            
            $table->unique(['user_id', 'favorite_type', 'item_id']);
        });

        // Pre-defined drug defaults (facility-level)
        Schema::create('drug_defaults', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('product_id')->constrained()->onDelete('cascade');
            $table->string('default_dosage', 100);
            $table->string('default_frequency', 100);
            $table->string('default_duration', 100);
            $table->integer('default_quantity');
            $table->text('default_instructions')->nullable();
            $table->timestamps();
            
            $table->unique(['facility_id', 'product_id']);
        });

        // Clinical templates (SOAP, protocols, order sets)
        Schema::create('clinical_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('name', 200);
            $table->enum('template_type', ['soap_note', 'prescription_protocol', 'lab_panel', 'order_set', 'discharge']);
            $table->string('specialty', 100)->nullable();
            $table->json('content');
            $table->boolean('is_system')->default(false);
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamps();
        });

        // Pre-defined lab panels (order multiple tests with one click)
        Schema::create('lab_panels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('lab_panel_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('panel_id')->constrained('lab_panels')->onDelete('cascade');
            $table->foreignId('test_id')->constrained('products');
            $table->timestamps();
        });

        // Treatment protocols (condition → multiple prescriptions)
        Schema::create('treatment_protocols', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('name', 200);
            $table->string('condition_icd_code', 20)->nullable();    // ICD code (e.g., '1C62.1')
            $table->string('condition_icd_uri')->nullable();         // ICD Foundation URI for precise entity tracking
            $table->string('specialty', 100)->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamps();
        });

        Schema::create('protocol_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('protocol_id')->constrained('treatment_protocols')->onDelete('cascade');
            $table->foreignId('product_id')->constrained();
            $table->string('dosage', 100);
            $table->string('frequency', 100);
            $table->string('duration', 100);
            $table->integer('quantity');
            $table->text('instructions')->nullable();
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });

        // Recent items per user (auto-tracked for quick access)
        Schema::create('user_recent_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->enum('item_type', ['patient', 'drug', 'lab_test', 'diagnosis']);
            $table->unsignedBigInteger('item_id');
            $table->timestamp('accessed_at')->useCurrent();
            
            $table->index(['user_id', 'item_type', 'accessed_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_recent_items');
        Schema::dropIfExists('protocol_items');
        Schema::dropIfExists('treatment_protocols');
        Schema::dropIfExists('lab_panel_items');
        Schema::dropIfExists('lab_panels');
        Schema::dropIfExists('clinical_templates');
        Schema::dropIfExists('drug_defaults');
        Schema::dropIfExists('user_favorites');
    }
};
```

**Inertia + React UX Patterns:**

```tsx
// resources/js/Components/DrugSelector.tsx
// Shows: Favorites → Recents → Search Results (in that order)

import { useState } from 'react';
import { useDrugSearch } from '@/Hooks/useDrugSearch';

interface Drug {
  id: number;
  name: string;
  default_dosage?: string;
  default_frequency?: string;
}

interface DrugSelectorProps {
  onSelect: (drug: Drug) => void;
}

export default function DrugSelector({ onSelect }: DrugSelectorProps) {
  const [query, setQuery] = useState('');
  const { favorites, recents, searchResults, isLoading } = useDrugSearch(query);

  return (
    <div className="space-y-4">
      {/* Quick access: Favorites (top 10) */}
      {!query && favorites.map((drug) => (
        <DrugChip 
          key={drug.id} 
          drug={drug} 
          onClick={() => onSelect(drug)} 
        />
      ))}

      {/* Search with auto-complete */}
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Type drug name..."
        className="w-full rounded-lg border border-input bg-background px-4 py-2"
      />

      {/* Results: Pre-filled with defaults */}
      {searchResults.map((drug) => (
        <DrugOption
          key={drug.id}
          drug={drug}
          defaultDosage={drug.default_dosage}
          defaultFrequency={drug.default_frequency}
          onClick={() => onSelect(drug)}
        />
      ))}
    </div>
  );
}

// Example: One-Click Protocol Application
// Doctor selects "Malaria Protocol" → 3 drugs auto-added with correct dosages

export async function applyProtocol(protocolId: number, encounterId: number) {
  const { data: protocol } = await axios.get(`/api/protocols/${protocolId}`);

  // Auto-create prescription with all protocol items
  const { data: prescription } = await axios.post('/api/prescriptions', {
    encounter_id: encounterId,
    items: protocol.items.map((item: any) => ({
      product_id: item.product_id,
      dosage: item.dosage,        // Pre-filled from protocol
      frequency: item.frequency,  // Pre-filled from protocol
      duration: item.duration,    // Pre-filled from protocol
      quantity: item.quantity,    // Pre-calculated
      instructions: item.instructions,
    })),
  });

  return prescription; // 1 click = 3+ drugs prescribed
}
```

### Keyboard Shortcuts (Power Users)

| Shortcut | Action |
|----------|--------|
| `Ctrl + P` | Open Prescription panel |
| `Ctrl + L` | Open Lab Order panel |
| `Ctrl + N` | New SOAP Note |
| `Ctrl + S` | Save current form |
| `Ctrl + Enter` | Submit and close |
| `Esc` | Cancel / Close modal |
| `Tab` | Next field (with smart skip) |
| `↑ / ↓` | Navigate dropdown options |
| `Enter` | Select highlighted option |

---

## Global Execution Principles (For Development Team)

- Treat each phase as an isolated concern
- Do not leak assumptions across phases
- Every task must:
  - Have a clear input
  - Produce a verifiable output
- All Eloquent queries must:
  - Use Global Scopes for `facility_id` (tenant isolation via `TenantContext`)
  - Apply appropriate policy checks
- **Transaction Rule**: Every Action/Service that writes to 2+ tables MUST be wrapped in `DB::transaction()`
- **UUID Rule**: All models exposed in URLs or APIs must use UUIDv7 as the route key (never expose integer IDs). Laravel 12’s `HasUuids` trait now generates UUIDv7 by default.
- **Audit Rule**: All models with clinical or financial data must use the `Auditable` trait for change tracking
- **Module Rule**: New features belong in their domain module (`app/Modules/{Domain}/`), not in flat `app/` directories
- **Search Rule**: Patient, drug, and ICD-11 code searches must use Laravel Scout (Meilisearch) or the WHO ICD-11 API, never raw `LIKE` queries
- **ICD-11 Rule**: All diagnosis coding must use ICD-11 (WHO 2024 release). Use the Embedded Coding Tool (ECT) for UI and the ICD-11 REST API for backend validation. On-premise: deploy ICD-API Docker container locally
- **Multi-Role Rule**: Users can hold multiple roles; always check via `$user->hasRole()` or `$user->hasAnyRole()`, never `$user->role ===`
- **Feature Flag Rule**: Use Laravel Pennant for feature toggles; never hard-code feature checks with booleans
- **Voice Rule**: All free-text clinical input fields (SOAP notes, nursing notes, prescriptions, discharge summaries) must support voice-to-text input as a first-class option
- **AI Rule**: AI diagnostic suggestions are **advisory only** — the doctor always has final authority. AI output must be logged, auditable, and never auto-applied without clinician confirmation
- **Federation Rule**: Network-level queries must use `NetworkScope` (never bypass tenant isolation). Network admins see aggregated data across member facilities but cannot edit individual facility records. Patient data sharing across facilities requires explicit consent
- **Theme Rule**: All color usage must go through shadcn/ui CSS variables (`--background`, `--foreground`, `--primary`, etc.) or Tailwind semantic classes (`bg-background`, `text-foreground`, `dark:*`). Never hard-code raw color values like `#fff` or `bg-white` — always use theme-aware tokens. For Chart.js datasets, use `hsl(var(--chart-1))` through `hsl(var(--chart-5))` or `hsl(var(--primary))`. The `ThemeProvider` wraps the Inertia app root and the `useTheme()` hook provides `theme` and `setTheme()` to any component
- Prefer Laravel's built-in features over custom logic
- Assume:
  - On-premise deployment (LAN-first, optional cloud sync)
  - Future mobile apps (via Sanctum API with versioned endpoints)
  - External integrations (payments, insurance, government systems)
  - Read replicas for reporting queries at scale

---

## Technology Stack

### Backend

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Runtime** | PHP 8.4+ (up to 8.5) | Performance, type safety, modern features (property hooks, asymmetric visibility) |
| **Framework** | Laravel 12 | Minimal breaking changes from L11, UUIDv7 default, Carbon 3, Pennant for feature flags, Fortify auth, Boost for AI-assisted dev, PHP 8.4+ property hooks |
| **Database** | MariaDB 10.4+ / MySQL 8+ | Reliability, JSON support, familiar SQL |
| **Cache** | Redis | Session management, rate limiting, queues |
| **ORM** | Eloquent | Laravel's elegant ActiveRecord implementation |
| **Process Manager** | Supervisor / Laravel Octane (FrankenPHP) | Production deployment, high-performance application server |
| **Queue** | Laravel Horizon | Redis-based queue monitoring |
| **API Auth** | Laravel Sanctum | SPA authentication, API tokens |
| **Feature Flags** | Laravel Pennant | First-party feature flag engine, replaces custom FeatureToggleService |
| **AI/LLM** | OpenAI GPT-4o API (cloud, requires internet) | Clinical decision support, voice transcription structuring |
| **ICD-11 API** | WHO ICD-11 REST API v2 (Docker on-premise) | Diagnosis coding, search, entity lookup, Foundation+MMS linearization |
| **Voice Transcription** | OpenAI Whisper API / Web Speech API | Real-time voice-to-text for clinical documentation |

### Frontend

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **SPA Bridge** | Inertia.js 2.x | Server-driven SPA without API complexity, prefetching, deferred props, infinite scrolling, polling |
| **Framework** | React 19.2 | Component-based, ecosystem, concurrent features, React Compiler v1.0 support |
| **Build Tool** | Vite 7.x | Fast HMR, modern bundling (via Laravel) |
| **Styling** | TailwindCSS 4.1 | Utility-first, `dark:` variant via `@custom-variant`, CSS variable theming with `oklch` colors, text shadows, masks |
| **Theming** | shadcn/ui CSS Variables + ThemeProvider | Light/dark/system mode toggle, `oklch`-based design tokens in `:root` and `.dark`, persisted to `localStorage` |
| **UI Components** | shadcn/ui | Accessible, beautifully styled, Laravel 12 starter kit default, full dark mode support out of the box |
| **Charts** | Chart.js / Recharts | Simple, performant visualizations |
| **Icons** | Tabler Icons (`@tabler/icons-react`) | Consistent, comprehensive, 5,000+ icons |
| **HTTP Client** | Inertia router | Built-in for page visits, Axios for API calls |
| **Voice Input** | Web Speech API + OpenAI Whisper API | Browser-native speech recognition (offline) + OpenAI Whisper API (online, high-accuracy) |
| **ICD-11 Coding** | @whoicd/icd11ect (npm) | WHO Embedded Coding Tool — inline ICD-11 search, code selection, postcoordination |

### Infrastructure

| Component | Technology |
|-----------|------------|
| **Deployment** | On-Premise (LAN-first); cloud used only for offsite backup (S3/Backblaze) |
| **Reverse Proxy** | Nginx |
| **SSL** | Let's Encrypt (cloud) / Self-signed + internal CA (on-premise) |
| **File Storage** | Laravel Filesystem (local primary, S3 optional backup) |
| **Email** | Laravel Mail (SMTP, Mailgun, SES) |
| **SMS** | Custom driver (Africa's Talking, Termii) |
| **Search** | Meilisearch 1.35+ (self-hosted on-premise, ~128MB RAM) |
| **Backup** | Spatie Laravel Backup (local primary + mandatory cloud offsite via S3/Backblaze B2) |
| **AI Runtime** | OpenAI GPT-4o API (WAN-dependent, queued when unavailable) |
| **ICD-11 API** | WHO ICD-API Docker container (on-premise, ~512MB RAM, no internet after setup) |
| **Voice Processing** | OpenAI Whisper API (WAN-dependent); Web Speech API as offline fallback |

---

## Project Structure (Domain-Driven Modular Monolith)

> **Design Decision:** Instead of a flat `app/Models/`, `app/Services/` structure that collapses under 8 phases of features,
> we use **domain-driven modules** where each business domain is self-contained. This maps directly to the phased rollout —
> modules can be developed, tested, and deployed independently.

```
ihms/
├── app/
│   ├── Modules/                    # Domain-driven modules (each self-contained)
│   │   ├── Auth/                   # Phase 1: Authentication & sessions
│   │   │   ├── Controllers/
│   │   │   ├── Requests/
│   │   │   ├── Models/
│   │   │   └── routes.php
│   │   ├── Facility/               # Phase 1: Multi-tenancy & facility management
│   │   │   ├── Controllers/
│   │   │   ├── Models/
│   │   │   ├── Policies/
│   │   │   ├── Services/           # FeatureToggleService, TenantContext
│   │   │   └── routes.php
│   │   ├── Patient/                # Phase 2: Patient management & queues
│   │   │   ├── Controllers/
│   │   │   ├── Models/             # Patient, QueueEntry
│   │   │   ├── Actions/            # GenerateHospitalNumber, CheckInPatient
│   │   │   ├── Requests/
│   │   │   ├── Policies/
│   │   │   ├── Events/
│   │   │   └── routes.php
│   │   ├── Billing/                # Phase 2: Invoicing, payments, receipts
│   │   │   ├── Controllers/
│   │   │   ├── Models/             # Invoice, InvoiceItem, Payment, FeeSchedule, BillingSetting
│   │   │   ├── Actions/            # CreateInvoiceAction, CreateServiceInvoiceAction, ProcessPaymentAction
│   │   │   ├── Services/           # ReceiptService, BillingSettingsResolver, PaymentGateService
│   │   │   ├── Views/              # Blade templates: receipts/thermal-receipt.blade.php, invoices/thermal-invoice.blade.php
│   │   │   ├── Policies/
│   │   │   └── routes.php
│   │   ├── Inventory/              # Phase 2: Products, stock, pharmacy outlets
│   │   │   ├── Controllers/
│   │   │   ├── Models/             # Product, Inventory, StockMovement
│   │   │   ├── Actions/
│   │   │   ├── Notifications/      # LowStockAlert
│   │   │   └── routes.php
│   │   ├── Clinical/               # Phase 3: EMR, encounters, vitals, SOAP, prescriptions
│   │   │   ├── Controllers/
│   │   │   ├── Models/             # Encounter, VitalSign, ClinicalNote, Prescription
│   │   │   ├── Actions/
│   │   │   ├── Policies/
│   │   │   ├── Events/
│   │   │   └── routes.php
│   │   ├── Laboratory/             # Phase 3: Lab orders, results, QC
│   │   │   ├── Controllers/
│   │   │   ├── Models/             # LabOrder, LabResult
│   │   │   ├── Notifications/      # LabResultReady
│   │   │   └── routes.php
│   │   ├── Radiology/              # Phase 3: Imaging orders, reports
│   │   │   ├── Controllers/
│   │   │   ├── Models/
│   │   │   └── routes.php
│   │   ├── Pharmacy/               # Phase 3: Dispensing, drug interactions
│   │   │   ├── Controllers/
│   │   │   ├── Models/
│   │   │   └── routes.php
│   │   ├── Inpatient/              # Phase 4: Bed management, admissions, nursing
│   │   │   ├── Controllers/
│   │   │   ├── Models/
│   │   │   └── routes.php
│   │   ├── Insurance/              # Phase 5: NHIS/HMO claims, settlements
│   │   │   ├── Controllers/
│   │   │   ├── Models/
│   │   │   └── routes.php
│   │   ├── HR/                     # Phase 6: Staff, payroll, attendance
│   │   │   ├── Controllers/
│   │   │   ├── Models/
│   │   │   └── routes.php
│   │   ├── Analytics/              # Phase 7: Dashboards, reports, exports
│   │   │   ├── Controllers/
│   │   │   ├── Services/
│   │   │   └── routes.php
│   │   ├── Federation/             # Phase 7+: Hospital Network / Federation
│   │   │   ├── Controllers/        # NetworkController, NetworkDashboardController
│   │   │   ├── Models/             # Network, NetworkFacility
│   │   │   ├── Services/           # NetworkReportService, NetworkAggregationService
│   │   │   ├── DTOs/               # NetworkStats, FacilityComparison
│   │   │   ├── Policies/           # NetworkPolicy
│   │   │   ├── Scopes/             # NetworkScope
│   │   │   └── routes.php
│   │   ├── AI/                     # Phase 3+: Clinical Decision Support
│   │   │   ├── Controllers/        # DiagnosticController, DrugInteractionController
│   │   │   ├── Services/           # DiagnosticEngine, LLMService, PromptBuilder
│   │   │   ├── DTOs/               # DiagnosticRequest, DiagnosticResult
│   │   │   ├── Models/             # AIDiagnosticLog
│   │   │   ├── Prompts/            # Blade prompt templates for LLM
│   │   │   └── routes.php
│   │   ├── ICD/                    # Phase 3+: ICD-11 Classification Engine
│   │   │   ├── Controllers/        # ICD11Controller (search, lookup, validate)
│   │   │   ├── Services/           # ICD11Service (API client), ICD11CacheService
│   │   │   ├── DTOs/               # ICD11Entity, ICD11SearchResult
│   │   │   ├── Models/             # ICD11Code (local cache table)
│   │   │   └── routes.php
│   │   └── Voice/                  # Phase 3+: Voice-to-Text Engine
│   │       ├── Controllers/        # TranscriptionController
│   │       ├── Services/           # WhisperService, SpeechProcessor
│   │       └── routes.php
│   │
│   ├── Shared/                     # Cross-cutting concerns (used by all modules)
│   │   ├── Enums/                  # Role, Gender, PaymentStatus, etc.
│   │   ├── Traits/                 # BelongsToFacility, HasUuid, Auditable
│   │   ├── Scopes/                 # FacilityScope
│   │   ├── Services/               # TenantContext, AuditService
│   │   ├── Observers/              # AuditObserver
│   │   ├── Middleware/              # EnsureFacilityAccess, SetTenantContext, RequireRole
│   │   └── Exceptions/             # Custom exceptions
│   │
│   ├── Console/                    # Artisan commands (data:archive, audit:cleanup)
│   └── Providers/                  # Service providers (ModuleServiceProvider)
│
├── bootstrap/
├── config/
│   ├── ihms.php                    # Application-specific config
│   ├── federation.php              # Network/federation settings
│   ├── roles.php                   # Role/permission definitions
│   ├── modules.php                 # Module registration & feature flags
│   └── tenant.php                  # Tenant isolation config
│
├── database/
│   ├── factories/                  # Model factories for testing
│   ├── migrations/                 # Timestamped migrations
│   └── seeders/                    # SuperAdminSeeder + sample data seeders
│
├── resources/
│   ├── js/
│   │   ├── Components/             # Reusable React components
│   │   │   └── theme-provider.tsx  # Light/dark/system theme context provider
│   │   ├── Hooks/                  # Custom React hooks
│   │   │   └── use-theme.ts        # useTheme() hook for theme access
│   │   ├── Layouts/                # Page layouts (AuthLayout, DashboardLayout)
│   │   ├── Pages/                  # Inertia page components (organized by module)
│   │   │   ├── Patient/
│   │   │   ├── Billing/
│   │   │   ├── Clinical/
│   │   │   ├── Dashboard/
│   │   │   └── ...
│   │   ├── Types/                  # TypeScript type definitions
│   │   └── Utils/                  # Helper functions
│   ├── css/
│   │   └── app.css                 # Tailwind entry + CSS variable theming (:root light + .dark overrides)
│   └── views/
│       └── app.blade.php           # Inertia root template (includes inline dark mode FOUC prevention script)
│
├── routes/
│   ├── web.php                     # Loads module routes, global routes
│   ├── api/
│   │   ├── v1.php                  # API v1 routes (mobile apps)
│   │   └── v2.php                  # API v2 routes (future)
│   └── channels.php                # Broadcast channels
│
├── storage/
├── tests/
│   ├── Feature/                    # Integration tests (organized by module)
│   │   ├── Patient/
│   │   ├── Billing/
│   │   ├── Clinical/
│   │   └── ...
│   ├── Unit/                       # Unit tests
│   └── Arch/                       # Architecture tests (tenant isolation enforcement)
│
├── .env.example
├── composer.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Module Registration

Each module registers its own routes, models, and service providers via a central `ModuleServiceProvider`:

```php
<?php
// app/Providers/ModuleServiceProvider.php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class ModuleServiceProvider extends ServiceProvider
{
    protected array $modules = [
        'Auth', 'Facility', 'Patient', 'Billing', 'Inventory',
        'Clinical', 'Laboratory', 'Radiology', 'Pharmacy',
        'Inpatient', 'Insurance', 'HR', 'Analytics',
        'AI', 'Voice', 'ICD', 'Federation',
    ];

    public function boot(): void
    {
        foreach ($this->modules as $module) {
            $routeFile = app_path("Modules/{$module}/routes.php");
            if (file_exists($routeFile)) {
                $this->loadRoutesFrom($routeFile);
            }

            $migrationPath = app_path("Modules/{$module}/Migrations");
            if (is_dir($migrationPath)) {
                $this->loadMigrationsFrom($migrationPath);
            }
        }
    }
}
```

---

## Role-Based Access Control (RBAC)

### Design Philosophy

**Multi-role with simplicity.** Instead of 60+ individual permissions, use well-defined roles with clear responsibilities. **Users can hold multiple roles** (e.g., a doctor who is also a department head, or a pharmacist who works across two facilities). Each role has implicit capabilities via Laravel Policies. Roles are assigned per facility via a pivot table, enabling cross-facility staff.

### Role Hierarchy

**Tier 1: Platform, Federation & Administration**

| Role | Level | Description | Scope |
|------|-------|-------------|-------|
| `super_admin` | 0 | Platform owner, cross-facility access, system config | Global |
| `network_admin` | 1 | Hospital network/federation owner — aggregate dashboards, cross-facility reports, network-wide policies | Network |
| `network_analyst` | 2 | Read-only analytics across all facilities in a network — dashboards, exports, benchmarks | Network |
| `facility_admin` | 1 | Full facility management, user management, settings | Facility |
| `medical_director` | 2 | Clinical governance, quality oversight, all patient access | Facility |
| `finance_director` | 2 | Financial oversight, budget approval, revenue reports | Facility |
| `hr_manager` | 3 | Staff management, payroll, attendance, leave | Facility |

**Tier 2: Department Leadership**

| Role | Level | Description | Scope |
|------|-------|-------------|-------|
| `department_head` | 3 | Department management, staff supervision, scheduling | Department |
| `head_nurse` | 3 | Nursing leadership, shift management, care standards | Nursing |
| `chief_pharmacist` | 3 | Pharmacy operations, formulary management, DTC | Pharmacy |
| `lab_manager` | 3 | Laboratory operations, QC, equipment management | Laboratory |
| `radiology_manager` | 3 | Imaging operations, equipment, reporting standards | Radiology |

**Tier 3: Clinical Staff**

| Role | Level | Description | Scope |
|------|-------|-------------|-------|
| `consultant` | 4 | Senior doctor, admitting rights, surgery privileges | Specialty |
| `doctor` | 4 | Patient care, prescriptions, clinical notes, orders | Assigned patients |
| `resident` | 5 | Supervised patient care, learning, procedure logs | Supervised |
| `nurse` | 5 | Vital signs, medication admin, care plans, handover | Ward/patients |
| `midwife` | 5 | Maternal care, deliveries, antenatal/postnatal | Maternity |
| `physiotherapist` | 5 | Rehabilitation, therapy sessions, progress notes | Patients |
| `dietitian` | 5 | Nutrition assessment, meal planning, counseling | Patients |
| `social_worker` | 5 | Patient support, discharge planning, counseling | Patients |

**Tier 4: Technical & Support Clinical**

| Role | Level | Description | Scope |
|------|-------|-------------|-------|
| `pharmacist` | 6 | Dispensing, drug info, inventory, interactions | Pharmacy |
| `pharmacy_tech` | 7 | Dispensing support, stock management | Pharmacy |
| `lab_scientist` | 6 | Lab testing, result validation, QC | Laboratory |
| `lab_technician` | 7 | Sample collection, processing, equipment | Laboratory |
| `radiographer` | 6 | Imaging procedures, image quality | Radiology |
| `anesthetist` | 5 | Anesthesia, pain management, theatre | Theatre |
| `theatre_nurse` | 5 | Surgical assistance, instrument management | Theatre |
| `blood_bank_officer` | 6 | Blood inventory, cross-matching, transfusion | Blood bank |
| `mortuary_attendant` | 7 | Body management, documentation, release | Mortuary |

**Tier 5: Operations & Support**

| Role | Level | Description | Scope |
|------|-------|-------------|-------|
| `cashier` | 8 | Billing, payments, receipt printing, daily reconciliation | Billing |
| `billing_officer` | 7 | Invoice review, invoice/receipt printing, insurance claims, patient accounts | Billing |
| `records_officer` | 8 | Medical records, file management, archival | Records |
| `receptionist` | 9 | Check-in, appointments, enquiries, directions | Front desk |
| `store_keeper` | 8 | Inventory receipt, stock management, requisitions | Store |
| `maintenance_officer` | 8 | Equipment maintenance, facility repairs, logs | Maintenance |
| `security_officer` | 9 | Access control, incident reporting, visitor logs | Security |
| `ambulance_driver` | 9 | Patient transport, vehicle logs, emergency response | Transport |

### Role Capabilities Matrix (Grouped by Function)

**Administrative Functions**

| Capability | Super Admin | Network Admin | Network Analyst | Facility Admin | Med Director | Finance Dir | HR Manager | Dept Head |
|------------|:-----------:|:-------------:|:---------------:|:--------------:|:------------:|:-----------:|:----------:|:---------:|
| Platform settings | ✓ | | | | | | | |
| Manage facilities | ✓ | | | | | | | |
| Manage network | ✓ | ✓ | | | | | | |
| Network dashboards | ✓ | ✓ | ✓ | | | | | |
| Cross-facility reports | ✓ | ✓ | ✓ | | | | | |
| Network-wide policies | ✓ | ✓ | | | | | | |
| Manage users | ✓ | | | ✓ | | | ✓ | ✓ |
| View all patients | ✓ | | | ✓ | ✓ | | | |
| System audit logs | ✓ | ✓ | | ✓ | | ✓ | | |
| Financial reports | ✓ | ✓ | ✓ | ✓ | | ✓ | | |
| HR/Payroll access | ✓ | | | ✓ | | | ✓ | |
| Department config | ✓ | | | ✓ | ✓ | | | ✓ |

**Clinical Functions**

| Capability | Med Director | Consultant | Doctor | Resident | Nurse | Midwife | Therapist |
|------------|:------------:|:----------:|:------:|:--------:|:-----:|:-------:|:---------:|
| View patient records | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Create encounters | ✓ | ✓ | ✓ | ✓ | | | |
| Write clinical notes | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Prescribe medications | ✓ | ✓ | ✓ | ○ | | | |
| Order labs/radiology | ✓ | ✓ | ✓ | ○ | | | |
| Admit patients | ✓ | ✓ | ✓ | | | | |
| Discharge patients | ✓ | ✓ | ✓ | | | | |
| Surgery privileges | ✓ | ✓ | ○ | | | | |
| Death certification | ✓ | ✓ | ✓ | | | | |
| Record vitals | | | | | ✓ | ✓ | |
| Medication admin | | | | | ✓ | ✓ | |
| Nursing care plans | | | | | ✓ | ✓ | |
| Delivery records | | | | | | ✓ | |
| Therapy sessions | | | | | | | ✓ |

*○ = Requires supervision/approval*

### RBAC Implementation (Laravel Enums, Policies & Middleware)

```php
<?php
// app/Enums/Role.php

namespace App\Enums;

enum Role: string
{
    // Tier 1: Platform, Federation & Administration
    case SUPER_ADMIN = 'super_admin';
    case NETWORK_ADMIN = 'network_admin';
    case NETWORK_ANALYST = 'network_analyst';
    case FACILITY_ADMIN = 'facility_admin';
    case MEDICAL_DIRECTOR = 'medical_director';
    case FINANCE_DIRECTOR = 'finance_director';
    case HR_MANAGER = 'hr_manager';
    
    // Tier 2: Department Leadership
    case DEPARTMENT_HEAD = 'department_head';
    case HEAD_NURSE = 'head_nurse';
    case CHIEF_PHARMACIST = 'chief_pharmacist';
    case LAB_MANAGER = 'lab_manager';
    case RADIOLOGY_MANAGER = 'radiology_manager';
    
    // Tier 3: Clinical Staff
    case CONSULTANT = 'consultant';
    case DOCTOR = 'doctor';
    case ANESTHETIST = 'anesthetist';
    case RESIDENT = 'resident';
    case NURSE = 'nurse';
    case THEATRE_NURSE = 'theatre_nurse';
    case MIDWIFE = 'midwife';
    case PHYSIOTHERAPIST = 'physiotherapist';
    case DIETITIAN = 'dietitian';
    case SOCIAL_WORKER = 'social_worker';
    
    // Tier 4: Technical & Support Clinical
    case PHARMACIST = 'pharmacist';
    case LAB_SCIENTIST = 'lab_scientist';
    case RADIOGRAPHER = 'radiographer';
    case BLOOD_BANK_OFFICER = 'blood_bank_officer';
    case PHARMACY_TECH = 'pharmacy_tech';
    case LAB_TECHNICIAN = 'lab_technician';
    case MORTUARY_ATTENDANT = 'mortuary_attendant';
    
    // Tier 5: Operations & Support
    case BILLING_OFFICER = 'billing_officer';
    case CASHIER = 'cashier';
    case RECORDS_OFFICER = 'records_officer';
    case STORE_KEEPER = 'store_keeper';
    case MAINTENANCE_OFFICER = 'maintenance_officer';
    case RECEPTIONIST = 'receptionist';
    case SECURITY_OFFICER = 'security_officer';
    case AMBULANCE_DRIVER = 'ambulance_driver';

    public function level(): int
    {
        return match($this) {
            self::SUPER_ADMIN => 0,
            self::NETWORK_ADMIN => 1,
            self::FACILITY_ADMIN => 1,
            self::MEDICAL_DIRECTOR, self::FINANCE_DIRECTOR, self::NETWORK_ANALYST => 2,
            self::HR_MANAGER, self::DEPARTMENT_HEAD, self::HEAD_NURSE,
            self::CHIEF_PHARMACIST, self::LAB_MANAGER, self::RADIOLOGY_MANAGER => 3,
            self::CONSULTANT, self::DOCTOR => 4,
            self::ANESTHETIST, self::RESIDENT, self::NURSE, self::THEATRE_NURSE,
            self::MIDWIFE, self::PHYSIOTHERAPIST, self::DIETITIAN, self::SOCIAL_WORKER => 5,
            self::PHARMACIST, self::LAB_SCIENTIST, self::RADIOGRAPHER, self::BLOOD_BANK_OFFICER => 6,
            self::PHARMACY_TECH, self::LAB_TECHNICIAN, self::MORTUARY_ATTENDANT, self::BILLING_OFFICER => 7,
            self::CASHIER, self::RECORDS_OFFICER, self::STORE_KEEPER, self::MAINTENANCE_OFFICER => 8,
            self::RECEPTIONIST, self::SECURITY_OFFICER, self::AMBULANCE_DRIVER => 9,
        };
    }

    public static function clinical(): array
    {
        return [
            self::MEDICAL_DIRECTOR, self::CONSULTANT, self::DOCTOR, self::RESIDENT,
            self::NURSE, self::MIDWIFE, self::ANESTHETIST, self::THEATRE_NURSE,
            self::PHYSIOTHERAPIST, self::DIETITIAN, self::SOCIAL_WORKER,
        ];
    }

    public static function prescribers(): array
    {
        return [self::MEDICAL_DIRECTOR, self::CONSULTANT, self::DOCTOR];
    }

    public static function pharmacy(): array
    {
        return [self::CHIEF_PHARMACIST, self::PHARMACIST, self::PHARMACY_TECH];
    }

    public static function laboratory(): array
    {
        return [self::LAB_MANAGER, self::LAB_SCIENTIST, self::LAB_TECHNICIAN];
    }

    public static function billing(): array
    {
        return [self::FINANCE_DIRECTOR, self::BILLING_OFFICER, self::CASHIER];
    }

    public static function admin(): array
    {
        return [
            self::SUPER_ADMIN, self::NETWORK_ADMIN, self::FACILITY_ADMIN,
            self::MEDICAL_DIRECTOR, self::FINANCE_DIRECTOR, self::HR_MANAGER,
        ];
    }

    public static function network(): array
    {
        return [self::SUPER_ADMIN, self::NETWORK_ADMIN, self::NETWORK_ANALYST];
    }

    public function isAtLeast(Role $role): bool
    {
        return $this->level() <= $role->level();
    }
}
```

**Multi-Role User Model Integration:**

```php
<?php
// app/Shared/Traits/HasRoles.php
// Applied to User model for multi-role support

namespace App\Shared\Traits;

use App\Shared\Enums\Role;

trait HasRoles
{
    /**
     * Get all roles for the user at their current facility.
     */
    public function roles(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_user', 'user_id')
            ->withPivot(['facility_id', 'department_id', 'is_primary']);
    }

    /**
     * Get roles for a specific facility.
     */
    public function rolesAt(int $facilityId): array
    {
        return \DB::table('role_user')
            ->where('user_id', $this->id)
            ->where('facility_id', $facilityId)
            ->pluck('role')
            ->map(fn ($r) => Role::from($r))
            ->toArray();
    }

    /**
     * Check if the user has a specific role (at current tenant facility).
     */
    public function hasRole(Role $role): bool
    {
        $facilityId = app('tenant')->id();
        return \DB::table('role_user')
            ->where('user_id', $this->id)
            ->where('facility_id', $facilityId)
            ->where('role', $role->value)
            ->exists();
    }

    /**
     * Check if user has any of the given roles.
     */
    public function hasAnyRole(array $roles): bool
    {
        $facilityId = app('tenant')->id();
        $roleValues = array_map(fn (Role $r) => $r->value, $roles);
        return \DB::table('role_user')
            ->where('user_id', $this->id)
            ->where('facility_id', $facilityId)
            ->whereIn('role', $roleValues)
            ->exists();
    }

    /**
     * Get the user's primary role at current facility.
     */
    public function getPrimaryRoleAttribute(): ?Role
    {
        $facilityId = app('tenant')->id();
        $role = \DB::table('role_user')
            ->where('user_id', $this->id)
            ->where('facility_id', $facilityId)
            ->where('is_primary', true)
            ->value('role');

        return $role ? Role::from($role) : null;
    }

    /**
     * Get the highest privilege level across all roles.
     */
    public function getHighestRoleLevelAttribute(): int
    {
        $roles = $this->rolesAt(app('tenant')->id());
        if (empty($roles)) return 99;
        return min(array_map(fn (Role $r) => $r->level(), $roles));
    }

    /**
     * Check if user's highest role is at least as privileged as the given role.
     */
    public function isAtLeast(Role $role): bool
    {
        return $this->highest_role_level <= $role->level();
    }
}
```
```

```php
<?php
// app/Http/Middleware/EnsureFacilityAccess.php

namespace App\Http\Middleware;

use App\Enums\Role;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureFacilityAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $facilityId = $request->route('facility');

        // Super admin can access all facilities
        if ($user->hasRole(Role::SUPER_ADMIN)) {
            return $next($request);
        }

        // Network admin/analyst can access any facility within their network
        if ($user->hasAnyRole(Role::network())) {
            $networkId = $user->activeNetworkId();
            if ($networkId) {
                $inNetwork = \DB::table('facilities')
                    ->where('id', (int) $facilityId)
                    ->where('network_id', $networkId)
                    ->exists();
                if ($inNetwork) {
                    app('tenant')->set((int) $facilityId);
                    return $next($request);
                }
            }
        }

        // Check user has at least one role at this facility
        $hasAccess = \DB::table('role_user')
            ->where('user_id', $user->id)
            ->where('facility_id', (int) $facilityId)
            ->exists();

        if (! $hasAccess) {
            abort(403, 'Access denied to this facility');
        }

        // Set tenant context for the request
        app('tenant')->set((int) $facilityId);

        return $next($request);
    }
}
```

```php
<?php
// app/Http/Middleware/RequireMinRole.php

namespace App\Http\Middleware;

use App\Enums\Role;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireMinRole
{
    public function handle(Request $request, Closure $next, string $minRole): Response
    {
        $user = $request->user();
        $requiredRole = Role::from($minRole);

        if (! $user->isAtLeast($requiredRole)) {
            abort(403, 'Insufficient privileges');
        }

        return $next($request);
    }
}
```

```php
<?php
// app/Policies/PatientPolicy.php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Patient;
use App\Models\User;

class PatientPolicy
{
    public function viewAny(User $user): bool
    {
        // All staff can list patients in their facility
        return true; // Facility scope handles isolation
    }

    public function view(User $user, Patient $patient): bool
    {
        // Clinical staff can view patient records
        return $user->hasAnyRole(Role::clinical()) 
            || $user->hasAnyRole(Role::admin());
    }

    public function create(User $user): bool
    {
        // Receptionists and above can register patients
        return $user->isAtLeast(Role::RECEPTIONIST);
    }

    public function update(User $user, Patient $patient): bool
    {
        return $user->isAtLeast(Role::RECEPTIONIST);
    }

    public function delete(User $user, Patient $patient): bool
    {
        return $user->hasAnyRole(Role::admin());
    }
}
```

```php
<?php
// app/Shared/Services/TenantContext.php
// Request-scoped tenant context — works in HTTP, queues, and artisan commands

namespace App\Shared\Services;

class TenantContext
{
    private ?int $facilityId = null;

    public function set(int $facilityId): void
    {
        $this->facilityId = $facilityId;
    }

    public function id(): ?int
    {
        return $this->facilityId;
    }

    public function isSet(): bool
    {
        return $this->facilityId !== null;
    }
}
```

```php
<?php
// app/Shared/Scopes/FacilityScope.php
// Global scope for automatic tenant isolation — uses TenantContext (not auth())

namespace App\Shared\Scopes;

use App\Shared\Enums\Role;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class FacilityScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        $tenant = app('tenant');

        // If no tenant context is set (e.g., super admin, artisan commands), skip scope
        if (! $tenant->isSet()) {
            $user = auth()->user();
            if ($user && $user->hasRole(Role::SUPER_ADMIN)) {
                return;
            }
            // Network-level access: filter by all facilities in the user's network
            if ($user && $user->hasAnyRole(Role::network())) {
                $networkId = $user->activeNetworkId();
                if ($networkId) {
                    $facilityIds = \DB::table('facilities')
                        ->where('network_id', $networkId)
                        ->pluck('id');
                    $builder->whereIn($model->getTable() . '.facility_id', $facilityIds);
                    return;
                }
            }
        }

        // Apply tenant isolation from TenantContext (works in queues too)
        if ($tenant->isSet()) {
            $builder->where($model->getTable() . '.facility_id', $tenant->id());
        }
    }
}
```

```php
<?php
// app/Shared/Traits/BelongsToFacility.php
// Apply to all tenant-scoped models

namespace App\Shared\Traits;

use App\Shared\Scopes\FacilityScope;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

trait BelongsToFacility
{
    protected static function bootBelongsToFacility(): void
    {
        static::addGlobalScope(new FacilityScope());

        // Auto-set facility_id on create from TenantContext
        static::creating(function ($model) {
            if (empty($model->facility_id) && app('tenant')->isSet()) {
                $model->facility_id = app('tenant')->id();
            }
        });
    }

    public function facility(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Facility\Models\Facility::class);
    }
}
```

```php
<?php
// app/Shared/Traits/HasUuid.php
// Apply to all models exposed in URLs or APIs
// Laravel 12: HasUuids trait now generates UUIDv7 (ordered) by default

namespace App\Shared\Traits;

use Illuminate\Support\Str;

trait HasUuid
{
    protected static function bootHasUuid(): void
    {
        static::creating(function ($model) {
            if (empty($model->uuid)) {
                // UUIDv7: time-ordered, sortable, better index performance than v4
                $model->uuid = (string) Str::orderedUuid();
            }
        });
    }

    /**
     * Use UUID as the route key instead of integer ID.
     * This prevents exposing sequential IDs in URLs.
     */
    public function getRouteKeyName(): string
    {
        return 'uuid';
    }
}
```

```php
<?php
// app/Shared/Traits/Auditable.php
// Apply to models that need change tracking (clinical, financial)

namespace App\Shared\Traits;

trait Auditable
{
    protected static function bootAuditable(): void
    {
        static::created(function ($model) {
            app(\App\Shared\Services\AuditService::class)->log($model, 'created');
        });

        static::updated(function ($model) {
            app(\App\Shared\Services\AuditService::class)->log($model, 'updated', $model->getOriginal());
        });

        static::deleted(function ($model) {
            app(\App\Shared\Services\AuditService::class)->log($model, 'deleted');
        });
    }
}
```

### Tenant Isolation Enforcement (Architecture Tests)

> **Critical Safety Net:** Automated tests that ensure every tenant-scoped model uses `BelongsToFacility`
> and that no model bypasses tenant isolation. Run on every CI build.

```php
<?php
// tests/Arch/TenantIsolationTest.php

namespace Tests\Arch;

use Tests\TestCase;
use Illuminate\Support\Facades\File;
use ReflectionClass;

class TenantIsolationTest extends TestCase
{
    /**
     * Every model with a facility_id column MUST use BelongsToFacility trait.
     */
    public function test_all_facility_models_use_belongs_to_facility(): void
    {
        $modelFiles = File::allFiles(app_path('Modules'));
        $exceptions = ['Facility']; // Facility model itself is exempt

        foreach ($modelFiles as $file) {
            if (! str_contains($file->getPathname(), '/Models/')) continue;
            if ($file->getExtension() !== 'php') continue;

            $className = $this->resolveClassName($file);
            if (! $className || ! class_exists($className)) continue;

            $reflection = new ReflectionClass($className);
            if ($reflection->isAbstract()) continue;

            $instance = $reflection->newInstanceWithoutConstructor();
            $table = $instance->getTable();

            if (\Schema::hasColumn($table, 'facility_id')) {
                $shortName = $reflection->getShortName();
                if (in_array($shortName, $exceptions)) continue;

                $this->assertTrue(
                    in_array('App\Shared\Traits\BelongsToFacility', class_uses_recursive($className)),
                    "Model {$className} has facility_id but does NOT use BelongsToFacility trait."
                );
            }
        }
    }
}
```
```

---

## Route Architecture

### URL Patterns

**Inertia (Web) Routes** — facility-scoped:
```
/facilities/{facility}/{resource}/{action?}
```

**API Routes** — versioned, facility-scoped:
```
/api/v1/facilities/{facility}/{resource}
/api/v2/facilities/{facility}/{resource}
```

### Example Routes (Inertia + API)

```php
<?php
// routes/web.php

use App\Modules\Patient\Controllers\PatientController;
use App\Modules\Billing\Controllers\InvoiceController;
use App\Modules\Clinical\Controllers\EncounterController;
use App\Modules\Analytics\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('/facilities/{subdomain}', [FacilityController::class, 'lookup']);

// Auth routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
});

// Authenticated routes
Route::middleware(['auth', 'verified'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Facility-scoped routes (TenantContext is set by facility.access middleware)
    Route::prefix('facilities/{facility}')
        ->middleware(['facility.access'])
        ->group(function () {
            
            // Patients - all staff
            Route::middleware('role:receptionist')->group(function () {
                Route::get('/patients', [PatientController::class, 'index'])->name('patients.index');
                Route::get('/patients/create', [PatientController::class, 'create'])->name('patients.create');
                Route::post('/patients', [PatientController::class, 'store'])->name('patients.store');
                Route::get('/patients/{patient}', [PatientController::class, 'show'])->name('patients.show');
                Route::put('/patients/{patient}', [PatientController::class, 'update'])->name('patients.update');
            });

            // Encounters - clinical staff
            Route::middleware('role:nurse')->group(function () {
                Route::get('/encounters/{encounter}', [EncounterController::class, 'show'])->name('encounters.show');
            });

            // Invoices - billing staff
            Route::middleware('role:cashier')->group(function () {
                Route::resource('invoices', InvoiceController::class);
            });

            // Reports - admin (uses read replica for heavy queries)
            Route::middleware('role:facility_admin')->group(function () {
                Route::get('/reports/revenue', [ReportController::class, 'revenue'])->name('reports.revenue');
            });
        });

    // Super admin routes
    Route::middleware('role:super_admin')->prefix('admin')->group(function () {
        Route::get('/facilities', [FacilityController::class, 'index'])->name('admin.facilities');
        Route::post('/facilities', [FacilityController::class, 'store'])->name('admin.facilities.store');
    });
});
```

```php
<?php
// routes/api/v1.php
// Versioned API for mobile apps (Sanctum auth)

use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {

    // Facility-scoped API routes
    Route::prefix('facilities/{facility}')
        ->middleware(['facility.access'])
        ->group(function () {

            // Patient endpoints
            Route::apiResource('patients', \App\Modules\Patient\Controllers\Api\V1\PatientController::class);

            // Clinical endpoints
            Route::apiResource('encounters', \App\Modules\Clinical\Controllers\Api\V1\EncounterController::class);

            // Billing endpoints
            Route::apiResource('invoices', \App\Modules\Billing\Controllers\Api\V1\InvoiceController::class);
        });
});
```

### Rate Limiting

```php
<?php
// bootstrap/app.php — Rate limiting configuration

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Http\Request;

// In boot() or withRouting(then:)
RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});

// Sensitive operations: prescriptions, payments, user management
RateLimiter::for('sensitive', function (Request $request) {
    return Limit::perMinute(10)->by($request->user()->id);
});

// Search: prevent abuse of Meilisearch
RateLimiter::for('search', function (Request $request) {
    return Limit::perMinute(30)->by($request->user()->id);
});
```

### Middleware Registration

```php
<?php
// bootstrap/app.php (Laravel 12)

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            // Versioned API routes
            Route::prefix('api')
                ->middleware('api')
                ->group(base_path('routes/api/v1.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);

        // Register TenantContext as singleton (request-scoped)
        $middleware->web(prepend: [
            \App\Shared\Middleware\SetTenantContext::class,
        ]);

        $middleware->alias([
            'facility.access' => \App\Shared\Middleware\EnsureFacilityAccess::class,
            'role' => \App\Shared\Middleware\RequireMinRole::class,
            'group' => \App\Shared\Middleware\RequireRoleGroup::class,
            'throttle' => \Illuminate\Routing\Middleware\ThrottleRequests::class,
        ]);
    })
    ->withExceptions(function ($exceptions) {
        //
    })
    ->create();
```

```php
<?php
// app/Shared/Middleware/SetTenantContext.php
// Sets tenant context from authenticated user's primary facility

namespace App\Shared\Middleware;

use Closure;
use Illuminate\Http\Request;

class SetTenantContext
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->user() && $request->user()->facility_id) {
            app('tenant')->set($request->user()->facility_id);
        }

        return $next($request);
    }
}
```

---

## Database Architecture

### Design Principles

1. **Facility Isolation**: Every model uses `BelongsToFacility` trait with `TenantContext`-backed global scope (except `Facility`, `User`)
2. **UUID Public Keys**: All models exposed in URLs use `HasUuid` trait; integer IDs are internal only
3. **Multi-Role Users**: Roles assigned via `role_user` pivot table (per facility); users can hold multiple roles
4. **Soft Deletes**: Use Eloquent's `SoftDeletes` trait for recoverable records
5. **Audit Trail**: Polymorphic `audit_logs` table via `Auditable` trait — captures old/new values, user, IP
6. **Database Transactions**: Every Action/Service writing to 2+ tables MUST use `DB::transaction()`
7. **Eloquent ORM**: Use Laravel's ORM with intelligent eager loading
8. **Read Replicas** *(optional/later)*: A single database is acceptable for initial deployment. Read replicas can be added later when query load demands it. The codebase uses `DB::connection('mysql::read')` for report/aggregation queries — when no read replica is configured, this automatically falls back to the primary database
9. **Full-Text Search**: Patient, drug, and ICD-11 searches use Laravel Scout + Meilisearch + WHO ICD-11 API
10. **Data Archival**: Completed records older than configurable retention period move to archive tables

### Read Replica Configuration

```php
<?php
// config/database.php (production excerpt)

'mysql' => [
    'read' => [
        'host' => [
            env('DB_READ_HOST_1', '127.0.0.1'),
            env('DB_READ_HOST_2', '127.0.0.1'),
        ],
    ],
    'write' => [
        'host' => [
            env('DB_HOST', '127.0.0.1'),
        ],
    ],
    'sticky' => true, // After write, subsequent reads in same request use write connection
    'driver' => 'mysql',
    'database' => env('DB_DATABASE', 'ihms'),
    'username' => env('DB_USERNAME', 'ihms_user'),
    'password' => env('DB_PASSWORD', ''),
    'charset' => 'utf8mb4',
    'collation' => 'utf8mb4_unicode_ci',
    'prefix' => '',
    'strict' => true,
    'engine' => null,
],
```

### Audit Log Migration

```php
<?php
// database/migrations/2026_02_07_create_audit_logs_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained();
            $table->foreignId('user_id')->nullable()->constrained();
            $table->string('auditable_type');    // Model class (e.g., 'Patient', 'Invoice')
            $table->unsignedBigInteger('auditable_id');
            $table->string('action', 20);        // created, updated, deleted, viewed, exported
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['auditable_type', 'auditable_id']);
            $table->index(['facility_id', 'created_at']);
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
```

### Audit Service

```php
<?php
// app/Shared/Services/AuditService.php

namespace App\Shared\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Request;

class AuditService
{
    public function log(Model $model, string $action, ?array $oldValues = null): void
    {
        $tenant = app('tenant');
        $facilityId = $tenant->isSet() ? $tenant->id() : ($model->facility_id ?? null);

        if (! $facilityId) return;

        DB::table('audit_logs')->insert([
            'facility_id' => $facilityId,
            'user_id' => auth()->id(),
            'auditable_type' => $model->getMorphClass(),
            'auditable_id' => $model->getKey(),
            'action' => $action,
            'old_values' => $oldValues ? json_encode($oldValues) : null,
            'new_values' => $action !== 'deleted' ? json_encode($model->getAttributes()) : null,
            'ip_address' => Request::ip(),
            'user_agent' => Request::userAgent(),
            'created_at' => now(),
        ]);
    }
}
```

### Model Pattern

```php
<?php
// app/Modules/Patient/Models/Patient.php

namespace App\Modules\Patient\Models;

use App\Shared\Enums\Gender;
use App\Shared\Traits\BelongsToFacility;
use App\Shared\Traits\HasUuid;
use App\Shared\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Laravel\Scout\Searchable;

class Patient extends Model
{
    use HasFactory, SoftDeletes, BelongsToFacility, HasUuid, Auditable, Searchable;

    protected $fillable = [
        'facility_id',
        'hospital_number',
        'name',
        'gender',
        'date_of_birth',
        'phone',
        'email',
        'address',
        'city',
        'state',
        'blood_group',
        'genotype',
        'emergency_contact_name',
        'emergency_contact_phone',
        'balance',
        'insurance_partner_id',
        'insurance_number',
        'created_by',
    ];

    protected $casts = [
        'gender' => Gender::class,
        'date_of_birth' => 'date',
        'balance' => 'decimal:2',
    ];

    // Laravel Scout: Meilisearch index for instant fuzzy search
    public function toSearchableArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'hospital_number' => $this->hospital_number,
            'phone' => $this->phone,
            'facility_id' => $this->facility_id,
        ];
    }

    // Scope search to current tenant
    public function makeSearchableUsing(\Illuminate\Database\Eloquent\Collection $models): \Illuminate\Database\Eloquent\Collection
    {
        return $models->load('facility');
    }

    // Relationships
    public function insurancePartner(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Insurance\Models\InsurancePartner::class);
    }

    public function encounters(): HasMany
    {
        return $this->hasMany(\App\Modules\Clinical\Models\Encounter::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(\App\Modules\Billing\Models\Invoice::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Auth\Models\User::class, 'created_by');
    }

    // Accessors
    public function getAgeAttribute(): ?int
    {
        return $this->date_of_birth?->age;
    }

    // Scopes (fallback for when Scout is unavailable)
    public function scopeSearch($query, ?string $search)
    {
        if (! $search) return $query;

        return $query->whereFullText(['name', 'hospital_number', 'phone'], $search);
    }
}
```

### Controller Pattern (with Transaction Guards)

```php
<?php
// app/Modules/Patient/Controllers/PatientController.php

namespace App\Modules\Patient\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Patient\Actions\GenerateHospitalNumber;
use App\Modules\Patient\Requests\StorePatientRequest;
use App\Modules\Patient\Requests\UpdatePatientRequest;
use App\Modules\Patient\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function __construct()
    {
        $this->authorizeResource(Patient::class, 'patient');
    }

    public function index(Request $request): Response
    {
        // Use Scout search for fuzzy matching; fall back to DB FULLTEXT if Scout unavailable
        if ($request->filled('search') && config('scout.driver') !== 'null') {
            $patientIds = Patient::search($request->input('search'))
                ->where('facility_id', app('tenant')->id())
                ->keys();

            $patients = Patient::whereIn('id', $patientIds)
                ->with(['insurancePartner:id,name'])
                ->paginate(20)
                ->withQueryString();
        } else {
            $patients = Patient::query()
                ->search($request->input('search'))
                ->with(['insurancePartner:id,name'])
                ->orderByDesc('created_at')
                ->paginate(20)
                ->withQueryString();
        }

        return Inertia::render('Patient/Index', [
            'patients' => $patients,
            'filters' => $request->only(['search']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Patient/Create', [
            'insurancePartners' => \App\Modules\Insurance\Models\InsurancePartner::active()->get(['id', 'name']),
        ]);
    }

    /**
     * Transaction guard: writes to patients table + generates hospital number.
     * Future: may also create initial invoice or queue entry.
     */
    public function store(StorePatientRequest $request, GenerateHospitalNumber $generator): \Illuminate\Http\RedirectResponse
    {
        $patient = DB::transaction(function () use ($request, $generator) {
            $validated = $request->validated();
            $validated['hospital_number'] = $generator->execute(app('tenant')->id());
            $validated['created_by'] = $request->user()->id;

            return Patient::create($validated);
        });

        return redirect()
            ->route('patients.show', ['facility' => app('tenant')->id(), 'patient' => $patient])
            ->with('success', 'Patient registered successfully.');
    }

    public function show(Patient $patient): Response
    {
        return Inertia::render('Patient/Show', [
            'patient' => $patient->load([
                'insurancePartner:id,name',
                'encounters' => fn($q) => $q->latest()->limit(10),
                'invoices' => fn($q) => $q->latest()->limit(10),
            ]),
        ]);
    }

    public function edit(Patient $patient): Response
    {
        return Inertia::render('Patient/Edit', [
            'patient' => $patient,
            'insurancePartners' => \App\Modules\Insurance\Models\InsurancePartner::active()->get(['id', 'name']),
        ]);
    }

    public function update(UpdatePatientRequest $request, Patient $patient): \Illuminate\Http\RedirectResponse
    {
        $patient->update($request->validated());

        return back()->with('success', 'Patient updated successfully.');
    }

    public function destroy(Patient $patient): \Illuminate\Http\RedirectResponse
    {
        $patient->delete();

        return redirect()
            ->route('patients.index', ['facility' => app('tenant')->id()])
            ->with('success', 'Patient archived.');
    }
}
```

### Transaction Guard Pattern (Multi-Table Writes)

> **Convention:** Every Action class that writes to 2+ tables MUST use `DB::transaction()`. This is the standard
> pattern for billing, dispensing, admissions, and any workflow that modifies related records.

```php
<?php
// app/Modules/Billing/Actions/CreateInvoiceAction.php
// Example: General invoice creation touches invoices, invoice_items, stock, and patient balance
// For auto-generated service invoices (lab/radiology/prescription orders), see CreateServiceInvoiceAction.

namespace App\Modules\Billing\Actions;

use App\Modules\Billing\Models\Invoice;
use App\Modules\Billing\Services\BillingSettingsResolver;
use App\Modules\Inventory\Models\Inventory;
use Illuminate\Support\Facades\DB;

class CreateInvoiceAction
{
    public function __construct(
        private BillingSettingsResolver $settingsResolver,
    ) {}

    public function execute(array $data): Invoice
    {
        $settings = $this->settingsResolver->resolve(
            app('tenant')->id(),
            $data['department_id'] ?? null
        );

        return DB::transaction(function () use ($data, $settings) {
            // 1. Determine payment mode
            $paymentMode = $data['payment_mode']
                ?? ($data['insurance_partner_id'] ? 'insurance' : $settings->payment_mode);

            // 2. Create invoice
            $invoice = Invoice::create([
                'invoice_number' => $this->generateNumber(),
                'invoice_type' => $data['invoice_type'] ?? 'general',
                'patient_id' => $data['patient_id'],
                'patient_name' => $data['patient_name'],
                'department_id' => $data['department_id'] ?? null,
                'encounter_id' => $data['encounter_id'] ?? null,
                'payment_mode' => $paymentMode,
                'insurance_partner_id' => $data['insurance_partner_id'] ?? null,
                'credit_authorized_by' => $data['credit_authorized_by'] ?? null,
                'credit_reason' => $data['credit_reason'] ?? null,
                'total_amount' => 0,
                'balance' => 0,
                'created_by' => auth()->id(),
            ]);

            $totalAmount = 0;

            // 3. Create invoice items with service tracking
            foreach ($data['items'] as $item) {
                $serviceStatus = match ($paymentMode) {
                    'prepay' => 'pending_payment',
                    'postpay' => 'service_in_progress',
                    'insurance' => 'service_in_progress',
                };

                $invoice->items()->create([
                    ...$item,
                    'service_status' => $serviceStatus,
                    'service_department_id' => $item['service_department_id'] ?? null,
                    'orderable_type' => $item['orderable_type'] ?? null,
                    'orderable_id' => $item['orderable_id'] ?? null,
                ]);
                $totalAmount += $item['total'];

                // 4. Deduct stock if inventoried product (only in postpay/insurance — prepay deducts on service)
                if (($item['is_inventoried'] ?? false) && $paymentMode !== 'prepay') {
                    Inventory::where('product_id', $item['product_id'])
                        ->where('pharmacy_outlet_id', $data['outlet_id'])
                        ->decrement('quantity', $item['quantity']);
                }
            }

            // 5. Update invoice totals
            $invoice->update([
                'subtotal' => $totalAmount,
                'total_amount' => $totalAmount,
                'balance' => $totalAmount,
            ]);

            // 6. Handle patient balance based on payment mode
            if ($paymentMode === 'postpay' && $invoice->patient_id) {
                // Postpay: add to patient balance immediately — service proceeds
                $invoice->patient->increment('balance', $totalAmount);
            }
            // Prepay: patient balance not updated until payment is made
            // Insurance: routed to insurance claim, copay added to patient balance if applicable

            return $invoice;
        }); // All steps succeed or none do
    }
}
```

> **Note:** The `CreateServiceInvoiceAction` (defined in Phase 2.4) is the specialized version auto-invoked when
> a doctor orders lab, radiology, or pharmacy services. It uses the same `BillingSettingsResolver` priority chain
> and creates queue entries for the service department with appropriate payment gating.

```

### Form Request Validation

```php
<?php
// app/Http/Requests/StorePatientRequest.php

namespace App\Http\Requests;

use App\Enums\Gender;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePatientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Handled by policy
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'gender' => ['required', Rule::enum(Gender::class)],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:50'],
            'blood_group' => ['nullable', 'string', 'max:5'],
            'genotype' => ['nullable', 'string', 'max:5'],
            'emergency_contact_name' => ['nullable', 'string', 'max:150'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:20'],
            'insurance_partner_id' => ['nullable', 'exists:insurance_partners,id'],
            'insurance_number' => ['nullable', 'string', 'max:100'],
        ];
    }
}
```

---

## Phase 1 — Foundation & Core Architecture

> **Goal:** Establish system backbone, governance, multi-tenancy isolation, monitoring, and on-premise resilience  
> **Duration:** 5-7 weeks

### 1.1 System Bootstrap

**Tasks:**
- Initialize Laravel 12 project with Inertia.js + React
- Configure TypeScript for frontend
- Set up TailwindCSS 4.1 with `@custom-variant dark (&:where(.dark, .dark *))` for class-based dark mode toggling
- Configure shadcn/ui CSS variable theming — `:root` (light) + `.dark` overrides using `oklch` color values
- Create `ThemeProvider` context (`resources/js/Components/theme-provider.tsx`) supporting light/dark/system modes
- Create `ModeToggle` component with Sun/Moon icons and dropdown (Light / Dark / System)
- Add inline `<script>` in `app.blade.php` `<head>` to prevent FOUC by applying `.dark` class before first paint
- Enforce **domain-driven module structure** (`app/Modules/`, `app/Shared/`)
- Configure environment variables (`.env`) for on-premise deployment
- Set up structured logging (Laravel Log channels with facility_id, user_id context)
- Error handling via Laravel exceptions + Sentry integration
- Request tracing (correlation IDs via middleware)
- Health check endpoint: `GET /up` (Laravel 12 default) + custom health checks
- Register `TenantContext` as request-scoped singleton
- Set up `HasUuid` trait and apply to base models
- Set up `Auditable` trait and `audit_logs` migration
- Install and configure Laravel Pulse for APM
- Install and configure Laravel Scout + Meilisearch

**Commands:**
```bash
# Create Laravel 12 project with React starter kit
laravel new ihms
# Select: React starter kit, Inertia 2.x, TypeScript, Pest
# This installs Fortify, React 19.2, shadcn/ui, Tailwind 4.1 automatically

cd ihms

# Install frontend dependencies (starter kit sets these up)
npm install && npm run build

# Install ICD-11 Embedded Coding Tool (WHO official npm package)
# + @tanstack/react-table for the reusable DataTable component
npm install @whoicd/icd11ect @tanstack/react-table

# Install monitoring & search
composer require laravel/pulse
composer require laravel/scout
composer require meilisearch/meilisearch-php
composer require sentry/sentry-laravel
composer require spatie/laravel-backup

# Feature flags (Laravel Pennant)
composer require laravel/pennant
php artisan vendor:publish --provider="Laravel\Pennant\PennantServiceProvider"

# AI & Voice (Cloud API only — requires internet)
composer require openai-php/laravel  # OpenAI SDK for PHP (GPT-4o + Whisper API)

# ICD-11 API (local Docker container — no internet after initial pull)
# docker run -d -p 7780:80 -e acceptLicense=true -e include=2024-01_en -e saveAnalytics=false --name icd-api whoicd/icd-api

# Laravel Boost for AI-assisted development
composer require laravel/boost --dev
php artisan boost:install
```

**Output:**
- ✅ Running Laravel backend on port 8000
- ✅ Vite dev server with HMR
- ✅ Domain module structure established
- ✅ Monitoring (Pulse + Sentry) operational
- ✅ Meilisearch running on-premise
- ✅ Environment-aware configuration

---

### 1.2 Facility Onboarding & Super Admin Seeder

> **Decision:** A single `super_admin` account is seeded during initial deployment. This super admin
> can then create facilities, assign facility admins, and those admins can onboard their own staff.
> No installation wizard needed — the seeder handles bootstrap.

**Tasks:**
- Create `SuperAdminSeeder` that seeds the first super_admin user
- Super admin can create facilities, assign `facility_admin` roles
- Each `facility_admin` manages their own staff, departments, and settings
- `php artisan db:seed --class=SuperAdminSeeder` must be run during initial deployment

**SuperAdminSeeder:**
```php
<?php
// database/seeders/SuperAdminSeeder.php

namespace Database\Seeders;

use App\Modules\Auth\Models\User;
use App\Shared\Enums\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    /**
     * Seed the initial super_admin account.
     * Run once during first deployment: php artisan db:seed --class=SuperAdminSeeder
     *
     * The super_admin can then:
     * 1. Create facilities
     * 2. Assign facility_admin to each facility
     * 3. Facility admins onboard their own staff
     */
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => env('SUPER_ADMIN_EMAIL', 'admin@ihms.local')],
            [
                'name' => env('SUPER_ADMIN_NAME', 'System Administrator'),
                'password' => Hash::make(env('SUPER_ADMIN_PASSWORD', 'changeme123!')),
                'email_verified_at' => now(),
                'is_active' => true,
                // super_admin has no facility_id — they operate across all facilities
                'facility_id' => null,
            ]
        );

        // Attach super_admin role (no facility scope — global)
        if (! $admin->roles()->where('role', Role::SUPER_ADMIN->value)->exists()) {
            $admin->roles()->attach(Role::SUPER_ADMIN->value, [
                'facility_id' => null, // Global role, not scoped to any facility
                'is_primary' => true,
            ]);
        }

        $this->command->info("Super admin seeded: {$admin->email}");
        $this->command->warn('⚠ Change the default password immediately after first login!');
    }
}
```

**Environment Variables for Seeder:**
```env
# ─── Initial Super Admin (used by SuperAdminSeeder) ──
SUPER_ADMIN_EMAIL=admin@ihms.local
SUPER_ADMIN_NAME="System Administrator"
SUPER_ADMIN_PASSWORD=changeme123!
```

**Onboarding Flow:**
```
1. Deploy IHMS → php artisan migrate → php artisan db:seed --class=SuperAdminSeeder
2. Super admin logs in → creates Facility A, Facility B, etc.
3. Super admin creates a user → assigns "facility_admin" role to Facility A
4. Facility admin A logs in → creates departments, staff accounts, products, fee schedules
5. Staff accounts are ready → hospital begins operations
```

**Output:**
- ✅ Super admin account seeded on first deployment
- ✅ Super admin can create facilities and assign admins
- ✅ Facility admins autonomously onboard their own hospital

---

### 1.3 Authentication System

**Tasks:**
- Laravel Fortify-based authentication (Laravel 12 standard; Breeze/Jetstream are deprecated)
- Session-based auth with CSRF protection
- Password hashing with bcrypt (Laravel default)
- Remember me functionality
- Two-factor authentication (TOTP via Fortify)
- Session management with Redis
- Sanctum for API tokens (mobile apps)

**Installation:**
```bash
# Laravel 12 uses the React starter kit with Fortify (replaces Breeze)
laravel new ihms
# Select: React starter kit, Inertia, TypeScript, Pest

# Fortify is included automatically with the starter kit
# If configuring manually:
composer require laravel/fortify
```

**Database Migration:**
```php
<?php
// database/migrations/2026_02_07_create_users_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('facility_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('name', 150);
            $table->foreignId('department_id')->nullable()->constrained();
            $table->foreignId('pharmacy_outlet_id')->nullable()->constrained();
            $table->string('phone', 20)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_login_at')->nullable();
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();

            $table->index(['facility_id']);
        });

        // Multi-role pivot table: users can have multiple roles per facility
        Schema::create('role_user', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('role'); // Role enum value
            $table->foreignId('department_id')->nullable()->constrained();
            $table->boolean('is_primary')->default(false);
            $table->timestamps();

            $table->primary(['user_id', 'facility_id', 'role']);
            $table->index(['facility_id', 'role']);
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('role_user');
        Schema::dropIfExists('users');
    }
};
```

**Output:**
- ✅ Secure authentication system
- ✅ Role-based session handling

---

### 1.3.1 User & Role Management UI

> **Goal:** Provide facility administrators with a complete UI to manage staff accounts,
> assign/revoke roles, and control access per department. This is essential for day-one
> operations — every facility must configure its staff and their permissions.

**Tasks:**
- Staff listing page with search, filter by role/department, and status toggle
- Create/edit user form with multi-role assignment
- Role assignment/revocation per user per facility (via `role_user` pivot)
- Department assignment for role-scoped access
- Bulk user import (CSV upload for initial facility setup)
- Password reset by facility admin
- User activity log (last login, active sessions)
- Deactivate/reactivate user accounts

**User Management Controller:**

```php
<?php
// app/Modules/Auth/Controllers/UserManagementController.php

namespace App\Modules\Auth\Controllers;

use App\Modules\Auth\Models\User;
use App\Modules\Facility\Models\Facility;
use App\Shared\Enums\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class UserManagementController extends Controller
{
    /**
     * GET /users — Staff listing with search, role filter, department filter.
     */
    public function index(Request $request)
    {
        $facility = app('tenant')->facility();

        $users = User::where('facility_id', $facility->id)
            ->with(['roles', 'department'])
            ->when($request->search, fn ($q, $search) =>
                $q->where(fn ($q) =>
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%")
                )
            )
            ->when($request->role, fn ($q, $role) =>
                $q->whereHas('roles', fn ($q) =>
                    $q->where('role', $role)->where('facility_id', $facility->id)
                )
            )
            ->when($request->department_id, fn ($q, $deptId) =>
                $q->where('department_id', $deptId)
            )
            ->when($request->has('is_active'), fn ($q) =>
                $q->where('is_active', $request->boolean('is_active'))
            )
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'roles' => Role::cases(),
            'filters' => $request->only(['search', 'role', 'department_id', 'is_active']),
        ]);
    }

    /**
     * POST /users — Create new staff member with role(s).
     */
    public function store(Request $request)
    {
        $facility = app('tenant')->facility();

        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string|max:20',
            'password' => ['required', Password::defaults()],
            'department_id' => 'nullable|exists:departments,id',
            'roles' => 'required|array|min:1',
            'roles.*' => 'required|string|in:' . implode(',', array_column(Role::cases(), 'value')),
            'primary_role' => 'required|string|in:' . implode(',', array_column(Role::cases(), 'value')),
        ]);

        DB::transaction(function () use ($validated, $facility) {
            $user = User::create([
                'facility_id' => $facility->id,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'department_id' => $validated['department_id'] ?? null,
            ]);

            // Attach roles via pivot table
            foreach ($validated['roles'] as $role) {
                $user->roles()->attach($role, [
                    'facility_id' => $facility->id,
                    'is_primary' => $role === $validated['primary_role'],
                    'department_id' => $validated['department_id'] ?? null,
                ]);
            }
        });

        return redirect()->route('users.index')
            ->with('success', 'Staff member created successfully.');
    }

    /**
     * PUT /users/{user} — Update user details and roles.
     */
    public function update(Request $request, User $user)
    {
        $facility = app('tenant')->facility();
        abort_unless($user->facility_id === $facility->id, 403);

        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'email' => "required|email|unique:users,email,{$user->id}",
            'phone' => 'nullable|string|max:20',
            'department_id' => 'nullable|exists:departments,id',
            'roles' => 'required|array|min:1',
            'roles.*' => 'required|string|in:' . implode(',', array_column(Role::cases(), 'value')),
            'primary_role' => 'required|string|in:' . implode(',', array_column(Role::cases(), 'value')),
        ]);

        DB::transaction(function () use ($user, $validated, $facility) {
            $user->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'department_id' => $validated['department_id'],
            ]);

            // Sync roles — detach all and re-attach
            $user->roles()->wherePivot('facility_id', $facility->id)->detach();
            foreach ($validated['roles'] as $role) {
                $user->roles()->attach($role, [
                    'facility_id' => $facility->id,
                    'is_primary' => $role === $validated['primary_role'],
                    'department_id' => $validated['department_id'] ?? null,
                ]);
            }
        });

        return redirect()->route('users.index')
            ->with('success', 'Staff member updated successfully.');
    }

    /**
     * PATCH /users/{user}/toggle-active — Activate/deactivate user.
     */
    public function toggleActive(User $user)
    {
        $facility = app('tenant')->facility();
        abort_unless($user->facility_id === $facility->id, 403);

        $user->update(['is_active' => !$user->is_active]);

        return redirect()->back()
            ->with('success', $user->is_active ? 'User activated.' : 'User deactivated.');
    }

    /**
     * POST /users/{user}/reset-password — Admin resets user password.
     */
    public function resetPassword(Request $request, User $user)
    {
        $facility = app('tenant')->facility();
        abort_unless($user->facility_id === $facility->id, 403);

        $validated = $request->validate([
            'password' => ['required', Password::defaults()],
        ]);

        $user->update(['password' => Hash::make($validated['password'])]);

        return redirect()->back()
            ->with('success', 'Password reset successfully.');
    }
}
```

**User Management Page (React):**

```tsx
// resources/js/Pages/Admin/Users/Index.tsx

import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { DataTable } from '@/Components/DataTable';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/Components/ui/dialog';
import { IconPlus, IconShield, IconUserCog, IconKey, IconToggleLeft, IconToggleRight } from '@tabler/icons-react';
import type { PaginatedResponse, Role } from '@/types';

interface UserRecord {
    uuid: string;
    name: string;
    email: string;
    phone: string | null;
    department?: { name: string };
    is_active: boolean;
    last_login_at: string | null;
    roles: Array<{ role: string; is_primary: boolean }>;
}

interface Props {
    users: PaginatedResponse<UserRecord>;
    roles: Role[];
    filters: Record<string, string>;
}

const roleColors: Record<string, string> = {
    super_admin: 'bg-destructive/10 text-destructive',
    facility_admin: 'bg-primary/10 text-primary',
    doctor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    nurse: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    pharmacist: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    lab_scientist: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    receptionist: 'bg-muted text-muted-foreground',
};

export default function UsersIndex({ users, roles, filters }: Props) {
    const columns = [
        {
            accessorKey: 'name',
            header: 'Name',
            cell: ({ row }: any) => (
                <div>
                    <span className="font-medium">{row.original.name}</span>
                    <p className="text-xs text-muted-foreground">{row.original.email}</p>
                </div>
            ),
        },
        {
            accessorKey: 'roles',
            header: 'Roles',
            cell: ({ row }: any) => (
                <div className="flex flex-wrap gap-1">
                    {row.original.roles.map((r: any) => (
                        <Badge
                            key={r.role}
                            className={`text-xs ${roleColors[r.role] ?? 'bg-muted text-muted-foreground'}`}
                        >
                            {r.is_primary && <Shield className="mr-1 h-3 w-3" />}
                            {r.role.replace('_', ' ')}
                        </Badge>
                    ))}
                </div>
            ),
        },
        {
            accessorKey: 'department.name',
            header: 'Department',
        },
        {
            accessorKey: 'is_active',
            header: 'Status',
            cell: ({ row }: any) => (
                <Badge variant={row.original.is_active ? 'default' : 'secondary'}>
                    {row.original.is_active ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
        {
            accessorKey: 'last_login_at',
            header: 'Last Login',
            cell: ({ row }: any) =>
                row.original.last_login_at
                    ? new Date(row.original.last_login_at).toLocaleDateString()
                    : 'Never',
        },
    ];

    const rowActions = (row: UserRecord) => [
        {
            label: 'Edit User',
            icon: <UserCog className="h-4 w-4" />,
            onClick: () => router.visit(route('users.edit', row.uuid)),
        },
        {
            label: row.is_active ? 'Deactivate' : 'Activate',
            icon: row.is_active ? <ToggleLeft className="h-4 w-4" /> : <ToggleRight className="h-4 w-4" />,
            onClick: () => router.patch(route('users.toggle-active', row.uuid)),
        },
        {
            label: 'Reset Password',
            icon: <Key className="h-4 w-4" />,
            onClick: () => {/* Open reset password dialog */},
            variant: 'destructive' as const,
        },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Staff Management" />

            <div className="py-6 space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-foreground">Staff Management</h1>
                    <Button onClick={() => router.visit(route('users.create'))}>
                        <Plus className="mr-2 h-4 w-4" /> Add Staff Member
                    </Button>
                </div>

                <DataTable
                    data={users}
                    columns={columns}
                    searchPlaceholder="Search by name, email, or phone..."
                    rowActions={rowActions}
                    striped
                    filters={[
                        {
                            key: 'role',
                            label: 'Role',
                            options: roles.map((r) => ({
                                label: r.replace('_', ' '),
                                value: r,
                            })),
                        },
                        {
                            key: 'is_active',
                            label: 'Status',
                            options: [
                                { label: 'Active', value: '1' },
                                { label: 'Inactive', value: '0' },
                            ],
                        },
                    ]}
                />
            </div>
        </AuthenticatedLayout>
    );
}
```

**User Management Routes:**

```php
<?php
// app/Modules/Auth/routes.php (add to existing auth routes)

use App\Modules\Auth\Controllers\UserManagementController;

Route::middleware(['auth', 'verified'])->group(function () {
    // User/Staff Management (facility_admin + super_admin)
    Route::get('/users', [UserManagementController::class, 'index'])->name('users.index');
    Route::get('/users/create', [UserManagementController::class, 'create'])->name('users.create');
    Route::post('/users', [UserManagementController::class, 'store'])->name('users.store');
    Route::get('/users/{user:uuid}/edit', [UserManagementController::class, 'edit'])->name('users.edit');
    Route::put('/users/{user:uuid}', [UserManagementController::class, 'update'])->name('users.update');
    Route::patch('/users/{user:uuid}/toggle-active', [UserManagementController::class, 'toggleActive'])
        ->name('users.toggle-active');
    Route::post('/users/{user:uuid}/reset-password', [UserManagementController::class, 'resetPassword'])
        ->name('users.reset-password');
});
```

**Output:**
- ✅ Full staff CRUD with search, filter, and pagination
- ✅ Multi-role assignment per user per facility via pivot table
- ✅ Primary role designation
- ✅ Department-scoped role assignment
- ✅ User activation/deactivation toggle
- ✅ Admin-initiated password reset
- ✅ Role badges with visual differentiation
- ✅ Audit-logged via existing audit trail

---

### 1.4 Multi-Tenancy & Facility Management

**Tasks:**
- Facility entity with subdomain support
- Facility branding (logo, colors, name)
- Subdomain-based facility resolution (middleware)
- Enforce `facility_id` via Global Scope
- Facility isolation middleware

**Database Migration:**
```php
<?php
// database/migrations/2026_02_07_create_facilities_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->string('name', 200);
            $table->string('subdomain', 50)->unique();
            $table->enum('facility_type', ['clinic', 'diagnostic', 'pharmacy', 'hospital', 'specialist', 'teaching']);
            $table->foreignId('network_id')->nullable()->constrained('networks')->nullOnDelete(); // Federation: belongs to hospital network
            $table->text('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('state', 50)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email')->nullable();
            $table->string('logo_url', 500)->nullable();
            $table->string('primary_color', 7)->default('#2563eb');
            $table->integer('bed_count')->default(0);
            $table->string('license_number', 100)->nullable();
            $table->boolean('is_active')->default(true);
            $table->enum('subscription_status', ['trial', 'active', 'expired', 'suspended'])->default('trial');
            $table->date('subscription_expires_at')->nullable();
            $table->timestamps();
        });
    }
};
```

**Output:**
- ✅ Multi-tenant safe foundation
- ✅ Facility-level branding working

---

### 1.5 Feature Toggle Engine (Laravel Pennant)

> **Design Decision:** Laravel 12 ships with **Laravel Pennant** as the first-party feature flag engine.
> We replace the custom `FeatureToggleService` with Pennant's class-based features, which support
> facility-scoped resolution, storage in the database, and Blade/React integration.

**Tasks:**
- Install Laravel Pennant (`composer require laravel/pennant`)
- Define class-based features per module (e.g., `Features\AIDiagnostics`, `Features\VoiceToText`)
- Facility-scoped feature resolution (enable AI for Hospital A but not Clinic B)
- Toggle UI for facility admin
- Feature checks in Blade (`@feature`) and React (via Inertia shared data)

**Feature Definition:**
```php
<?php
// app/Features/AIDiagnostics.php

namespace App\Features;

use App\Modules\Facility\Models\Facility;
use Laravel\Pennant\Attributes\Name;

#[Name('ai-diagnostics')]
class AIDiagnostics
{
    /**
     * Resolve whether AI diagnostics is enabled for this facility.
     * Defaults to false — facility admin enables it.
     */
    public function resolve(Facility $facility): bool
    {
        return $facility->plan === 'enterprise'
            || $facility->settings->get('ai_diagnostics_enabled', false);
    }
}
```

```php
<?php
// app/Features/VoiceToText.php

namespace App\Features;

use App\Modules\Facility\Models\Facility;
use Laravel\Pennant\Attributes\Name;

#[Name('voice-to-text')]
class VoiceToText
{
    public function resolve(Facility $facility): bool
    {
        // Voice-to-text uses browser Web Speech API (offline, free) by default.
        // OpenAI Whisper API provides high-accuracy transcription when internet is available.
        return true; // Enabled for all facilities by default
    }
}
```

```php
<?php
// app/Features/HospitalFederation.php

namespace App\Features;

use App\Modules\Facility\Models\Facility;
use Laravel\Pennant\Attributes\Name;

#[Name('hospital-federation')]
class HospitalFederation
{
    public function resolve(Facility $facility): bool
    {
        // Federation enabled for facilities that belong to a network
        return $facility->network_id !== null;
    }
}
```

**Usage in Controllers:**
```php
use App\Features\AIDiagnostics;
use Laravel\Pennant\Feature;

// Check if AI diagnostics is enabled for current facility
if (Feature::for($facility)->active(AIDiagnostics::class)) {
    // Show AI diagnostic panel
}

// In Blade
@feature('ai-diagnostics', $facility)
    {{-- AI panel --}}
@endfeature
```

**Sharing Feature Flags with React (via Inertia):**
```php
<?php
// app/Http/Middleware/HandleInertiaRequests.php

public function share(Request $request): array
{
    $facility = app('tenant')->facility();

    return array_merge(parent::share($request), [
        'features' => [
            'ai_diagnostics' => Feature::for($facility)->active(AIDiagnostics::class),
            'voice_to_text' => Feature::for($facility)->active(VoiceToText::class),
            'hospital_federation' => Feature::for($facility)->active(HospitalFederation::class),
        ],
    ]);
}
```

**Output:**
- ✅ Laravel Pennant-powered feature flags
- ✅ Per-facility feature activation
- ✅ AI, Voice, and Federation features toggleable via admin UI

---

### 1.6 Department Structure

**Tasks:**
- Department CRUD
- Department-user association
- Department-based access control
- Department service catalog linking

**Database Migration:**
```php
<?php
// database/migrations/2026_02_07_create_departments_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('name', 100);
            $table->string('code', 20);
            $table->enum('department_type', ['clinical', 'administrative', 'support']);
            $table->foreignId('head_user_id')->nullable()->constrained('users');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['facility_id', 'code']);
        });
    }
};
```

**Output:**
- ✅ Department hierarchy established

---

### 1.7 Digital Signature & Consent Engine

**Tasks:**
- Electronic signature capture (touch/stylus)
- Consent form templates
- Digital consent recording with timestamp
- Signature verification for sensitive actions
- Audit trail for all signed documents

**Database Migration:**
```php
<?php
// database/migrations/2026_02_07_create_digital_signatures_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('digital_signatures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained();
            $table->string('document_type', 50);
            $table->unsignedBigInteger('document_id');
            $table->longText('signature_data'); // Base64 encoded
            $table->string('ip_address', 45)->nullable();
            $table->string('device_info', 255)->nullable();
            $table->timestamp('signed_at')->useCurrent();
        });

        Schema::create('consent_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained();
            $table->foreignId('encounter_id')->nullable()->constrained();
            $table->enum('consent_type', [
                'treatment', 'surgery', 'anesthesia', 'blood_transfusion',
                'hiv_test', 'data_sharing', 'photography', 'research'
            ]);
            $table->text('consent_text');
            $table->foreignId('patient_signature_id')->nullable()->constrained('digital_signatures');
            $table->foreignId('witness_signature_id')->nullable()->constrained('digital_signatures');
            $table->string('witness_name', 150)->nullable();
            $table->boolean('is_revoked')->default(false);
            $table->timestamp('revoked_at')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
        });
    }
};
```

**Output:**
- ✅ Paperless consent capture
- ✅ Legal-grade digital signatures

---

### 1.8 Notification & Alert Engine

**Tasks:**
- In-app notification system (Laravel Notifications)
- Push notifications (web/mobile via Firebase)
- SMS gateway integration (Africa's Talking, Termii)
- WhatsApp Business API integration
- Email notifications (Laravel Mail)
- Alert priority levels (info, warning, critical)

**Laravel Notification Example:**
```php
<?php
// app/Notifications/LabResultReady.php

namespace App\Notifications;

use App\Models\LabOrder;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LabResultReady extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public LabOrder $labOrder
    ) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail', 'broadcast'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Lab Results Ready')
            ->line("Lab results for {$this->labOrder->patient->name} are now available.")
            ->action('View Results', url("/encounters/{$this->labOrder->encounter_id}"));
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'lab_result_ready',
            'title' => 'Lab Results Ready',
            'message' => "Lab results for {$this->labOrder->patient->name} are now available.",
            'lab_order_id' => $this->labOrder->id,
            'patient_id' => $this->labOrder->patient_id,
        ];
    }

    public function toBroadcast(object $notifiable): array
    {
        return $this->toArray($notifiable);
    }
}
```

**Output:**
- ✅ Multi-channel notifications
- ✅ User preference management

---

### 1.9 Monitoring & Observability Stack

> **Goal:** Production-grade monitoring, alerting, and performance tracking from day one.
> Without observability, multi-tenant issues (slow queries, queue backlogs, tenant-specific errors) are invisible.

**Tasks:**
- Install and configure **Laravel Pulse** for real-time application performance monitoring
- Integrate **Sentry** for production error tracking with facility context
- Structured logging with request context (facility_id, user_id, request_id) in every log entry
- Custom health checks beyond `/up`: database, Redis, Meilisearch, queue depth, disk space
- Alerting: email/Slack when queue depth > 1000, error rate spikes, or disk space < 10%
- Performance baselines: page load < 200ms, API response < 100ms

**Structured Logging Configuration:**
```php
<?php
// app/Shared/Middleware/AddRequestContext.php
// Adds tenant + user context to every log entry

namespace App\Shared\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AddRequestContext
{
    public function handle(Request $request, Closure $next)
    {
        $requestId = (string) Str::uuid();

        Log::shareContext([
            'request_id' => $requestId,
            'facility_id' => app('tenant')->id(),
            'user_id' => $request->user()?->id,
            'ip' => $request->ip(),
        ]);

        // Pass request ID to frontend for correlation
        $response = $next($request);
        $response->headers->set('X-Request-ID', $requestId);

        return $response;
    }
}
```

**Custom Health Check:**
```php
<?php
// app/Console/Commands/HealthCheckCommand.php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\Http;

class HealthCheckCommand extends Command
{
    protected $signature = 'health:check';
    protected $description = 'Run comprehensive system health checks';

    public function handle(): int
    {
        $checks = [
            'database' => $this->checkDatabase(),
            'redis' => $this->checkRedis(),
            'meilisearch' => $this->checkMeilisearch(),
            'queue_depth' => $this->checkQueueDepth(),
            'disk_space' => $this->checkDiskSpace(),
        ];

        $failed = array_filter($checks, fn ($status) => $status !== 'ok');

        if (! empty($failed)) {
            $this->error('Health checks failed: ' . json_encode($failed));
            // Trigger alert notification
            return Command::FAILURE;
        }

        $this->info('All health checks passed.');
        return Command::SUCCESS;
    }

    private function checkDatabase(): string
    {
        try { DB::select('SELECT 1'); return 'ok'; }
        catch (\Exception $e) { return 'failed: ' . $e->getMessage(); }
    }

    private function checkRedis(): string
    {
        try { Redis::ping(); return 'ok'; }
        catch (\Exception $e) { return 'failed: ' . $e->getMessage(); }
    }

    private function checkMeilisearch(): string
    {
        try {
            $response = Http::get(config('scout.meilisearch.host') . '/health');
            return $response->ok() ? 'ok' : 'degraded';
        } catch (\Exception $e) { return 'failed: ' . $e->getMessage(); }
    }

    private function checkQueueDepth(): string
    {
        $depth = Redis::llen('queues:default');
        return $depth < 1000 ? 'ok' : "warning: {$depth} pending jobs";
    }

    private function checkDiskSpace(): string
    {
        $freePercent = (disk_free_space('/') / disk_total_space('/')) * 100;
        return $freePercent > 10 ? 'ok' : "warning: {$freePercent}% free";
    }
}
```

**Output:**
- ✅ Laravel Pulse dashboard accessible at `/pulse`
- ✅ Sentry capturing errors with facility context
- ✅ Structured logs with request correlation IDs
- ✅ Automated health checks running every 5 minutes via scheduler

---

### 1.10 On-Premise Deployment & Resilience

> **Goal:** Design for on-premise LAN deployment. The system is hosted within the hospital’s local network,
> so internal network connectivity is reliable. WAN (internet) outages should NOT disrupt core clinical
> and billing workflows.

**Architecture:**
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    HOSPITAL ON-PREMISE SERVER                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────┐  ┌────────────┐  ┌─────────────┐  ┌────────────┓  │
│   │ Nginx      │  │ Laravel    │  │ MariaDB     │  │ Redis      │  │
│   │ (Reverse   │  │ Octane     │  │ (Primary    │  │ (Cache,    │  │
│   │  Proxy)    │  │(FrankenPHP)│  │  + Replica) │  │  Queues)  │  │
│   └─────────────┘  └────────────┘  └─────────────┘  └────────────┘  │
│                                                                         │
│   ┌─────────────┐  ┌────────────┐  ┌─────────────┐                 │
│   │ Meilisearch│  │ Horizon    │  │ Supervisor  │                 │
│   │ (Search)   │  │ (Queues)   │  │ (Processes) │                 │
│   └─────────────┘  └────────────┘  └─────────────┘                 │
│                                                                         │
│   LAN: 192.168.x.x (All workstations access via LAN)                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘
        │                               ▲
        ▼ (WAN - Optional)              │ (WAN - Optional)
┌──────────────────┐    ┌────────────────────┐
│ Offsite Backup   │    │ SMS / Email Gateway│
│ (S3 / Remote)    │    │ (Termii, SMTP)     │
└──────────────────┘    └────────────────────┘
```

**Tasks:**
- All core services (MariaDB, Redis, Meilisearch, Nginx, Laravel Octane) run on a single on-premise server or a small cluster within the hospital LAN
- **Zero WAN dependency for core workflows**: Patient registration, consultations, prescriptions, billing, and dispensing must work without internet
- WAN-dependent features (SMS notifications, email, offsite backup, insurance API submissions) use **queued jobs** that retry automatically when connectivity returns
- Self-signed SSL certificates with internal CA for LAN HTTPS
- Automated local backups via `spatie/laravel-backup` to a secondary local drive
- **Mandatory cloud offsite backup** sync to S3-compatible storage (AWS S3 / Backblaze B2 / DigitalOcean Spaces) — queued when WAN is unavailable, auto-retries when connectivity returns
- Cloud is used **exclusively** for offsite backup; no core workflow depends on WAN
- UPS-aware: Graceful shutdown scripts triggered by UPS low-battery signals

**Resilience Implementation:**
```php
<?php
// config/ihms.php — On-premise resilience settings

return [
    'deployment' => env('IHMS_DEPLOYMENT', 'on-premise'), // On-premise LAN-first; cloud for offsite backup only

    // Features that require WAN (queued, non-blocking)
    'wan_dependent_features' => [
        'sms_notifications',
        'email_notifications',
        'offsite_backup',
        'insurance_api_submission',
        'whatsapp_notifications',
    ],

    // Backup settings
    'backup' => [
        'local_disk' => env('BACKUP_LOCAL_DISK', '/mnt/backup'),
        'offsite_enabled' => env('BACKUP_OFFSITE_ENABLED', true),  // Mandatory cloud backup
        'retention_days' => env('BACKUP_RETENTION_DAYS', 30),
    ],

    // Data archival
    'archival' => [
        'enabled' => env('ARCHIVAL_ENABLED', true),
        'retention_months' => env('ARCHIVAL_RETENTION_MONTHS', 24),
        'archive_completed_encounters' => true,
        'archive_paid_invoices' => true,
        'archive_audit_logs' => true,
    ],
];
```

**WAN-Aware Notification Dispatch:**
```php
<?php
// app/Shared/Services/NotificationDispatcher.php
// Queues WAN-dependent notifications; delivers LAN notifications immediately

namespace App\Shared\Services;

use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Notification as NotificationFacade;

class NotificationDispatcher
{
    /**
     * Always deliver in-app (database) notifications immediately (LAN).
     * Queue SMS/email/WhatsApp for when WAN is available.
     */
    public function send($notifiables, Notification $notification): void
    {
        // In-app + broadcast: immediate (LAN-only)
        NotificationFacade::send($notifiables, $notification);

        // SMS/Email: queued with retry (WAN-dependent)
        // Laravel's ShouldQueue on the notification handles this automatically
    }
}
```

**Output:**
- ✅ All core workflows operational without internet
- ✅ Automated local backups with optional offsite sync
- ✅ Queued retry for WAN-dependent features
- ✅ Self-signed SSL for LAN security

---

### 1.11 Data Archival & Retention Strategy

> **Goal:** Prevent unbounded data growth. A teaching hospital generates millions of records per year.
> Hot data stays fast; cold data moves to archive tables.

**Tasks:**
- Archive tables mirror structure of source tables with `_archive` suffix
- Configurable retention period per facility (default: 24 months)
- Scheduled artisan command runs nightly
- Archived data remains queryable via explicit scope (`withArchived()`)
- Soft-deleted records permanently purged after retention period

**Artisan Command:**
```php
<?php
// app/Console/Commands/ArchiveOldData.php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ArchiveOldData extends Command
{
    protected $signature = 'data:archive {--months=24 : Months of data to retain}';
    protected $description = 'Archive completed records older than retention period';

    public function handle(): int
    {
        $cutoff = Carbon::now()->subMonths((int) $this->option('months'));

        $this->info("Archiving records older than {$cutoff->toDateString()}...");

        // Archive completed encounters
        $archived = DB::table('encounters')
            ->where('status', 'discharged')
            ->where('discharge_date', '<', $cutoff)
            ->orderBy('id')
            ->chunk(1000, function ($records) {
                DB::table('encounters_archive')->insert(
                    $records->map(fn ($r) => (array) $r)->toArray()
                );
                DB::table('encounters')
                    ->whereIn('id', $records->pluck('id'))
                    ->delete();
            });

        // Archive paid invoices
        DB::table('invoices')
            ->where('payment_status', 'paid')
            ->where('created_at', '<', $cutoff)
            ->orderBy('id')
            ->chunk(1000, function ($records) {
                DB::table('invoices_archive')->insert(
                    $records->map(fn ($r) => (array) $r)->toArray()
                );
                DB::table('invoices')
                    ->whereIn('id', $records->pluck('id'))
                    ->delete();
            });

        // Archive old audit logs (keep 6 months in hot table)
        $auditCutoff = Carbon::now()->subMonths(6);
        DB::table('audit_logs')
            ->where('created_at', '<', $auditCutoff)
            ->orderBy('id')
            ->chunk(5000, function ($records) {
                DB::table('audit_logs_archive')->insert(
                    $records->map(fn ($r) => (array) $r)->toArray()
                );
                DB::table('audit_logs')
                    ->whereIn('id', $records->pluck('id'))
                    ->delete();
            });

        // Permanently purge soft-deleted records past retention
        $purgeModels = [
            \App\Modules\Patient\Models\Patient::class,
            \App\Modules\Billing\Models\Invoice::class,
        ];
        foreach ($purgeModels as $modelClass) {
            $modelClass::onlyTrashed()
                ->where('deleted_at', '<', $cutoff)
                ->forceDelete();
        }

        $this->info('Archival complete.');
        return Command::SUCCESS;
    }
}
```

**Scheduler Registration:**
```php
<?php
// routes/console.php (Laravel 12)

use Illuminate\Support\Facades\Schedule;

// Nightly archival at 2 AM
Schedule::command('data:archive')->dailyAt('02:00');

// Health checks every 5 minutes
Schedule::command('health:check')->everyFiveMinutes();

// Backup daily at 3 AM
Schedule::command('backup:run')->dailyAt('03:00');
Schedule::command('backup:clean')->dailyAt('04:00');
```

**Output:**
- ✅ Automated nightly archival
- ✅ Hot tables stay performant
- ✅ Archived data queryable when needed
- ✅ Soft-deleted records purged after retention period

---

## Phase 2 — Patient & Revenue Core

> **Goal:** Build patient management and billing foundation  
> **Duration:** 6-8 weeks

### 2.1 Patient Management

**Tasks:**
- Patient registration (Code128 barcode generation)
- Hospital number generation (**per-facility configurable template** — each facility defines its own prefix/format in `facilities.settings`, with option to continue from an existing serial number or start fresh)
- Patient search (name, phone, hospital number, Code128 barcode scan)
- Patient profile (demographics, contacts, insurance)
- Patient balance tracking
- Physical patient card printing (Code128 barcode, facility branding, patient demographics)
- **Registration (folder) fee** — configurable per facility; auto-generates an invoice of type `registration` when a new patient is created (if `billing.registration_fee_product_id` is set in facility settings)
- **Consultation fee** — auto-generates an invoice of type `consultation` when a returning patient checks in for a visit (if `billing.consultation_fee_product_id` is set)
- **Payment enforcement** — in `prepay` mode, registration is blocked until folder fee is paid; in `postpay` mode, fee is added to patient balance and registration proceeds

**Nigerian Hospital Registration Flow:**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PATIENT REGISTRATION FLOW                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  NEW PATIENT (Prepay Mode):                                                │
│  ┌────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐  │
│  │ Fill Form  │ → │ Auto-Invoice │ → │  Pay Folder  │ → │  Patient     │  │
│  │ (Name, DOB │   │ (type=       │   │  Fee at      │   │  Created &   │  │
│  │  Phone...) │   │  registration│   │  Billing     │   │  Card Issued │  │
│  └────────────┘   └──────────────┘   └──────────────┘   └──────────────┘  │
│                                                                             │
│  NEW PATIENT (Postpay Mode):                                               │
│  ┌────────────┐   ┌──────────────┐   ┌──────────────┐                     │
│  │ Fill Form  │ → │ Patient      │ → │ Folder Fee   │                     │
│  │            │   │ Created &    │   │ Added to     │                     │
│  │            │   │ Card Issued  │   │ Balance      │                     │
│  └────────────┘   └──────────────┘   └──────────────┘                     │
│                                                                             │
│  INSURANCE PATIENT:                                                        │
│  ┌────────────┐   ┌──────────────┐   ┌──────────────┐                     │
│  │ Fill Form  │ → │ Verify HMO/  │ → │ Patient      │  No folder fee     │
│  │ + HMO #    │   │ NHIS Number  │   │ Created      │  (or HMO tariff)   │
│  └────────────┘   └──────────────┘   └──────────────┘                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Database Migration:**
```php
<?php
// database/migrations/2026_02_07_create_patients_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('hospital_number', 50);
            $table->string('name', 150);
            $table->enum('gender', ['male', 'female', 'other']);
            $table->date('date_of_birth')->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('state', 50)->nullable();
            $table->string('blood_group', 5)->nullable();
            $table->string('genotype', 5)->nullable();
            $table->string('emergency_contact_name', 150)->nullable();
            $table->string('emergency_contact_phone', 20)->nullable();
            $table->decimal('balance', 15, 2)->default(0);
            $table->foreignId('insurance_partner_id')->nullable()->constrained();
            $table->string('insurance_number', 100)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['facility_id', 'hospital_number']);
            $table->index('name');
            $table->index('phone');
        });
    }
};
```

**Output:**
- ✅ Patient registration working
- ✅ Balance tracking operational
- ✅ Configurable registration (folder) fee — auto-invoiced on creation
- ✅ Insurance patient registration bypasses folder fee (or uses HMO tariff)

**Hospital Number Generation Action:**
```php
<?php
// app/Modules/Patient/Actions/GenerateHospitalNumber.php

namespace App\Modules\Patient\Actions;

use App\Modules\Facility\Models\Facility;
use App\Modules\Patient\Models\Patient;
use Illuminate\Support\Facades\DB;

class GenerateHospitalNumber
{
    /**
     * Generate a hospital number using the facility's configured template.
     *
     * Template placeholders:
     *   {PREFIX}  — facility-defined prefix (e.g., "GH", "LUTH", "PHC")
     *   {YEAR}    — current 4-digit year (e.g., "2026")
     *   {YY}      — current 2-digit year (e.g., "26")
     *   {SEQ}     — zero-padded sequential number (pad length from settings)
     *
     * Examples:
     *   Template: "{PREFIX}/{YEAR}/{SEQ}" → "GH/2026/00001"
     *   Template: "{PREFIX}-{SEQ}"        → "LUTH-0012345"
     *   Template: "{SEQ}"                 → "00001" (plain serial)
     *
     * Facilities can choose to:
     *   - Start fresh from 1 (default for new facilities)
     *   - Continue from an existing serial (set `hospital_number.start_from` in settings)
     */
    public function execute(int $facilityId): string
    {
        $facility = Facility::findOrFail($facilityId);
        $settings = $facility->settings['hospital_number'] ?? [];

        $template = $settings['template'] ?? '{PREFIX}/{YEAR}/{SEQ}';
        $prefix = $settings['prefix'] ?? 'HOSP';
        $padLength = $settings['pad_length'] ?? 5;
        $startFrom = $settings['start_from'] ?? 1;
        $resetYearly = $settings['reset_yearly'] ?? false;

        // Get next sequential number with row-level lock to prevent duplicates
        $nextSeq = DB::transaction(function () use ($facilityId, $resetYearly, $startFrom) {
            $query = Patient::where('facility_id', $facilityId)
                ->lockForUpdate();

            if ($resetYearly) {
                $query->whereYear('created_at', now()->year);
            }

            $lastCount = $query->count();
            return max($lastCount + 1, $startFrom);
        });

        $replacements = [
            '{PREFIX}' => $prefix,
            '{YEAR}' => now()->format('Y'),
            '{YY}' => now()->format('y'),
            '{SEQ}' => str_pad($nextSeq, $padLength, '0', STR_PAD_LEFT),
        ];

        return str_replace(
            array_keys($replacements),
            array_values($replacements),
            $template
        );
    }
}
```

**Patient Card Printing (Code128 Barcode, Physical Card):**

> **Barcode Standard:** Code128 — chosen for its high data density, alphanumeric support, and
> wide scanner compatibility. Every patient receives a physical card printed on a standard
> ID card printer or thermal printer with: facility logo, patient name, hospital number,
> gender, date of birth, blood group, and a Code128 barcode encoding the hospital number.

```php
<?php
// app/Modules/Patient/Services/PatientCardService.php

namespace App\Modules\Patient\Services;

use App\Modules\Patient\Models\Patient;
use Barryvdh\DomPDF\Facade\Pdf;
use Picqer\Barcode\BarcodeGeneratorPNG;

class PatientCardService
{
    /**
     * Generate a printable patient card with Code128 barcode.
     * Card is CR80 standard size (85.6mm × 54mm) for ID card printers,
     * or thermal-printable for 80mm printers.
     */
    public function generateCard(Patient $patient): \Illuminate\Http\Response
    {
        $patient->load(['facility:id,name,logo_url,phone,address']);

        // Generate Code128 barcode image
        $generator = new BarcodeGeneratorPNG();
        $barcodeImage = base64_encode(
            $generator->getBarcode($patient->hospital_number, $generator::TYPE_CODE_128, 2, 50)
        );

        $pdf = Pdf::loadView('patient::card.patient-card', [
            'patient' => $patient,
            'barcodeImage' => $barcodeImage,
        ])
        ->setPaper([0, 0, 242.65, 153.01], 'landscape'); // CR80 card: 85.6mm × 54mm

        return $pdf->stream("patient-card-{$patient->hospital_number}.pdf");
    }
}
```

```bash
# Required package for Code128 barcode generation
composer require picqer/php-barcode-generator
```

**Payment Gateway:** Online payment integration (Paystack / Flutterwave) is **not in scope** for the current release. All payments are processed in-person at the billing desk (cash, POS terminal, bank transfer). Online payment is planned as a future feature and the invoice/payment architecture is designed to accommodate it when needed.

---

### 2.2 Digital Queue & Patient Flow

**Tasks:**
- Self-service kiosk check-in (barcode scan)
- Digital queue display screens
- Real-time queue status (via Laravel Broadcasting)
- Average wait time calculation
- Priority queue management
- SMS/WhatsApp queue notifications
- **Consultation fee payment gate** — returning patients auto-invoiced for consultation fee on check-in; queue entry created with `status=waiting_payment` in prepay mode
- **Payment-gated queue flow** — queue entry transitions from `waiting_payment` → `waiting` only after consultation fee invoice is paid (in prepay mode); in postpay mode, queue entry starts at `waiting` directly
- **Service-department queue entries** — when a doctor orders lab/radiology/pharmacy services, a new queue entry is created for the service department (e.g., Lab queue) with optional payment gating

**Nigerian Consultation Check-in Flow:**

```
PREPAY MODE:
  Check-in → Auto-Invoice (type=consultation) → Queue(waiting_payment)
          → Patient pays at billing → Queue(waiting) → Doctor calls

POSTPAY MODE:
  Check-in → Consultation fee added to patient balance
          → Queue(waiting) → Doctor calls

INSURANCE PATIENT:
  Check-in → Fee covered by HMO → Queue(waiting) → Doctor calls
```

**Database Migration:**
```php
<?php
// database/migrations/2026_02_07_create_queue_entries_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('queue_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained();
            $table->foreignId('department_id')->constrained();
            $table->string('queue_number', 20);
            $table->enum('priority', ['normal', 'urgent', 'vip', 'elderly', 'disabled'])->default('normal');
            $table->enum('status', ['waiting_payment', 'waiting', 'called', 'in_service', 'completed', 'no_show'])->default('waiting');
            $table->enum('payment_status', ['not_required', 'pending', 'paid', 'waived', 'insurance'])->default('not_required');
            $table->foreignId('invoice_id')->nullable()->constrained();
            $table->timestamp('check_in_time')->useCurrent();
            $table->timestamp('called_time')->nullable();
            $table->timestamp('service_start_time')->nullable();
            $table->timestamp('service_end_time')->nullable();
            $table->foreignId('served_by')->nullable()->constrained('users');
            $table->text('notes')->nullable();

            $table->index(['facility_id', 'department_id', 'status']);
        });

        Schema::create('queue_configs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('department_id')->constrained();
            $table->string('prefix', 10)->default('Q');
            $table->boolean('daily_reset')->default(true);
            $table->integer('avg_service_time_minutes')->default(15);
            $table->integer('max_queue_size')->default(100);
            $table->boolean('notification_enabled')->default(true);
            $table->timestamps();
        });
    }
};
```

**Broadcasting Event:**
```php
<?php
// app/Events/QueueUpdated.php

namespace App\Events;

use App\Models\QueueEntry;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class QueueUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public QueueEntry $queueEntry
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel("facility.{$this->queueEntry->facility_id}.queue"),
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'queue_entry' => $this->queueEntry->load(['patient:id,name', 'department:id,name']),
        ];
    }
}
```

**Output:**
- ✅ Paperless patient check-in
- ✅ Real-time queue visibility

---

### 2.3 Product & Inventory Management

**Tasks:**
- Product catalog (services, drugs, consumables)
- Product categories
- Inventory tracking (separate table)
- Low stock alerts
- Stock adjustments with audit

**Database Migrations:**
```php
<?php
// database/migrations/2026_02_07_create_products_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('name', 100);
            $table->foreignId('parent_id')->nullable()->constrained('product_categories');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('department_id')->constrained();
            $table->foreignId('category_id')->nullable()->constrained('product_categories');
            $table->string('name', 200);
            $table->string('code', 50)->nullable();
            $table->enum('product_type', ['service', 'drug', 'consumable', 'equipment']);
            $table->decimal('selling_price', 12, 2);
            $table->decimal('purchase_price', 12, 2)->nullable();
            $table->string('unit', 50)->nullable();
            $table->boolean('is_inventoried')->default(false);
            $table->integer('reorder_level')->default(10);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('pharmacy_outlets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('name', 100);
            $table->string('code', 20);
            $table->enum('outlet_type', ['store', 'dispensary']);
            $table->string('location', 200)->nullable();
            $table->boolean('is_24hr')->default(false);
            $table->boolean('can_receive_external')->default(true);
            $table->foreignId('head_pharmacist_id')->nullable()->constrained('users');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['facility_id', 'code']);
        });

        Schema::create('inventory', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('pharmacy_outlet_id')->constrained();
            $table->integer('quantity')->default(0);
            $table->string('batch_number', 100)->nullable();
            $table->date('expiry_date')->nullable();
            $table->integer('reorder_level')->default(10);
            $table->timestamps();

            $table->unique(['product_id', 'pharmacy_outlet_id', 'batch_number']);
        });

        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('product_id')->constrained();
            $table->enum('movement_type', [
                'purchase', 'sale', 'adjustment', 'transfer_out',
                'transfer_in', 'expired', 'return', 'dispense'
            ]);
            $table->integer('quantity');
            $table->foreignId('source_outlet_id')->nullable()->constrained('pharmacy_outlets');
            $table->foreignId('destination_outlet_id')->nullable()->constrained('pharmacy_outlets');
            $table->string('batch_number', 100)->nullable();
            $table->string('reference_type', 50)->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();

            $table->index(['facility_id', 'created_at']);
        });
    }
};
```

**Output:**
- ✅ Product catalog operational
- ✅ Inventory tracking with audit trail

---

### 2.4 Invoice & Billing System

**Tasks:**
- Invoice creation (walk-in, registered patient, auto-generated)
- Multi-item invoices with service tracking
- **Invoice types**: `registration`, `consultation`, `service`, `general`, `walk_in`
- **Payment mode configuration**: Prepay, Postpay, Hybrid per facility/department
- **Auto-invoice on doctor's order**: When a doctor orders lab/radiology/prescription, auto-generate a `service` invoice
- **Service payment gating**: In prepay mode, service departments check `invoice_items.service_status` before accepting work
- **Credit override**: Authorized staff can override prepay to allow service on credit
- Payment processing (cash, POS, transfer, insurance, credit)
- Receipt generation (PDF via DomPDF)
- Invoice status management (pending, partial, paid, waived, refunded)
- Daily revenue summary
- **Fee schedules**: Configurable registration/consultation/service fees per facility, department, and patient type
- **Billing settings**: Per-department payment mode overrides, credit limits, deposit requirements

**Database Migration:**
```php
<?php
// database/migrations/2026_02_07_create_invoices_table.php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('invoice_number', 50);
            $table->enum('invoice_type', ['registration', 'consultation', 'service', 'general', 'walk_in'])->default('general');
            $table->foreignId('patient_id')->nullable()->constrained();
            $table->string('patient_name', 150);
            $table->string('patient_phone', 20)->nullable();
            $table->foreignId('department_id')->nullable()->constrained();
            $table->foreignId('encounter_id')->nullable()->constrained();
            $table->decimal('subtotal', 15, 2);
            $table->decimal('discount_amount', 15, 2)->default(0);
            $table->decimal('discount_percentage', 5, 2)->default(0);
            $table->decimal('tax_amount', 15, 2)->default(0);
            $table->decimal('total_amount', 15, 2);
            $table->decimal('amount_paid', 15, 2)->default(0);
            $table->decimal('balance', 15, 2);
            $table->enum('payment_status', ['pending', 'partial', 'paid', 'refunded', 'waived'])->default('pending');
            $table->enum('payment_mode', ['prepay', 'postpay', 'insurance'])->default('prepay');
            $table->foreignId('insurance_partner_id')->nullable()->constrained();
            $table->decimal('insurance_amount', 15, 2)->default(0);
            $table->foreignId('credit_authorized_by')->nullable()->constrained('users');
            $table->string('credit_reason', 255)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['facility_id', 'invoice_number']);
            $table->index(['facility_id', 'invoice_type']);
            $table->index('payment_status');
            $table->index('payment_mode');
            $table->index('created_at');
        });

        Schema::create('invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained()->onDelete('cascade');
            $table->foreignId('product_id')->constrained();
            $table->string('product_name', 200);
            $table->integer('quantity');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('discount', 12, 2)->default(0);
            $table->decimal('total', 12, 2);
            $table->enum('service_status', [
                'pending_payment', 'paid', 'service_in_progress',
                'service_completed', 'waived', 'cancelled'
            ])->default('pending_payment');
            $table->foreignId('service_department_id')->nullable()->constrained('departments');
            $table->string('orderable_type', 50)->nullable(); // Polymorphic: LabOrder, Prescription, etc.
            $table->unsignedBigInteger('orderable_id')->nullable();
            $table->timestamps();

            $table->index('service_status');
            $table->index(['orderable_type', 'orderable_id']);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('invoice_id')->constrained();
            $table->decimal('amount', 15, 2);
            $table->enum('payment_method', ['cash', 'pos', 'transfer', 'insurance', 'credit']);
            $table->string('reference_number', 100)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('received_by')->constrained('users');
            $table->timestamps();
        });

        // Fee schedules — configurable fees per facility/department/patient type
        Schema::create('fee_schedules', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->string('name', 150);
            $table->enum('fee_type', ['registration', 'consultation', 'procedure', 'service', 'custom']);
            $table->foreignId('product_id')->constrained();
            $table->decimal('amount', 12, 2);
            $table->foreignId('department_id')->nullable()->constrained();
            $table->enum('patient_type', ['all', 'new', 'returning', 'insurance', 'self_pay', 'emergency'])->default('all');
            $table->foreignId('insurance_partner_id')->nullable()->constrained();
            $table->boolean('is_mandatory')->default(true);
            $table->boolean('is_active')->default(true);
            $table->date('effective_from')->nullable();
            $table->date('effective_to')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamps();

            $table->index(['facility_id', 'fee_type', 'patient_type']);
            $table->index(['facility_id', 'department_id', 'fee_type']);
        });

        // Per-department billing settings overrides
        Schema::create('billing_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facility_id')->constrained()->onDelete('cascade');
            $table->foreignId('department_id')->nullable()->constrained();
            $table->enum('payment_mode', ['prepay', 'postpay'])->default('prepay');
            $table->boolean('enforce_payment_before_service')->default(true);
            $table->boolean('allow_credit_override')->default(false);
            $table->decimal('credit_limit', 15, 2)->default(50000);
            $table->boolean('auto_generate_invoice')->default(true);
            $table->boolean('require_deposit')->default(false);
            $table->decimal('deposit_percentage', 5, 2)->default(0);
            $table->decimal('deposit_amount', 15, 2)->default(0);
            $table->integer('grace_period_hours')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['facility_id', 'department_id']);
        });
    }
};
```

**Service Payment Flow (Auto-Invoice on Doctor's Order):**
```php
<?php
// app/Modules/Billing/Actions/CreateServiceInvoiceAction.php
// Auto-invoked when a doctor places a lab order, prescription, or radiology order.

namespace App\Modules\Billing\Actions;

use App\Modules\Billing\Models\Invoice;
use App\Modules\Billing\Services\BillingSettingsResolver;
use App\Modules\Patient\Models\QueueEntry;
use Illuminate\Support\Facades\DB;

class CreateServiceInvoiceAction
{
    public function __construct(
        private BillingSettingsResolver $settingsResolver,
    ) {}

    /**
     * Create a service invoice when a doctor orders services.
     * In prepay mode: invoice must be paid before service dept accepts the work.
     * In postpay mode: invoice created with balance added to patient, service proceeds.
     */
    public function execute(array $data): Invoice
    {
        $facility = app('tenant');
        $settings = $this->settingsResolver->resolve(
            $facility->id,
            $data['service_department_id']
        );

        $paymentMode = $this->determinePaymentMode($data, $settings);

        return DB::transaction(function () use ($data, $paymentMode, $settings) {
            // 1. Create invoice
            $invoice = Invoice::create([
                'invoice_number' => $this->generateNumber(),
                'invoice_type' => 'service',
                'patient_id' => $data['patient_id'],
                'patient_name' => $data['patient_name'],
                'encounter_id' => $data['encounter_id'] ?? null,
                'department_id' => $data['service_department_id'],
                'payment_mode' => $paymentMode,
                'total_amount' => 0,
                'balance' => 0,
                'payment_status' => 'pending',
                'created_by' => auth()->id(),
            ]);

            $totalAmount = 0;

            // 2. Create invoice items linked to the source order
            foreach ($data['items'] as $item) {
                $invoice->items()->create([
                    ...$item,
                    'service_status' => $paymentMode === 'prepay'
                        ? 'pending_payment'
                        : 'service_in_progress',
                    'service_department_id' => $data['service_department_id'],
                    'orderable_type' => $data['orderable_type'] ?? null,
                    'orderable_id' => $data['orderable_id'] ?? null,
                ]);
                $totalAmount += $item['total'];
            }

            // 3. Update invoice totals
            $invoice->update([
                'subtotal' => $totalAmount,
                'total_amount' => $totalAmount,
                'balance' => $totalAmount,
            ]);

            // 4. Handle based on payment mode
            if ($paymentMode === 'postpay') {
                // Add to patient balance — service proceeds immediately
                $invoice->patient->increment('balance', $totalAmount);
            } elseif ($paymentMode === 'insurance') {
                // Route to insurance claim — service proceeds immediately
                $invoice->update(['payment_mode' => 'insurance']);
            }
            // prepay: patient must go to billing before service dept accepts

            // 5. Create queue entry for service department (if applicable)
            if ($settings->auto_generate_invoice) {
                QueueEntry::create([
                    'facility_id' => $invoice->facility_id,
                    'patient_id' => $invoice->patient_id,
                    'department_id' => $data['service_department_id'],
                    'queue_number' => $this->generateQueueNumber($data['service_department_id']),
                    'status' => $paymentMode === 'prepay' ? 'waiting_payment' : 'waiting',
                    'payment_status' => $paymentMode === 'prepay' ? 'pending' : 'not_required',
                    'invoice_id' => $invoice->id,
                ]);
            }

            return $invoice;
        });
    }

    private function determinePaymentMode(array $data, object $settings): string
    {
        // Insurance patients bypass payment gates
        if (!empty($data['insurance_partner_id'])) {
            return 'insurance';
        }

        // Emergency encounters bypass payment gates
        if (($data['encounter_type'] ?? null) === 'emergency') {
            return 'postpay';
        }

        return $settings->payment_mode;
    }
}
```

**Billing Settings Resolver (Priority Chain):**
```php
<?php
// app/Modules/Billing/Services/BillingSettingsResolver.php

namespace App\Modules\Billing\Services;

use App\Modules\Billing\Models\BillingSetting;
use App\Modules\Facility\Models\Facility;

class BillingSettingsResolver
{
    /**
     * Resolve billing settings for a given facility + department.
     * Priority: Department-specific → Facility-wide → Facility JSON settings → System default
     */
    public function resolve(int $facilityId, ?int $departmentId = null): object
    {
        // 1. Department-specific override
        if ($departmentId) {
            $deptSetting = BillingSetting::where('facility_id', $facilityId)
                ->where('department_id', $departmentId)
                ->where('is_active', true)
                ->first();
            if ($deptSetting) return $deptSetting;
        }

        // 2. Facility-wide billing_settings row
        $facilitySetting = BillingSetting::where('facility_id', $facilityId)
            ->whereNull('department_id')
            ->where('is_active', true)
            ->first();
        if ($facilitySetting) return $facilitySetting;

        // 3. Facility settings JSON
        $facility = Facility::find($facilityId);
        $billingJson = $facility->settings['billing'] ?? [];

        // 4. System defaults
        return (object) [
            'payment_mode' => $billingJson['payment_mode'] ?? 'prepay',
            'enforce_payment_before_service' => true,
            'allow_credit_override' => $billingJson['allow_credit_override'] ?? false,
            'credit_limit' => $billingJson['max_credit_balance'] ?? 50000,
            'auto_generate_invoice' => $billingJson['auto_generate_invoice_on_order'] ?? true,
            'require_deposit' => false,
            'deposit_percentage' => 0,
            'deposit_amount' => 0,
            'grace_period_hours' => 0,
        ];
    }
}
```

**Thermal Receipt & Invoice Print Service (80mm):**

> **Printing Rules:**
> - All invoices and payment receipts MUST be formatted for **thermal printers (80mm / 3-inch roll width)**
> - Payment receipts MUST print **two identical copies** on a single print job: **Patient Copy** and **Hospital Copy**, separated by a dashed cut line
> - Invoice printing is permitted for `billing_officer` role and above (level ≤ 7)
> - Receipt printing is permitted for `cashier` role and above (level ≤ 8)
> - Both print types support PDF download and direct thermal print via browser `window.print()`

```php
<?php
// app/Modules/Billing/Services/ReceiptService.php

namespace App\Modules\Billing\Services;

use App\Modules\Billing\Models\Invoice;
use App\Modules\Billing\Models\Payment;
use Barryvdh\DomPDF\Facade\Pdf;

class ReceiptService
{
    /**
     * Generate a thermal-sized invoice (80mm width).
     * Printable by: billing_officer and above.
     */
    public function generateInvoice(Invoice $invoice): \Illuminate\Http\Response
    {
        $invoice->load(['items.product', 'patient', 'facility', 'department', 'createdBy']);

        $pdf = Pdf::loadView('billing::invoices.thermal-invoice', [
            'invoice' => $invoice,
        ])
        ->setPaper([0, 0, 226.77, 'auto'], 'portrait');  // 80mm = 226.77pt width, auto height

        return $pdf->stream("invoice-{$invoice->invoice_number}.pdf");
    }

    /**
     * Generate a payment receipt — TWO identical copies (Patient Copy + Hospital Copy).
     * Both copies printed in a single 80mm thermal print job.
     * Printable by: cashier and above.
     */
    public function generateReceipt(Payment $payment): \Illuminate\Http\Response
    {
        $payment->load([
            'invoice.items.product',
            'invoice.patient',
            'invoice.facility',
            'receivedBy',
        ]);

        $pdf = Pdf::loadView('billing::receipts.thermal-receipt', [
            'payment' => $payment,
            'copies' => ['PATIENT COPY', 'HOSPITAL COPY'],  // Two identical copies
        ])
        ->setPaper([0, 0, 226.77, 'auto'], 'portrait');  // 80mm thermal width

        return $pdf->stream("receipt-{$payment->reference_number}.pdf");
    }
}
```

```php
<?php
// app/Modules/Billing/Controllers/ReceiptController.php

namespace App\Modules\Billing\Controllers;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Invoice;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Services\ReceiptService;

class ReceiptController extends Controller
{
    public function __construct(private ReceiptService $receiptService) {}

    /**
     * Print invoice — billing_officer and above.
     */
    public function printInvoice(Invoice $invoice)
    {
        abort_unless(
            auth()->user()->isAtLeast(Role::BILLING_OFFICER),
            403,
            'Only billing officers and above can print invoices.'
        );

        return $this->receiptService->generateInvoice($invoice);
    }

    /**
     * Print payment receipt (dual copy) — cashier and above.
     */
    public function printReceipt(Payment $payment)
    {
        abort_unless(
            auth()->user()->isAtLeast(Role::CASHIER),
            403,
            'Only cashiers and above can print receipts.'
        );

        return $this->receiptService->generateReceipt($payment);
    }
}
```

**Thermal Receipt Blade Template (80mm, dual-copy):**
```blade
{{-- resources/views/billing/receipts/thermal-receipt.blade.php --}}
{{-- 80mm thermal receipt — prints two identical copies in one job --}}

<style>
    @page { margin: 4mm; size: 80mm auto; }
    body { font-family: 'Courier New', monospace; font-size: 10px; width: 72mm; margin: 0 auto; }
    .receipt-copy { page-break-after: always; }
    .receipt-copy:last-child { page-break-after: avoid; }
    .divider { border-top: 1px dashed #000; margin: 4px 0; }
    .cut-line { text-align: center; font-size: 8px; margin: 8px 0; border-top: 2px dashed #000; padding-top: 4px; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .bold { font-weight: bold; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 1px 0; vertical-align: top; }
</style>

@foreach ($copies as $copyLabel)
<div class="receipt-copy">
    {{-- Header --}}
    <div class="text-center bold" style="font-size: 12px;">
        {{ $payment->invoice->facility->name }}
    </div>
    <div class="text-center" style="font-size: 8px;">
        {{ $payment->invoice->facility->address }}<br>
        Tel: {{ $payment->invoice->facility->phone }}
    </div>
    <div class="divider"></div>

    {{-- Copy Label --}}
    <div class="text-center bold">** {{ $copyLabel }} **</div>
    <div class="text-center">PAYMENT RECEIPT</div>
    <div class="divider"></div>

    {{-- Receipt Info --}}
    <table>
        <tr><td>Receipt #:</td><td class="text-right">{{ $payment->reference_number }}</td></tr>
        <tr><td>Invoice #:</td><td class="text-right">{{ $payment->invoice->invoice_number }}</td></tr>
        <tr><td>Date:</td><td class="text-right">{{ $payment->created_at->format('d/m/Y H:i') }}</td></tr>
        <tr><td>Patient:</td><td class="text-right">{{ $payment->invoice->patient_name }}</td></tr>
        <tr><td>Hosp. No:</td><td class="text-right">{{ $payment->invoice->patient?->hospital_number ?? 'Walk-in' }}</td></tr>
    </table>
    <div class="divider"></div>

    {{-- Items --}}
    <table>
        <tr class="bold"><td>Item</td><td class="text-right">Amt (₦)</td></tr>
        @foreach ($payment->invoice->items as $item)
        <tr>
            <td>{{ Str::limit($item->product_name, 24) }} x{{ $item->quantity }}</td>
            <td class="text-right">{{ number_format($item->total, 2) }}</td>
        </tr>
        @endforeach
    </table>
    <div class="divider"></div>

    {{-- Totals --}}
    <table>
        <tr><td>Subtotal:</td><td class="text-right">₦{{ number_format($payment->invoice->subtotal, 2) }}</td></tr>
        @if($payment->invoice->discount_amount > 0)
        <tr><td>Discount:</td><td class="text-right">-₦{{ number_format($payment->invoice->discount_amount, 2) }}</td></tr>
        @endif
        <tr class="bold"><td>Total:</td><td class="text-right">₦{{ number_format($payment->invoice->total_amount, 2) }}</td></tr>
        <tr class="bold"><td>Amount Paid:</td><td class="text-right">₦{{ number_format($payment->amount, 2) }}</td></tr>
        <tr><td>Method:</td><td class="text-right">{{ ucfirst($payment->payment_method) }}</td></tr>
        <tr><td>Balance:</td><td class="text-right">₦{{ number_format($payment->invoice->balance, 2) }}</td></tr>
    </table>
    <div class="divider"></div>

    {{-- Footer --}}
    <div class="text-center" style="font-size: 8px;">
        Cashier: {{ $payment->receivedBy->name }}<br>
        Thank you for choosing {{ $payment->invoice->facility->name }}
    </div>

    @if (!$loop->last)
        <div class="cut-line">✂ - - - - - - CUT HERE - - - - - - ✂</div>
    @endif
</div>
@endforeach
```

**Service Department Payment Check (used by Lab, Radiology, Pharmacy modules):**
```php
<?php
// app/Modules/Billing/Services/PaymentGateService.php

namespace App\Modules\Billing\Services;

use App\Modules\Billing\Models\InvoiceItem;

class PaymentGateService
{
    /**
     * Check if a service can proceed based on payment status.
     * Called by Lab, Radiology, Pharmacy before accepting/processing an order.
     *
     * @return bool True if service can proceed
     */
    public function canProceed(string $orderableType, int $orderableId): bool
    {
        $items = InvoiceItem::where('orderable_type', $orderableType)
            ->where('orderable_id', $orderableId)
            ->get();

        // No invoice item linked = no payment required (legacy or manual)
        if ($items->isEmpty()) return true;

        foreach ($items as $item) {
            // Service can proceed if item is paid, waived, or already in progress
            if (in_array($item->service_status, ['paid', 'waived', 'service_in_progress', 'service_completed'])) {
                continue;
            }
            // In postpay mode, pending_payment items can still proceed
            if ($item->invoice->payment_mode === 'postpay') {
                $item->update(['service_status' => 'service_in_progress']);
                continue;
            }
            // Prepay mode: item not paid yet → block
            return false;
        }

        return true;
    }

    /**
     * Get the reason why service is blocked (for UI display).
     */
    public function getBlockReason(string $orderableType, int $orderableId): ?string
    {
        $item = InvoiceItem::where('orderable_type', $orderableType)
            ->where('orderable_id', $orderableId)
            ->where('service_status', 'pending_payment')
            ->first();

        if (!$item) return null;

        return "Payment required: Invoice #{$item->invoice->invoice_number} — "
            . "₦" . number_format($item->invoice->balance, 2) . " outstanding";
    }
}
```

**Output:**
- ✅ Invoice generation working with type classification
- ✅ Auto-invoice on registration, consultation check-in, and doctor's orders
- ✅ Configurable prepay/postpay/hybrid payment modes
- ✅ Service payment gating — service departments check payment before proceeding
- ✅ Credit override with authorization audit trail
- ✅ Fee schedules — configurable per facility, department, and patient type
- ✅ Multiple payment methods supported
- ✅ Thermal printing (80mm) — invoices + dual-copy receipts (patient copy + hospital copy)
- ✅ Invoice print restricted to `billing_officer` and above
- ✅ Receipt print restricted to `cashier` and above

---

### 2.5 Insurance Partners

**Tasks:**
- Insurance partner management (NHIS, HMOs)
- Coverage percentage configuration
- Patient-insurance linking
- Insurance billing tracking

**Output:**
- ✅ Insurance partner management
- ✅ Claims tracking operational

---

### 2.6 Basic Reporting with Dashboards

**Tasks:**
- Daily revenue report
- Cashier collection report
- Outstanding invoices report
- Department revenue breakdown
- Inertia-powered dashboard with Chart.js

**Inertia Dashboard Page:**
```tsx
// resources/js/Pages/Dashboard/Index.tsx

import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Line, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    ArcElement, Title, Tooltip, Legend
);

interface DashboardProps {
    stats: {
        today_revenue: number;
        today_patients: number;
        pending_invoices: number;
        revenue_by_department: { name: string; total: number }[];
        revenue_trend: { date: string; total: number }[];
    };
}

export default function Dashboard({ stats }: DashboardProps) {
    const revenueChartData = {
        labels: stats.revenue_trend.map(r => r.date),
        datasets: [
            {
                label: 'Daily Revenue (₦)',
                data: stats.revenue_trend.map(r => r.total),
                borderColor: 'hsl(var(--primary))',
                backgroundColor: 'hsl(var(--primary) / 0.1)',
                fill: true,
            },
        ],
    };

    const departmentChartData = {
        labels: stats.revenue_by_department.map(d => d.name),
        datasets: [
            {
                data: stats.revenue_by_department.map(d => d.total),
                backgroundColor: [
                    'hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))',
                    'hsl(var(--chart-4))', 'hsl(var(--chart-5))',
                ],
            },
        ],
    };

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="py-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <StatCard
                        title="Today's Revenue"
                        value={`₦${stats.today_revenue.toLocaleString()}`}
                        icon="currency"
                    />
                    <StatCard
                        title="Patients Today"
                        value={stats.today_patients}
                        icon="users"
                    />
                    <StatCard
                        title="Pending Invoices"
                        value={stats.pending_invoices}
                        icon="invoice"
                    />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-card text-card-foreground p-6 rounded-lg shadow">
                        <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
                        <Line data={revenueChartData} />
                    </div>
                    <div className="bg-card text-card-foreground p-6 rounded-lg shadow">
                        <h3 className="text-lg font-semibold mb-4">Revenue by Department</h3>
                        <Doughnut data={departmentChartData} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

function StatCard({ title, value, icon }: { title: string; value: string | number; icon: string }) {
    return (
        <div className="bg-card text-card-foreground p-6 rounded-lg shadow">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
        </div>
    );
}
```

**Output:**
- ✅ Essential financial reports available
- ✅ Interactive dashboards with charts

---

## Phase 3 — Electronic Medical Records (EMR)

> **Goal:** Clinical documentation and workflow  
> **Duration:** 10-12 weeks
> **New in v3.0:** AI-powered clinical decision support, voice-to-text documentation

### 3.1 Encounter Management

**Tasks:**
- Patient encounter creation
- Encounter types (outpatient, inpatient, emergency)
- Encounter status tracking
- Queue management for OPD

**Output:**
- ✅ Encounter workflow operational

---

### 3.2-3.6 Clinical Modules

(See original PRD for detailed specifications - same business logic applies)

**Key Laravel Patterns:**

```php
<?php
// app/Modules/Clinical/Models/Encounter.php

namespace App\Modules\Clinical\Models;

use App\Shared\Traits\BelongsToFacility;
use App\Shared\Traits\HasUuid;
use App\Shared\Traits\Auditable;
use App\Modules\AI\Models\AIDiagnosticLog;
use App\Modules\Voice\Models\VoiceTranscription;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Laravel\Scout\Searchable;

class Encounter extends Model
{
    use BelongsToFacility, HasUuid, Auditable, Searchable;

    protected $fillable = [
        'facility_id', 'patient_id', 'encounter_number', 'encounter_type',
        'department_id', 'attending_doctor_id', 'chief_complaint',
        'status', 'admission_date', 'discharge_date', 'bed_id', 'created_by',
    ];

    protected $casts = [
        'admission_date' => 'datetime',
        'discharge_date' => 'datetime',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function vitalSigns(): HasMany
    {
        return $this->hasMany(VitalSign::class);
    }

    public function clinicalNotes(): HasMany
    {
        return $this->hasMany(ClinicalNote::class);
    }

    public function prescriptions(): HasMany
    {
        return $this->hasMany(Prescription::class);
    }

    public function labOrders(): HasMany
    {
        return $this->hasMany(LabOrder::class);
    }

    // ─── AI & Voice Relationships ─────────────────────

    public function aiDiagnosticLogs(): HasMany
    {
        return $this->hasMany(AIDiagnosticLog::class);
    }

    public function voiceTranscriptions(): HasMany
    {
        return $this->hasMany(VoiceTranscription::class);
    }
}
```

**Output:**
- ✅ Vital signs recording
- ✅ Clinical documentation (SOAP notes)
- ✅ E-prescribing workflow
- ✅ Laboratory workflow
- ✅ Radiology workflow

---

### 3.7 Voice-to-Text Engine

> **Goal:** Replace manual typing with voice dictation for all clinical free-text fields.
> Doctors and nurses speak naturally; the system transcribes, structures, and stores the text.
> Uses browser Web Speech API (webkitSpeechRecognition) as the primary offline method;
> OpenAI Whisper API provides high-accuracy transcription when internet is available.

**Integration Points:**
- SOAP notes (Subjective, Objective, Assessment, Plan — each section independently voice-enabled)
- Nursing notes and shift handover documentation
- Discharge summaries
- Prescription instructions / dosage notes
- Radiology report narratives
- Clinical encounter chief complaint
- Any free-text `<textarea>` in clinical modules

---

#### 3.7.1 React Voice Input Component

```tsx
// resources/js/Components/VoiceInput.tsx

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/Components/ui/button';
import { IconMicrophone, IconMicrophoneOff, IconLoader2 } from '@tabler/icons-react';
import axios from 'axios';

interface VoiceInputProps {
    value: string;
    onChange: (text: string) => void;
    placeholder?: string;
    rows?: number;
    /** Field context for AI post-processing (e.g., 'soap_subjective', 'nursing_note') */
    clinicalContext?: string;
    /** If true AND internet is available, uses server-side OpenAI Whisper API for higher accuracy.
     *  Falls back to browser Web Speech API (webkitSpeechRecognition) when offline. */
    useWhisper?: boolean;
    disabled?: boolean;
}

export default function VoiceInput({
    value,
    onChange,
    placeholder = 'Speak or type...',
    rows = 4,
    clinicalContext,
    useWhisper = false,
    disabled = false,
}: VoiceInputProps) {
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    // ─── Web Speech API (browser-native, works on LAN) ───────────
    const startWebSpeechAPI = useCallback(() => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            // Fallback to Whisper if browser doesn't support Web Speech API
            startWhisperRecording();
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-NG'; // Nigerian English

        let finalTranscript = value;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += (finalTranscript ? ' ' : '') + transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            onChange(finalTranscript + (interimTranscript ? ' ' + interimTranscript : ''));
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };

        recognition.onend = () => setIsListening(false);

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
    }, [value, onChange]);

    // ─── Whisper API (server-side, higher accuracy) ──────────────
    const startWhisperRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => chunksRef.current.push(e.data);

            mediaRecorder.onstop = async () => {
                setIsProcessing(true);
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const formData = new FormData();
                formData.append('audio', blob, 'recording.webm');
                if (clinicalContext) formData.append('context', clinicalContext);

                try {
                    const response = await axios.post('/api/v1/voice/transcribe', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' },
                    });
                    const transcribed = response.data.data.text;
                    onChange(value + (value ? ' ' : '') + transcribed);
                } catch (error) {
                    console.error('Whisper transcription failed:', error);
                } finally {
                    setIsProcessing(false);
                    stream.getTracks().forEach((t) => t.stop());
                }
            };

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsListening(true);
        } catch (err) {
            console.error('Microphone access denied:', err);
        }
    }, [value, onChange, clinicalContext]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        setIsListening(false);
    }, []);

    const toggleListening = () => {
        if (isListening) {
            stopListening();
        } else if (useWhisper) {
            startWhisperRecording();
        } else {
            startWebSpeechAPI();
        }
    };

    return (
        <div className="relative">
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                rows={rows}
                disabled={disabled}
                className="w-full rounded-md border border-input bg-background px-3 py-2 pr-12 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button
                type="button"
                variant={isListening ? 'destructive' : 'outline'}
                size="icon"
                onClick={toggleListening}
                disabled={disabled || isProcessing}
                className="absolute right-2 top-2"
                title={isListening ? 'Stop dictation' : 'Start voice dictation'}
            >
                {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : isListening ? (
                    <MicOff className="h-4 w-4" />
                ) : (
                    <Mic className="h-4 w-4" />
                )}
            </Button>
            {isListening && (
                <div className="mt-1 flex items-center gap-1 text-xs text-destructive">
                    <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-destructive" />
                    Listening...
                </div>
            )}
        </div>
    );
}
```

---

#### 3.7.2 Voice-Enabled SOAP Note Editor

```tsx
// resources/js/Pages/Clinical/Partials/SOAPNoteEditor.tsx

import { useForm, usePage } from '@inertiajs/react';
import VoiceInput from '@/Components/VoiceInput';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';

interface SOAPNoteEditorProps {
    encounterId: string;
    existingNote?: {
        subjective: string;
        objective: string;
        assessment: string;
        plan: string;
    };
}

export default function SOAPNoteEditor({ encounterId, existingNote }: SOAPNoteEditorProps) {
    const { features } = usePage<{ features: Record<string, boolean> }>().props;
    const voiceEnabled = features?.voice_to_text ?? false;

    const { data, setData, post, processing } = useForm({
        subjective: existingNote?.subjective ?? '',
        objective: existingNote?.objective ?? '',
        assessment: existingNote?.assessment ?? '',
        plan: existingNote?.plan ?? '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('encounters.soap-notes.store', encounterId));
    };

    const sections = [
        { key: 'subjective' as const, label: 'Subjective', context: 'soap_subjective', placeholder: 'Patient complaints, history of present illness...' },
        { key: 'objective' as const, label: 'Objective', context: 'soap_objective', placeholder: 'Physical examination findings, vital signs...' },
        { key: 'assessment' as const, label: 'Assessment', context: 'soap_assessment', placeholder: 'Diagnosis, differential diagnoses...' },
        { key: 'plan' as const, label: 'Plan', context: 'soap_plan', placeholder: 'Treatment plan, medications, follow-up...' },
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {sections.map(({ key, label, context, placeholder }) => (
                <Card key={key}>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">{label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {voiceEnabled ? (
                            <VoiceInput
                                value={data[key]}
                                onChange={(text) => setData(key, text)}
                                placeholder={placeholder}
                                clinicalContext={context}
                                rows={3}
                            />
                        ) : (
                            <textarea
                                value={data[key]}
                                onChange={(e) => setData(key, e.target.value)}
                                placeholder={placeholder}
                                rows={3}
                                className="w-full rounded-md border px-3 py-2 text-sm"
                            />
                        )}
                    </CardContent>
                </Card>
            ))}

            <Button type="submit" disabled={processing}>
                {processing ? 'Saving...' : 'Save SOAP Note'}
            </Button>
        </form>
    );
}
```

---

#### 3.7.3 Whisper Transcription Service (Server-Side)

```php
<?php
// app/Modules/Voice/Services/WhisperService.php

namespace App\Modules\Voice\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhisperService
{
    /**
     * Transcribe audio using OpenAI Whisper API.
     *
     * Requires internet connectivity. The frontend uses browser Web Speech API
     * (webkitSpeechRecognition) as an offline fallback when internet is unavailable.
     * This server-side service provides higher accuracy transcription via OpenAI.
     */
    public function transcribe(UploadedFile $audioFile, ?string $context = null): string
    {
        return $this->transcribeWithOpenAI($audioFile, $context);
    }

    /**
     * OpenAI Whisper API — requires internet, high accuracy.
     */
    private function transcribeWithOpenAI(UploadedFile $audioFile, ?string $context): string
    {
        $response = Http::withToken(config('ihms.ai.openai_api_key'))
            ->attach('file', fopen($audioFile->getRealPath(), 'r'), $audioFile->getClientOriginalName())
            ->post('https://api.openai.com/v1/audio/transcriptions', [
                'model' => 'whisper-1',
                'language' => 'en',
                'prompt' => $context
                    ? "Medical transcription context: {$context}. Use proper medical terminology."
                    : 'Medical transcription. Use proper medical terminology.',
                'response_format' => 'text',
            ]);

        if ($response->failed()) {
            Log::error('Whisper API transcription failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            throw new \RuntimeException('Voice transcription failed. Please check internet connectivity or use browser dictation.');
        }

        return trim($response->body());
    }
}
```

---

#### 3.7.4 Transcription Controller

```php
<?php
// app/Modules/Voice/Controllers/TranscriptionController.php

namespace App\Modules\Voice\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Voice\Services\WhisperService;
use App\Modules\Voice\Models\VoiceTranscription;
use App\Shared\Traits\ApiResponses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Pennant\Feature;

class TranscriptionController extends Controller
{
    use ApiResponses;

    public function __construct(private WhisperService $whisperService) {}

    /**
     * POST /api/v1/voice/transcribe
     * Accepts audio file, returns transcribed text.
     */
    public function transcribe(Request $request): JsonResponse
    {
        // Check feature flag
        if (! Feature::active('voice-to-text')) {
            return $this->error('Voice-to-text is not enabled for this facility.', 'FEATURE_DISABLED', 403);
        }

        $request->validate([
            'audio' => 'required|file|mimes:webm,wav,mp3,ogg,m4a|max:25600', // 25MB max
            'context' => 'nullable|string|max:100',
            'encounter_id' => 'nullable|exists:encounters,id',
        ]);

        $text = $this->whisperService->transcribe(
            $request->file('audio'),
            $request->input('context'),
        );

        // Log transcription for audit trail
        VoiceTranscription::create([
            'facility_id' => auth()->user()->facility_id,
            'user_id' => auth()->id(),
            'encounter_id' => $request->input('encounter_id'),
            'context' => $request->input('context'),
            'transcribed_text' => $text,
            'audio_duration_seconds' => null, // calculated async if needed
            'provider' => config('ihms.voice.provider', 'local'),
        ]);

        return $this->success(['text' => $text]);
    }
}
```

---

#### 3.7.5 Voice Transcription Model & Migration

```php
<?php
// app/Modules/Voice/Models/VoiceTranscription.php

namespace App\Modules\Voice\Models;

use App\Shared\Traits\BelongsToFacility;
use App\Shared\Traits\HasUuid;
use Illuminate\Database\Eloquent\Model;

class VoiceTranscription extends Model
{
    use BelongsToFacility, HasUuid;

    protected $fillable = [
        'facility_id', 'user_id', 'encounter_id',
        'context', 'transcribed_text', 'audio_duration_seconds', 'provider',
    ];
}
```

```php
<?php
// database/migrations/xxxx_xx_xx_create_voice_transcriptions_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('voice_transcriptions', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('encounter_id')->nullable()->constrained()->nullOnDelete();
            $table->string('context', 100)->nullable(); // e.g., 'soap_subjective', 'nursing_note'
            $table->text('transcribed_text');
            $table->unsignedInteger('audio_duration_seconds')->nullable();
            $table->string('provider', 20); // 'local', 'openai'
            $table->timestamps();

            $table->index(['facility_id', 'user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('voice_transcriptions');
    }
};
```

---

#### 3.7.6 Voice Module Routes

```php
<?php
// app/Modules/Voice/routes.php

use App\Modules\Voice\Controllers\TranscriptionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->prefix('api/v1/voice')->group(function () {
    Route::post('/transcribe', [TranscriptionController::class, 'transcribe'])
        ->name('voice.transcribe');
});
```

---

#### 3.7.7 Voice Configuration

```php
<?php
// config/ihms.php (voice section — merge into existing ihms config)

return [
    // ... existing config ...

    'voice' => [
        'provider' => 'openai',                               // OpenAI Whisper API only (requires internet)
        // Browser Web Speech API (webkitSpeechRecognition) is used as offline fallback on the frontend
    ],
];
```

**Output:**
- ✅ Voice-to-text input component for all clinical text fields
- ✅ Web Speech API (webkitSpeechRecognition) for browser-native offline transcription (no internet)
- ✅ OpenAI Whisper API for high-accuracy server-side transcription (requires internet)
- ✅ Automatic fallback: Whisper API when online, Web Speech API when offline
- ✅ Voice-enabled SOAP note editor with per-section dictation
- ✅ Full audit trail of all voice transcriptions
- ✅ Feature-flagged per facility via Laravel Pennant

---

### 3.8 ICD-11 Classification Engine

> **Goal:** Replace legacy ICD-10 coding with WHO ICD-11 — the latest international classification
> standard, designed for digital health. ICD-11 is multi-axial, URI-based, and programmer-centric
> with a full REST API, embeddable coding tool, and on-premise Docker deployment.
>
> **Why ICD-11 over ICD-10:**
> - **URI-based entities** — every disease/condition has a unique Foundation URI (stable, linkable)
> - **Multi-axial coding** — postcoordination allows adding detail (severity, anatomy, causality) without creating new codes
> - **REST API** — full HTTP-based API with JSON-LD responses (vs. static lookup tables for ICD-10)
> - **Embedded Coding Tool (ECT)** — WHO official JavaScript widget with search, suggestions, and postcoordination UI
> - **Local deployment** — Docker container runs on-premise with no internet dependency after setup
> - **Foundation + Linearization** — Foundation has the full multidimensional entity graph; MMS linearization provides mutually exclusive codes for mortality/morbidity statistics
>
> **On-Premise:** Deploy ICD-API as Docker container (port 7780, ~512MB RAM). No authentication needed locally.  
> **Cloud Fallback:** WHO ICD-11 API at `https://id.who.int` with OAuth 2.0 (requires internet).

---

#### 3.8.1 ICD-11 Service (Backend API Client)

```php
<?php
// app/Modules/ICD/Services/ICD11Service.php

namespace App\Modules\ICD\Services;

use App\Modules\ICD\DTOs\ICD11Entity;
use App\Modules\ICD\DTOs\ICD11SearchResult;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ICD11Service
{
    private string $baseUrl;
    private bool $isSecured;
    private string $apiVersion = 'v2';

    public function __construct()
    {
        $this->baseUrl = rtrim(config('ihms.icd11.api_url', 'http://127.0.0.1:7780'), '/');
        $this->isSecured = config('ihms.icd11.secured', false);
    }

    /**
     * Search ICD-11 MMS linearization for a given query.
     * Used by the backend for validation and AI integration.
     *
     * @param string $query  The search term (e.g., "malaria", "fever", "diabetes")
     * @param int    $limit  Max results to return
     * @return ICD11SearchResult[]
     */
    public function search(string $query, int $limit = 10): array
    {
        $cacheKey = "icd11:search:" . md5("{$query}:{$limit}");

        return Cache::remember($cacheKey, now()->addHours(24), function () use ($query, $limit) {
            $response = $this->request()
                ->get("{$this->baseUrl}/icd/release/11/2024-01/mms/search", [
                    'q' => $query,
                    'subtreeFilterUsesFoundationDescendants' => false,
                    'includeKeywordResult' => true,
                    'useFlexisearch' => true,
                    'flatResults' => true,
                    'highlightingEnabled' => false,
                ]);

            if ($response->failed()) {
                Log::error('ICD-11 search failed', ['query' => $query, 'status' => $response->status()]);
                return [];
            }

            $data = $response->json();
            $results = [];

            foreach (array_slice($data['destinationEntities'] ?? [], 0, $limit) as $entity) {
                $results[] = new ICD11SearchResult(
                    title: strip_tags($entity['title'] ?? ''),
                    theCode: $entity['theCode'] ?? '',
                    score: $entity['score'] ?? 0,
                    linearizationUri: $this->toLocalUri($entity['id'] ?? ''),
                    foundationUri: $this->toLocalUri($entity['stemId'] ?? $entity['id'] ?? ''),
                    chapter: $entity['chapter'] ?? '',
                );
            }

            return $results;
        });
    }

    /**
     * Get a specific ICD-11 entity by its Foundation URI or code.
     */
    public function getEntity(string $uriOrCode): ?ICD11Entity
    {
        $cacheKey = "icd11:entity:" . md5($uriOrCode);

        return Cache::remember($cacheKey, now()->addHours(24), function () use ($uriOrCode) {
            // If it looks like a code, search for it first
            $uri = str_starts_with($uriOrCode, 'http')
                ? $uriOrCode
                : "{$this->baseUrl}/icd/release/11/2024-01/mms/codeinfo/{$uriOrCode}";

            if (!str_starts_with($uriOrCode, 'http')) {
                // Code lookup endpoint
                $response = $this->request()->get($uri);

                if ($response->failed()) {
                    return null;
                }

                $stemUri = $response->json('stemId') ?? $response->json('id');
                if (!$stemUri) return null;
                $uri = $this->toLocalUri($stemUri);
            }

            // Entity detail endpoint
            $localUri = $this->toLocalUri($uri);
            $response = $this->request()
                ->withHeaders(['Accept' => 'application/json'])
                ->get($localUri);

            if ($response->failed()) {
                return null;
            }

            $data = $response->json();

            return new ICD11Entity(
                foundationUri: $data['@id'] ?? $uri,
                code: $data['code'] ?? $data['codeRange'] ?? '',
                title: is_array($data['title'] ?? null)
                    ? ($data['title']['@value'] ?? '')
                    : ($data['title'] ?? ''),
                definition: is_array($data['definition'] ?? null)
                    ? ($data['definition']['@value'] ?? '')
                    : ($data['definition'] ?? null),
                parent: is_array($data['parent'] ?? null)
                    ? ($data['parent'][0] ?? null)
                    : ($data['parent'] ?? null),
                classKind: $data['classKind'] ?? 'category',
                blockId: $data['blockId'] ?? null,
                codingNote: is_array($data['codingNote'] ?? null)
                    ? ($data['codingNote']['@value'] ?? null)
                    : ($data['codingNote'] ?? null),
                exclusions: $this->extractTerms($data['exclusion'] ?? []),
                inclusions: $this->extractTerms($data['inclusion'] ?? []),
                browserUrl: $data['browserUrl'] ?? null,
            );
        });
    }

    /**
     * Validate that a given ICD-11 code is a real, active code in MMS.
     */
    public function validateCode(string $code): bool
    {
        return $this->getEntity($code) !== null;
    }

    /**
     * Get OAuth2 token for cloud-hosted API access.
     * Used only when ihms.icd11.secured = true.
     */
    private function getAccessToken(): string
    {
        return Cache::remember('icd11:oauth_token', now()->addMinutes(55), function () {
            $response = Http::asForm()->post('https://icdaccessmanagement.who.int/connect/token', [
                'client_id' => config('ihms.icd11.client_id'),
                'client_secret' => config('ihms.icd11.client_secret'),
                'scope' => 'icdapi_access',
                'grant_type' => 'client_credentials',
            ]);

            if ($response->failed()) {
                throw new \RuntimeException('ICD-11 OAuth authentication failed.');
            }

            return $response->json('access_token');
        });
    }

    /**
     * Build an HTTP request with appropriate headers.
     */
    private function request(): \Illuminate\Http\Client\PendingRequest
    {
        $request = Http::timeout(10)
            ->withHeaders([
                'Accept' => 'application/json',
                'Accept-Language' => 'en',
                'API-Version' => $this->apiVersion,
            ]);

        if ($this->isSecured) {
            $request->withToken($this->getAccessToken());
        }

        return $request;
    }

    /**
     * Convert canonical WHO URIs to local API URIs when running on-premise.
     */
    private function toLocalUri(string $uri): string
    {
        if (!$this->isSecured && str_starts_with($uri, 'http://id.who.int/')) {
            return str_replace('http://id.who.int/', $this->baseUrl . '/', $uri);
        }
        return $uri;
    }

    /**
     * Extract term labels from ICD-11 inclusion/exclusion arrays.
     */
    private function extractTerms(array $items): array
    {
        return array_map(function ($item) {
            if (is_array($item)) {
                return $item['label']['@value'] ?? $item['@value'] ?? (string) $item;
            }
            return (string) $item;
        }, $items);
    }
}
```

---

#### 3.8.2 ICD-11 Data Transfer Objects

```php
<?php
// app/Modules/ICD/DTOs/ICD11SearchResult.php

namespace App\Modules\ICD\DTOs;

class ICD11SearchResult
{
    public function __construct(
        public readonly string $title,
        public readonly string $theCode,
        public readonly float $score,
        public readonly string $linearizationUri,
        public readonly string $foundationUri,
        public readonly string $chapter,
    ) {}

    public function toArray(): array
    {
        return [
            'title' => $this->title,
            'code' => $this->theCode,
            'score' => $this->score,
            'linearization_uri' => $this->linearizationUri,
            'foundation_uri' => $this->foundationUri,
            'chapter' => $this->chapter,
        ];
    }
}
```

```php
<?php
// app/Modules/ICD/DTOs/ICD11Entity.php

namespace App\Modules\ICD\DTOs;

class ICD11Entity
{
    public function __construct(
        public readonly string $foundationUri,
        public readonly string $code,
        public readonly string $title,
        public readonly ?string $definition,
        public readonly ?string $parent,
        public readonly string $classKind,
        public readonly ?string $blockId,
        public readonly ?string $codingNote,
        public readonly array $exclusions,
        public readonly array $inclusions,
        public readonly ?string $browserUrl,
    ) {}

    public function toArray(): array
    {
        return [
            'foundation_uri' => $this->foundationUri,
            'code' => $this->code,
            'title' => $this->title,
            'definition' => $this->definition,
            'class_kind' => $this->classKind,
            'coding_note' => $this->codingNote,
            'exclusions' => $this->exclusions,
            'inclusions' => $this->inclusions,
            'browser_url' => $this->browserUrl,
        ];
    }
}
```

---

#### 3.8.3 ICD-11 Controller

```php
<?php
// app/Modules/ICD/Controllers/ICD11Controller.php

namespace App\Modules\ICD\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\ICD\Services\ICD11Service;
use App\Shared\Traits\ApiResponses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ICD11Controller extends Controller
{
    use ApiResponses;

    public function __construct(private ICD11Service $icd11Service) {}

    /**
     * GET /api/v1/icd11/search?q=malaria&limit=10
     *
     * Search ICD-11 codes. Used as backend for the ECT widget
     * and for server-side validation/lookup.
     */
    public function search(Request $request): JsonResponse
    {
        $request->validate([
            'q' => 'required|string|min:2|max:200',
            'limit' => 'nullable|integer|min:1|max:50',
        ]);

        $results = $this->icd11Service->search(
            $request->input('q'),
            $request->integer('limit', 10),
        );

        return $this->success(
            array_map(fn ($r) => $r->toArray(), $results)
        );
    }

    /**
     * GET /api/v1/icd11/entity/{code}
     *
     * Get detailed ICD-11 entity by code or Foundation URI.
     */
    public function entity(string $code): JsonResponse
    {
        $entity = $this->icd11Service->getEntity($code);

        if (!$entity) {
            return $this->error('ICD-11 code not found.', 'NOT_FOUND', 404);
        }

        return $this->success($entity->toArray());
    }

    /**
     * POST /api/v1/icd11/validate
     *
     * Validate one or more ICD-11 codes.
     * Used before saving encounters to ensure diagnosis codes are valid.
     */
    public function validate(Request $request): JsonResponse
    {
        $request->validate([
            'codes' => 'required|array|min:1|max:20',
            'codes.*' => 'required|string|max:30',
        ]);

        $results = [];
        foreach ($request->input('codes') as $code) {
            $entity = $this->icd11Service->getEntity($code);
            $results[$code] = [
                'valid' => $entity !== null,
                'title' => $entity?->title,
                'foundation_uri' => $entity?->foundationUri,
            ];
        }

        return $this->success($results);
    }

    /**
     * GET /api/v1/icd11/token
     *
     * Proxy endpoint for the ECT widget to get an OAuth token
     * when using the cloud-hosted API. Returns token for the frontend ECT widget.
     * Only used when ihms.icd11.secured = true.
     */
    public function token(): JsonResponse
    {
        if (!config('ihms.icd11.secured', false)) {
            return $this->error('Token not required for local deployment.', 'NOT_REQUIRED', 400);
        }

        $token = \Illuminate\Support\Facades\Cache::remember(
            'icd11:oauth_token',
            now()->addMinutes(55),
            function () {
                $response = \Illuminate\Support\Facades\Http::asForm()
                    ->post('https://icdaccessmanagement.who.int/connect/token', [
                        'client_id' => config('ihms.icd11.client_id'),
                        'client_secret' => config('ihms.icd11.client_secret'),
                        'scope' => 'icdapi_access',
                        'grant_type' => 'client_credentials',
                    ]);

                return $response->json('access_token', '');
            }
        );

        return $this->success(['token' => $token]);
    }
}
```

---

#### 3.8.4 ICD-11 Local Cache Model & Migration

> Cache frequently accessed ICD-11 codes locally to reduce Docker container calls
> and enable fast lookups even when the container is restarting.

```php
<?php
// app/Modules/ICD/Models/ICD11Code.php

namespace App\Modules\ICD\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Scout\Searchable;

class ICD11Code extends Model
{
    use Searchable;

    protected $table = 'icd11_codes_cache';

    protected $fillable = [
        'code', 'title', 'definition', 'foundation_uri',
        'linearization_uri', 'chapter', 'class_kind',
    ];

    /**
     * Searchable via Meilisearch for fast local fuzzy search.
     */
    public function toSearchableArray(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'title' => $this->title,
            'definition' => $this->definition ?? '',
            'chapter' => $this->chapter,
        ];
    }
}
```

```php
<?php
// database/migrations/xxxx_xx_xx_create_icd11_codes_cache_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Local cache of ICD-11 codes for fast Meilisearch-powered lookups.
        // Populated by the icd11:sync Artisan command from the ICD-11 API container.
        Schema::create('icd11_codes_cache', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->index();                 // e.g., '1C62.1', 'BA00'
            $table->string('title', 500);                         // e.g., 'Plasmodium falciparum malaria'
            $table->text('definition')->nullable();
            $table->string('foundation_uri', 500)->unique();     // e.g., 'http://id.who.int/icd/entity/257068234'
            $table->string('linearization_uri', 500)->nullable();
            $table->string('chapter', 10)->nullable();           // e.g., '01', '21'
            $table->string('class_kind', 30)->default('category'); // 'category', 'block', 'chapter'
            $table->timestamps();

            $table->fullText(['title', 'code']); // MySQL/MariaDB full-text fallback
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('icd11_codes_cache');
    }
};
```

---

#### 3.8.5 ICD-11 Sync Command

```php
<?php
// app/Modules/ICD/Commands/SyncICD11Codes.php

namespace App\Modules\ICD\Commands;

use App\Modules\ICD\Models\ICD11Code;
use App\Modules\ICD\Services\ICD11Service;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class SyncICD11Codes extends Command
{
    protected $signature = 'icd11:sync {--chapters=* : Specific chapters to sync (default: all)}';
    protected $description = 'Sync ICD-11 codes from the local API container to the database cache';

    public function handle(ICD11Service $icd11Service): int
    {
        $baseUrl = config('ihms.icd11.api_url', 'http://127.0.0.1:7780');
        $this->info('Syncing ICD-11 codes from: ' . $baseUrl);

        // Get the MMS linearization root to walk the hierarchy
        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'API-Version' => 'v2',
            'Accept-Language' => 'en',
        ])->get("{$baseUrl}/icd/release/11/2024-01/mms");

        if ($response->failed()) {
            $this->error('Failed to connect to ICD-11 API. Is the Docker container running?');
            return 1;
        }

        $root = $response->json();
        $chapters = $root['child'] ?? [];
        $this->info('Found ' . count($chapters) . ' chapters.');

        $bar = $this->output->createProgressBar(count($chapters));
        $synced = 0;

        foreach ($chapters as $chapterUri) {
            $localUri = str_replace('http://id.who.int/', "{$baseUrl}/", $chapterUri);
            $synced += $this->syncEntity($localUri, $baseUrl, 0, maxDepth: 3);
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("Synced {$synced} ICD-11 codes to local cache.");
        $this->info('Run `php artisan scout:import "App\\Modules\\ICD\\Models\\ICD11Code"` to index in Meilisearch.');

        return 0;
    }

    private function syncEntity(string $uri, string $baseUrl, int $depth, int $maxDepth): int
    {
        if ($depth > $maxDepth) return 0;

        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'API-Version' => 'v2',
            'Accept-Language' => 'en',
        ])->get($uri);

        if ($response->failed()) return 0;

        $data = $response->json();
        $count = 0;

        $code = $data['code'] ?? $data['codeRange'] ?? '';
        $title = is_array($data['title'] ?? null)
            ? ($data['title']['@value'] ?? '')
            : ($data['title'] ?? '');

        if ($code && $title) {
            ICD11Code::updateOrCreate(
                ['foundation_uri' => $data['@id'] ?? $uri],
                [
                    'code' => $code,
                    'title' => $title,
                    'definition' => is_array($data['definition'] ?? null)
                        ? ($data['definition']['@value'] ?? null)
                        : ($data['definition'] ?? null),
                    'linearization_uri' => $uri,
                    'chapter' => substr($code, 0, 2),
                    'class_kind' => $data['classKind'] ?? 'category',
                ]
            );
            $count++;
        }

        // Recurse into children
        foreach ($data['child'] ?? [] as $childUri) {
            $localChild = str_replace('http://id.who.int/', "{$baseUrl}/", $childUri);
            $count += $this->syncEntity($localChild, $baseUrl, $depth + 1, $maxDepth);
        }

        return $count;
    }
}
```

---

#### 3.8.6 ICD-11 React Embedded Coding Tool Component

> Uses the WHO official `@whoicd/icd11ect` npm package for inline ICD-11 search and selection.
> Points to on-premise Docker container by default (no internet needed).

```tsx
// resources/js/Components/ICD11CodingTool.tsx

import { useEffect, useRef, useCallback, useState } from 'react';
import * as ECT from '@whoicd/icd11ect';
import '@whoicd/icd11ect/style.css';
import { Badge } from '@/Components/ui/badge';
import { IconX } from '@tabler/icons-react';

interface ICD11Selection {
    code: string;
    title: string;
    selectedText: string;
    foundationUri: string;
    linearizationUri: string;
}

interface ICD11CodingToolProps {
    /** Unique identifier for this instance of the coding tool */
    instanceId?: string;
    /** Callback when a code is selected */
    onSelect: (selection: ICD11Selection) => void;
    /** Currently selected codes (for display) */
    selectedCodes?: ICD11Selection[];
    /** Callback to remove a selected code */
    onRemove?: (code: string) => void;
    /** API URL — defaults to on-premise Docker container */
    apiUrl?: string;
    /** Whether API requires OAuth (cloud mode) */
    secured?: boolean;
    /** Placeholder text in the search input */
    placeholder?: string;
    /** Show in popup/suggester mode vs full-page */
    popupMode?: boolean;
    /** Max height of the search results area */
    height?: string;
}

export default function ICD11CodingTool({
    instanceId = '1',
    onSelect,
    selectedCodes = [],
    onRemove,
    apiUrl,
    secured = false,
    placeholder = 'Search ICD-11 diagnosis (e.g., malaria, diabetes, fracture)...',
    popupMode = true,
    height = '400px',
}: ICD11CodingToolProps) {
    const configuredRef = useRef(false);
    const [isReady, setIsReady] = useState(false);

    // Determine API URL from props or env
    const resolvedApiUrl = apiUrl
        || (import.meta.env.VITE_ICD11_API_URL as string)
        || 'http://localhost:7780';

    useEffect(() => {
        if (configuredRef.current) return;
        configuredRef.current = true;

        const settings: Record<string, any> = {
            apiServerUrl: resolvedApiUrl,
            apiSecured: secured,
            autoBind: false, // Manual binding for React lifecycle
            language: 'en',
            icdLinearization: 'mms',
            popupMode,
            height,
            wordsAvailable: true,
            chaptersAvailable: true,
            flexisearchAvailable: true,
            searchByCodeOrURI: true,
            enableKeyboard: true,
        };

        const callbacks: Record<string, any> = {
            selectedEntityFunction: (selectedEntity: any) => {
                onSelect({
                    code: selectedEntity.code || '',
                    title: selectedEntity.title || '',
                    selectedText: selectedEntity.selectedText || selectedEntity.title || '',
                    foundationUri: selectedEntity.foundationUri || '',
                    linearizationUri: selectedEntity.linearizationUri || '',
                });
                // Clear search after selection
                ECT.Handler.clear(instanceId);
            },
        };

        // If secured (cloud), provide token callback
        if (secured) {
            callbacks.getNewTokenFunction = async () => {
                try {
                    const response = await fetch('/api/v1/icd11/token');
                    const result = await response.json();
                    return result.data.token;
                } catch (e) {
                    console.error('Failed to get ICD-11 token:', e);
                    return '';
                }
            };
        }

        ECT.Handler.configure(settings, callbacks);
        setIsReady(true);
    }, []);

    // Manual binding after React component mounts
    useEffect(() => {
        if (isReady) {
            ECT.Handler.bind(instanceId);
        }
    }, [isReady, instanceId]);

    return (
        <div className="space-y-2">
            <div className="relative">
                <input
                    type="text"
                    className="ctw-input w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    autoComplete="off"
                    data-ctw-ino={instanceId}
                    placeholder={placeholder}
                />
                <div
                    className="ctw-window"
                    data-ctw-ino={instanceId}
                    style={{ zIndex: 50 }}
                />
            </div>

            {/* Selected Codes Display */}
            {selectedCodes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {selectedCodes.map((selection) => (
                        <Badge
                            key={selection.code}
                            variant="secondary"
                            className="flex items-center gap-1 px-2 py-1"
                        >
                            <span className="font-mono text-xs font-semibold">{selection.code}</span>
                            <span className="text-xs">{selection.title}</span>
                            {onRemove && (
                                <button
                                    type="button"
                                    onClick={() => onRemove(selection.code)}
                                    className="ml-1 rounded-full p-0.5 hover:bg-muted"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            )}
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
}
```

---

#### 3.8.7 ICD-11 Diagnosis Selector (Encounter Integration)

> Used in the encounter workflow for selecting primary and secondary diagnoses.

```tsx
// resources/js/Pages/Clinical/Partials/DiagnosisSelector.tsx

import { useState } from 'react';
import ICD11CodingTool from '@/Components/ICD11CodingTool';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { IconStethoscope } from '@tabler/icons-react';

interface DiagnosisEntry {
    code: string;
    title: string;
    selectedText: string;
    foundationUri: string;
    linearizationUri: string;
    isPrimary: boolean;
}

interface DiagnosisSelectorProps {
    value: DiagnosisEntry[];
    onChange: (diagnoses: DiagnosisEntry[]) => void;
}

export default function DiagnosisSelector({ value, onChange }: DiagnosisSelectorProps) {
    const handleSelect = (selection: {
        code: string;
        title: string;
        selectedText: string;
        foundationUri: string;
        linearizationUri: string;
    }) => {
        // Don't add duplicate codes
        if (value.some((d) => d.code === selection.code)) return;

        const isFirst = value.length === 0;
        onChange([
            ...value,
            {
                ...selection,
                isPrimary: isFirst, // First diagnosis is primary by default
            },
        ]);
    };

    const handleRemove = (code: string) => {
        const updated = value.filter((d) => d.code !== code);
        // If we removed the primary, make the first remaining one primary
        if (updated.length > 0 && !updated.some((d) => d.isPrimary)) {
            updated[0].isPrimary = true;
        }
        onChange(updated);
    };

    const togglePrimary = (code: string) => {
        onChange(
            value.map((d) => ({
                ...d,
                isPrimary: d.code === code,
            }))
        );
    };

    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <Stethoscope className="h-4 w-4" />
                    Diagnosis (ICD-11)
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <ICD11CodingTool
                    instanceId="diagnosis"
                    onSelect={handleSelect}
                    selectedCodes={value}
                    onRemove={handleRemove}
                    popupMode={true}
                    placeholder="Search ICD-11: type condition name or code..."
                />

                {/* Primary/Secondary toggle */}
                {value.length > 1 && (
                    <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">
                            Click to set primary diagnosis:
                        </p>
                        {value.map((dx) => (
                            <button
                                key={dx.code}
                                type="button"
                                onClick={() => togglePrimary(dx.code)}
                                className={`block w-full rounded px-3 py-1.5 text-left text-sm ${
                                    dx.isPrimary
                                        ? 'bg-primary/10 font-medium text-primary'
                                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                }`}
                            >
                                <span className="font-mono text-xs">{dx.code}</span>{' '}
                                {dx.title}
                                {dx.isPrimary && (
                                    <span className="ml-2 text-xs font-semibold text-primary">
                                        PRIMARY
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
```

---

#### 3.8.8 ICD-11 Module Routes

```php
<?php
// app/Modules/ICD/routes.php

use App\Modules\ICD\Controllers\ICD11Controller;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->prefix('api/v1/icd11')->group(function () {
    Route::get('/search', [ICD11Controller::class, 'search'])
        ->name('icd11.search');

    Route::get('/entity/{code}', [ICD11Controller::class, 'entity'])
        ->where('code', '[A-Za-z0-9._-]+')
        ->name('icd11.entity');

    Route::post('/validate', [ICD11Controller::class, 'validate'])
        ->name('icd11.validate');

    Route::get('/token', [ICD11Controller::class, 'token'])
        ->name('icd11.token');
});
```

---

#### 3.8.9 ICD-11 Configuration

```php
<?php
// config/ihms.php (icd11 section — merge into existing ihms config)

return [
    // ... existing config ...

    'icd11' => [
        // On-premise: local Docker container (no auth needed, no internet after setup)
        'api_url' => env('ICD11_API_URL', 'http://127.0.0.1:7780'),
        'secured' => env('ICD11_SECURED', false), // true = cloud (requires OAuth)

        // Cloud-hosted (requires internet + OAuth 2.0 credentials)
        'client_id' => env('ICD11_CLIENT_ID'),
        'client_secret' => env('ICD11_CLIENT_SECRET'),

        // Cache TTL for API responses (in hours)
        'cache_ttl_hours' => env('ICD11_CACHE_TTL', 24),
    ],
];
```

**Output:**
- ✅ ICD-11 REST API integration with on-premise Docker deployment
- ✅ WHO Embedded Coding Tool (ECT) for inline ICD-11 search in React
- ✅ Backend search, entity lookup, and code validation endpoints
- ✅ Local cache table with Meilisearch indexing for fast offline lookups
- ✅ Artisan command to sync ICD-11 codes from API container to database
- ✅ Diagnosis selector component with primary/secondary support
- ✅ OAuth token proxy for cloud-hosted API fallback
- ✅ Foundation URI tracking for precise multi-axial entity identity

---

### 3.9 AI Clinical Decision Support Engine

> **Goal:** Leverage AI to assist doctors with differential diagnosis, examination suggestions,
> treatment recommendations, and drug interaction warnings — all from patient clinical data.
>
> **Critical Rule:** AI is **advisory only**. The doctor has final authority over every clinical
> decision. All AI interactions are logged with the doctor's accept/reject decision for audit.
>
> **Cloud AI:** Uses OpenAI GPT-4o API exclusively — **requires internet connectivity**.
> When WAN is unavailable, AI features are gracefully disabled (see §3.8.1 WAN Degradation Matrix).

---

#### 3.9.1 LLM Service (Provider Abstraction)

```php
<?php
// app/Modules/AI/Services/LLMService.php

namespace App\Modules\AI\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class LLMService
{
    /**
     * Send a prompt to the OpenAI API and return the response.
     * Uses OpenAI GPT-4o for highest accuracy clinical decision support.
     * Requires internet connectivity — feature is disabled when WAN is unavailable.
     */
    public function complete(string $systemPrompt, string $userPrompt, float $temperature = 0.3): string
    {
        return $this->completeWithOpenAI($systemPrompt, $userPrompt, $temperature);
    }

    /**
     * OpenAI GPT-4o — highest accuracy, requires internet.
     */
    private function completeWithOpenAI(string $systemPrompt, string $userPrompt, float $temperature): string
    {
        $response = Http::withToken(config('ihms.ai.openai_api_key'))
            ->timeout(30)
            ->post('https://api.openai.com/v1/chat/completions', [
                'model' => config('ihms.ai.openai_model', 'gpt-4o'),
                'temperature' => $temperature,
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPrompt],
                ],
                'response_format' => ['type' => 'json_object'],
            ]);

        if ($response->failed()) {
            Log::error('OpenAI API call failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            throw new \RuntimeException('AI service temporarily unavailable. Please check internet connectivity.');
        }

        return $response->json('choices.0.message.content', '');
    }
}
```

---

#### 3.9.2 Diagnostic Engine Service

```php
<?php
// app/Modules/AI/Services/DiagnosticEngine.php

namespace App\Modules\AI\Services;

use App\Modules\AI\DTOs\DiagnosticRequest;
use App\Modules\AI\DTOs\DiagnosticResult;
use App\Modules\Clinical\Models\Encounter;
use Illuminate\Support\Facades\Log;

class DiagnosticEngine
{
    public function __construct(
        private LLMService $llm,
        private PromptBuilder $promptBuilder,
    ) {}

    /**
     * Run AI-assisted differential diagnosis for an encounter.
     * Assembles all patient context, sends to LLM, parses structured response.
     */
    public function diagnose(Encounter $encounter): DiagnosticResult
    {
        // ─── 1. Assemble Patient Context ─────────────────────────
        $encounter->load([
            'patient.allergies',
            'patient.chronicConditions',
            'patient.medications',
            'vitalSigns' => fn ($q) => $q->latest()->limit(5),
            'clinicalNotes',
            'labOrders.results',
            'prescriptions',
        ]);

        $request = DiagnosticRequest::fromEncounter($encounter);

        // ─── 2. Build Prompt ─────────────────────────────────────
        $systemPrompt = $this->promptBuilder->system();
        $userPrompt = $this->promptBuilder->diagnostic($request);

        Log::info('AI diagnostic request', [
            'encounter_id' => $encounter->id,
            'patient_id' => $encounter->patient_id,
            'provider' => config('ihms.ai.provider'),
        ]);

        // ─── 3. Call LLM ─────────────────────────────────────────
        $rawResponse = $this->llm->complete($systemPrompt, $userPrompt, temperature: 0.2);

        // ─── 4. Parse Structured Response ────────────────────────
        $parsed = json_decode($rawResponse, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::warning('AI returned non-JSON response', ['raw' => $rawResponse]);
            throw new \RuntimeException('AI produced an unparseable response. Please try again.');
        }

        return DiagnosticResult::fromArray($parsed, $rawResponse);
    }
}
```

---

#### 3.9.3 Prompt Builder

```php
<?php
// app/Modules/AI/Services/PromptBuilder.php

namespace App\Modules\AI\Services;

use App\Modules\AI\DTOs\DiagnosticRequest;

class PromptBuilder
{
    /**
     * System prompt — sets the AI's role, constraints, and output format.
     */
    public function system(): string
    {
        return <<<'PROMPT'
You are a clinical decision support assistant for a Nigerian hospital management system.
Your role is to assist doctors by analyzing patient data and providing evidence-based suggestions.

CRITICAL RULES:
1. You are ADVISORY ONLY. Never present diagnoses as definitive.
2. Always use "Consider..." or "Suggestive of..." language.
3. Include confidence levels (high/medium/low) for each differential diagnosis.
4. Suggest relevant examinations and investigations to confirm/rule out diagnoses.
5. Treatment suggestions must include dosage guidelines appropriate for the Nigerian context.
6. Always flag potential drug interactions and contraindications.
7. Consider endemic Nigerian conditions (malaria, typhoid, sickle cell, Lassa fever, etc.).
8. Use ICD-11 codes (NOT ICD-10). Format: stem code with optional extension codes.
9. Include the ICD-11 Foundation URI for each diagnosis for precise entity tracking.
10. Respond ONLY in valid JSON format matching the specified schema.

OUTPUT JSON SCHEMA:
{
    "differential_diagnoses": [
        {
            "condition": "string",
            "confidence": "high|medium|low",
            "reasoning": "string",
            "icd11_code": "string",
            "icd11_uri": "string (ICD-11 Foundation URI)"
        }
    ],
    "suggested_examinations": [
        {
            "examination": "string",
            "purpose": "string",
            "priority": "urgent|routine|optional"
        }
    ],
    "suggested_treatments": [
        {
            "treatment": "string",
            "dosage": "string",
            "duration": "string",
            "notes": "string"
        }
    ],
    "drug_interactions": [
        {
            "drug_pair": "string",
            "severity": "critical|moderate|minor",
            "description": "string"
        }
    ],
    "red_flags": ["string"],
    "clinical_summary": "string"
}
PROMPT;
    }

    /**
     * User prompt — contains the actual patient data for this encounter.
     */
    public function diagnostic(DiagnosticRequest $request): string
    {
        $data = [
            'PATIENT DEMOGRAPHICS' => implode(', ', array_filter([
                "Age: {$request->age}",
                "Gender: {$request->gender}",
                $request->bloodGroup ? "Blood Group: {$request->bloodGroup}" : null,
                $request->genotype ? "Genotype: {$request->genotype}" : null,
            ])),
            'CHIEF COMPLAINT' => $request->chiefComplaint,
            'VITAL SIGNS (Latest)' => $request->vitalSigns ?: 'Not recorded',
            'SUBJECTIVE (History)' => $request->subjective ?: 'Not recorded',
            'OBJECTIVE (Examination)' => $request->objective ?: 'Not recorded',
            'KNOWN ALLERGIES' => $request->allergies ?: 'None reported',
            'CHRONIC CONDITIONS' => $request->chronicConditions ?: 'None reported',
            'CURRENT MEDICATIONS' => $request->currentMedications ?: 'None',
            'LAB RESULTS' => $request->labResults ?: 'No recent results',
            'ADDITIONAL NOTES' => $request->additionalNotes ?: 'None',
        ];

        $prompt = "Analyze the following patient data and provide differential diagnoses, suggested examinations, and treatment recommendations:\n\n";

        foreach ($data as $section => $content) {
            $prompt .= "### {$section}\n{$content}\n\n";
        }

        return $prompt;
    }
}
```

---

#### 3.9.4 Data Transfer Objects (DTOs)

```php
<?php
// app/Modules/AI/DTOs/DiagnosticRequest.php

namespace App\Modules\AI\DTOs;

use App\Modules\Clinical\Models\Encounter;
use Carbon\Carbon;

class DiagnosticRequest
{
    public function __construct(
        public readonly int $encounterId,
        public readonly int $patientId,
        public readonly int $age,
        public readonly string $gender,
        public readonly ?string $bloodGroup,
        public readonly ?string $genotype,
        public readonly string $chiefComplaint,
        public readonly ?string $vitalSigns,
        public readonly ?string $subjective,
        public readonly ?string $objective,
        public readonly ?string $allergies,
        public readonly ?string $chronicConditions,
        public readonly ?string $currentMedications,
        public readonly ?string $labResults,
        public readonly ?string $additionalNotes,
    ) {}

    public static function fromEncounter(Encounter $encounter): self
    {
        $patient = $encounter->patient;

        // Format vital signs
        $vitals = $encounter->vitalSigns->first();
        $vitalStr = $vitals
            ? "BP: {$vitals->systolic}/{$vitals->diastolic} mmHg, "
              . "Temp: {$vitals->temperature}°C, "
              . "Pulse: {$vitals->pulse_rate}/min, "
              . "RR: {$vitals->respiratory_rate}/min, "
              . "SpO2: {$vitals->spo2}%, "
              . "Weight: {$vitals->weight}kg"
            : null;

        // Format allergies
        $allergies = $patient->allergies->isNotEmpty()
            ? $patient->allergies->pluck('allergen')->implode(', ')
            : null;

        // Format chronic conditions
        $chronic = $patient->chronicConditions->isNotEmpty()
            ? $patient->chronicConditions->pluck('condition')->implode(', ')
            : null;

        // Format current medications
        $meds = $patient->medications->isNotEmpty()
            ? $patient->medications->map(fn ($m) => "{$m->name} {$m->dosage}")->implode(', ')
            : null;

        // Format lab results
        $labs = $encounter->labOrders->flatMap->results;
        $labStr = $labs->isNotEmpty()
            ? $labs->map(fn ($r) => "{$r->test_name}: {$r->value} {$r->unit} ({$r->status})")->implode('; ')
            : null;

        // Format clinical notes (SOAP)
        $notes = $encounter->clinicalNotes->first();

        return new self(
            encounterId: $encounter->id,
            patientId: $patient->id,
            age: Carbon::parse($patient->date_of_birth)->age,
            gender: $patient->gender,
            bloodGroup: $patient->blood_group ?? null,
            genotype: $patient->genotype ?? null,
            chiefComplaint: $encounter->chief_complaint ?? 'Not specified',
            vitalSigns: $vitalStr,
            subjective: $notes?->subjective,
            objective: $notes?->objective,
            allergies: $allergies,
            chronicConditions: $chronic,
            currentMedications: $meds,
            labResults: $labStr,
            additionalNotes: null,
        );
    }
}
```

```php
<?php
// app/Modules/AI/DTOs/DiagnosticResult.php

namespace App\Modules\AI\DTOs;

class DiagnosticResult
{
    public function __construct(
        /** @var array<int, array{condition: string, confidence: string, reasoning: string, icd11_code: string, icd11_uri: string}> */
        public readonly array $differentialDiagnoses,
        /** @var array<int, array{examination: string, purpose: string, priority: string}> */
        public readonly array $suggestedExaminations,
        /** @var array<int, array{treatment: string, dosage: string, duration: string, notes: string}> */
        public readonly array $suggestedTreatments,
        /** @var array<int, array{drug_pair: string, severity: string, description: string}> */
        public readonly array $drugInteractions,
        /** @var string[] */
        public readonly array $redFlags,
        public readonly string $clinicalSummary,
        /** Raw JSON response preserved for audit logging */
        public readonly string $rawResponse,
    ) {}

    public static function fromArray(array $data, string $rawResponse): self
    {
        return new self(
            differentialDiagnoses: $data['differential_diagnoses'] ?? [],
            suggestedExaminations: $data['suggested_examinations'] ?? [],
            suggestedTreatments: $data['suggested_treatments'] ?? [],
            drugInteractions: $data['drug_interactions'] ?? [],
            redFlags: $data['red_flags'] ?? [],
            clinicalSummary: $data['clinical_summary'] ?? '',
            rawResponse: $rawResponse,
        );
    }

    public function toArray(): array
    {
        return [
            'differential_diagnoses' => $this->differentialDiagnoses,
            'suggested_examinations' => $this->suggestedExaminations,
            'suggested_treatments' => $this->suggestedTreatments,
            'drug_interactions' => $this->drugInteractions,
            'red_flags' => $this->redFlags,
            'clinical_summary' => $this->clinicalSummary,
        ];
    }
}
```

---

#### 3.9.5 Diagnostic Controller

```php
<?php
// app/Modules/AI/Controllers/DiagnosticController.php

namespace App\Modules\AI\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\AI\Models\AIDiagnosticLog;
use App\Modules\AI\Services\DiagnosticEngine;
use App\Modules\Clinical\Models\Encounter;
use App\Shared\Traits\ApiResponses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Pennant\Feature;

class DiagnosticController extends Controller
{
    use ApiResponses;

    public function __construct(private DiagnosticEngine $diagnosticEngine) {}

    /**
     * POST /api/v1/ai/diagnose/{encounter}
     *
     * Run AI diagnostic analysis for an encounter.
     * Returns differential diagnoses, examinations, treatments, drug interactions.
     */
    public function diagnose(Encounter $encounter): JsonResponse
    {
        // Check feature flag
        if (! Feature::active('ai-diagnostics')) {
            return $this->error('AI diagnostics is not enabled for this facility.', 'FEATURE_DISABLED', 403);
        }

        // Authorization: only attending doctor or assigned clinicians
        $this->authorize('diagnose', $encounter);

        $result = $this->diagnosticEngine->diagnose($encounter);

        // ─── Log AI interaction for audit trail ──────────────────
        $log = AIDiagnosticLog::create([
            'facility_id' => $encounter->facility_id,
            'encounter_id' => $encounter->id,
            'patient_id' => $encounter->patient_id,
            'requested_by' => auth()->id(),
            'ai_provider' => 'openai',
            'ai_model' => config("ihms.ai." . config('ihms.ai.provider') . "_model"),
            'prompt_summary' => "Diagnostic analysis for encounter #{$encounter->encounter_number}",
            'raw_response' => $result->rawResponse,
            'differential_diagnoses' => $result->differentialDiagnoses,
            'suggested_examinations' => $result->suggestedExaminations,
            'suggested_treatments' => $result->suggestedTreatments,
            'drug_interactions' => $result->drugInteractions,
            'red_flags' => $result->redFlags,
            'doctor_decision' => null, // set when doctor accepts/rejects
        ]);

        return $this->success([
            'log_id' => $log->uuid,
            'analysis' => $result->toArray(),
        ]);
    }

    /**
     * PATCH /api/v1/ai/diagnostic-logs/{log}/decision
     *
     * Doctor records their decision on an AI suggestion.
     * This is MANDATORY for audit compliance.
     */
    public function recordDecision(Request $request, AIDiagnosticLog $log): JsonResponse
    {
        $request->validate([
            'decision' => 'required|in:accepted,rejected,partially_accepted',
            'doctor_notes' => 'nullable|string|max:2000',
            'selected_diagnoses' => 'nullable|array',
            'selected_treatments' => 'nullable|array',
        ]);

        $log->update([
            'doctor_decision' => $request->input('decision'),
            'doctor_notes' => $request->input('doctor_notes'),
            'selected_diagnoses' => $request->input('selected_diagnoses'),
            'selected_treatments' => $request->input('selected_treatments'),
            'decided_at' => now(),
        ]);

        return $this->success(['message' => 'Decision recorded successfully.']);
    }

    /**
     * GET /api/v1/ai/encounter/{encounter}/history
     *
     * Retrieve all AI diagnostic logs for an encounter.
     */
    public function history(Encounter $encounter): JsonResponse
    {
        $logs = AIDiagnosticLog::where('encounter_id', $encounter->id)
            ->latest()
            ->get()
            ->map(fn ($log) => [
                'id' => $log->uuid,
                'requested_at' => $log->created_at->toISOString(),
                'provider' => $log->ai_provider,
                'diagnoses_count' => count($log->differential_diagnoses ?? []),
                'doctor_decision' => $log->doctor_decision,
                'decided_at' => $log->decided_at?->toISOString(),
            ]);

        return $this->success($logs);
    }
}
```

---

#### 3.9.6 AI Diagnostic Log Model & Migration

```php
<?php
// app/Modules/AI/Models/AIDiagnosticLog.php

namespace App\Modules\AI\Models;

use App\Shared\Traits\BelongsToFacility;
use App\Shared\Traits\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AIDiagnosticLog extends Model
{
    use BelongsToFacility, HasUuid;

    protected $table = 'ai_diagnostic_logs';

    protected $fillable = [
        'facility_id', 'encounter_id', 'patient_id', 'requested_by',
        'ai_provider', 'ai_model', 'prompt_summary', 'raw_response',
        'differential_diagnoses', 'suggested_examinations', 'suggested_treatments',
        'drug_interactions', 'red_flags',
        'doctor_decision', 'doctor_notes', 'selected_diagnoses', 'selected_treatments',
        'decided_at',
    ];

    protected $casts = [
        'differential_diagnoses' => 'array',
        'suggested_examinations' => 'array',
        'suggested_treatments' => 'array',
        'drug_interactions' => 'array',
        'red_flags' => 'array',
        'selected_diagnoses' => 'array',
        'selected_treatments' => 'array',
        'decided_at' => 'datetime',
    ];

    public function encounter(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Clinical\Models\Encounter::class);
    }

    public function requestedBy(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Auth\Models\User::class, 'requested_by');
    }
}
```

```php
<?php
// database/migrations/xxxx_xx_xx_create_ai_diagnostic_logs_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_diagnostic_logs', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('facility_id')->constrained()->cascadeOnDelete();
            $table->foreignId('encounter_id')->constrained()->cascadeOnDelete();
            $table->foreignId('patient_id')->constrained()->cascadeOnDelete();
            $table->foreignId('requested_by')->constrained('users')->cascadeOnDelete();

            // AI metadata
            $table->string('ai_provider', 20);   // 'openai'
            $table->string('ai_model', 50);       // 'gpt-4o'
            $table->string('prompt_summary', 500);
            $table->longText('raw_response');

            // AI output (structured JSON)
            $table->json('differential_diagnoses')->nullable();
            $table->json('suggested_examinations')->nullable();
            $table->json('suggested_treatments')->nullable();
            $table->json('drug_interactions')->nullable();
            $table->json('red_flags')->nullable();

            // Doctor's decision (MANDATORY for audit)
            $table->enum('doctor_decision', ['accepted', 'rejected', 'partially_accepted'])->nullable();
            $table->text('doctor_notes')->nullable();
            $table->json('selected_diagnoses')->nullable();  // which AI-suggested diagnoses doctor agreed with
            $table->json('selected_treatments')->nullable();  // which AI-suggested treatments doctor chose
            $table->timestamp('decided_at')->nullable();

            $table->timestamps();

            $table->index(['facility_id', 'encounter_id']);
            $table->index(['patient_id', 'created_at']);
            $table->index('doctor_decision');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_diagnostic_logs');
    }
};
```

---

#### 3.9.7 AI Diagnostic Panel (React Component)

```tsx
// resources/js/Pages/Clinical/Partials/AIDiagnosticPanel.tsx

import { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import axios from 'axios';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import {
    IconBrain, IconStethoscope, IconPill, IconAlertTriangle,
    IconCircleCheck, IconCircleX, IconLoader2, IconFlask,
} from '@tabler/icons-react';

interface Diagnosis {
    condition: string;
    confidence: 'high' | 'medium' | 'low';
    reasoning: string;
    icd11_code: string;
    icd11_uri: string;
}

interface Examination {
    examination: string;
    purpose: string;
    priority: 'urgent' | 'routine' | 'optional';
}

interface Treatment {
    treatment: string;
    dosage: string;
    duration: string;
    notes: string;
}

interface DrugInteraction {
    drug_pair: string;
    severity: 'critical' | 'moderate' | 'minor';
    description: string;
}

interface AnalysisResult {
    log_id: string;
    analysis: {
        differential_diagnoses: Diagnosis[];
        suggested_examinations: Examination[];
        suggested_treatments: Treatment[];
        drug_interactions: DrugInteraction[];
        red_flags: string[];
        clinical_summary: string;
    };
}

interface AIDiagnosticPanelProps {
    encounterId: string;
}

const confidenceColor = {
    high: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-muted text-muted-foreground',
};

const priorityColor = {
    urgent: 'bg-destructive/10 text-destructive',
    routine: 'bg-primary/10 text-primary',
    optional: 'bg-muted text-muted-foreground',
};

const severityColor = {
    critical: 'bg-destructive/20 text-destructive',
    moderate: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    minor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
};

export default function AIDiagnosticPanel({ encounterId }: AIDiagnosticPanelProps) {
    const { features } = usePage<{ features: Record<string, boolean> }>().props;
    const aiEnabled = features?.ai_diagnostics ?? false;

    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedDiagnoses, setSelectedDiagnoses] = useState<string[]>([]);
    const [selectedTreatments, setSelectedTreatments] = useState<string[]>([]);
    const [decisionNotes, setDecisionNotes] = useState('');

    if (!aiEnabled) return null;

    const runDiagnostics = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post<{ data: AnalysisResult }>(
                `/api/v1/ai/diagnose/${encounterId}`
            );
            setResult(response.data.data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'AI analysis failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const recordDecision = async (decision: 'accepted' | 'rejected' | 'partially_accepted') => {
        if (!result) return;
        try {
            await axios.patch(`/api/v1/ai/diagnostic-logs/${result.log_id}/decision`, {
                decision,
                doctor_notes: decisionNotes,
                selected_diagnoses: selectedDiagnoses,
                selected_treatments: selectedTreatments,
            });
            // Refresh encounter page to show updated status
            router.reload({ only: ['encounter'] });
        } catch (err) {
            console.error('Failed to record decision:', err);
        }
    };

    return (
        <Card className="border-purple-200 bg-purple-50/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                    <BrainCircuit className="h-5 w-5 text-purple-600" />
                    AI Clinical Decision Support
                </CardTitle>
                <Button
                    onClick={runDiagnostics}
                    disabled={loading}
                    size="sm"
                    variant="outline"
                    className="border-purple-300 text-purple-700 hover:bg-purple-100"
                >
                    {loading ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</>
                    ) : (
                        <><BrainCircuit className="mr-2 h-4 w-4" /> Run AI Analysis</>
                    )}
                </Button>
            </CardHeader>

            <CardContent className="space-y-4">
                {error && (
                    <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
                )}

                {!result && !loading && !error && (
                    <p className="text-sm text-muted-foreground">
                        Click "Run AI Analysis" to get AI-powered diagnostic suggestions based on
                        this patient's vitals, symptoms, history, and lab results.
                    </p>
                )}

                {result && (
                    <>
                        {/* Advisory Banner */}
                        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
                            <strong>⚠ Advisory Only:</strong> These are AI-generated suggestions.
                            Clinical judgment and doctor's decision are final. All interactions are logged for audit.
                        </div>

                        {/* Red Flags */}
                        {result.analysis.red_flags.length > 0 && (
                            <div className="rounded-md bg-destructive/10 p-3">
                                <h4 className="mb-1 flex items-center gap-1 text-sm font-semibold text-destructive">
                                    <AlertTriangle className="h-4 w-4" /> Red Flags
                                </h4>
                                <ul className="list-inside list-disc text-sm text-destructive/80">
                                    {result.analysis.red_flags.map((flag, i) => (
                                        <li key={i}>{flag}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Clinical Summary */}
                        <div className="rounded-md bg-card p-3 text-sm shadow-sm">
                            <strong>Clinical Summary:</strong> {result.analysis.clinical_summary}
                        </div>

                        {/* Differential Diagnoses */}
                        <div>
                            <h4 className="mb-2 flex items-center gap-1 text-sm font-semibold">
                                <Stethoscope className="h-4 w-4" /> Differential Diagnoses
                            </h4>
                            <div className="space-y-2">
                                {result.analysis.differential_diagnoses.map((dx, i) => (
                                    <label
                                        key={i}
                                        className="flex cursor-pointer items-start gap-2 rounded-md border bg-card p-3 hover:bg-muted"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedDiagnoses.includes(dx.condition)}
                                            onChange={(e) => {
                                                setSelectedDiagnoses((prev) =>
                                                    e.target.checked
                                                        ? [...prev, dx.condition]
                                                        : prev.filter((d) => d !== dx.condition)
                                                );
                                            }}
                                            className="mt-1"
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">{dx.condition}</span>
                                                <Badge className={confidenceColor[dx.confidence]}>
                                                    {dx.confidence}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">{dx.icd11_code}</span>
                                            </div>
                                            <p className="mt-1 text-xs text-muted-foreground">{dx.reasoning}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Suggested Examinations */}
                        <div>
                            <h4 className="mb-2 flex items-center gap-1 text-sm font-semibold">
                                <FlaskConical className="h-4 w-4" /> Suggested Examinations
                            </h4>
                            <div className="space-y-1">
                                {result.analysis.suggested_examinations.map((exam, i) => (
                                    <div key={i} className="flex items-center justify-between rounded bg-card px-3 py-2 text-sm">
                                        <div>
                                            <span className="font-medium">{exam.examination}</span>
                                            <span className="ml-2 text-xs text-muted-foreground">— {exam.purpose}</span>
                                        </div>
                                        <Badge className={priorityColor[exam.priority]}>{exam.priority}</Badge>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Suggested Treatments */}
                        <div>
                            <h4 className="mb-2 flex items-center gap-1 text-sm font-semibold">
                                <Pill className="h-4 w-4" /> Suggested Treatments
                            </h4>
                            <div className="space-y-2">
                                {result.analysis.suggested_treatments.map((tx, i) => (
                                    <label
                                        key={i}
                                        className="flex cursor-pointer items-start gap-2 rounded-md border bg-card p-3 hover:bg-muted"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedTreatments.includes(tx.treatment)}
                                            onChange={(e) => {
                                                setSelectedTreatments((prev) =>
                                                    e.target.checked
                                                        ? [...prev, tx.treatment]
                                                        : prev.filter((t) => t !== tx.treatment)
                                                );
                                            }}
                                            className="mt-1"
                                        />
                                        <div className="flex-1">
                                            <span className="font-medium">{tx.treatment}</span>
                                            <span className="ml-2 text-sm text-muted-foreground">
                                                {tx.dosage} — {tx.duration}
                                            </span>
                                            {tx.notes && (
                                                <p className="text-xs text-muted-foreground">{tx.notes}</p>
                                            )}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Drug Interactions */}
                        {result.analysis.drug_interactions.length > 0 && (
                            <div>
                                <h4 className="mb-2 flex items-center gap-1 text-sm font-semibold text-destructive">
                                    <AlertTriangle className="h-4 w-4" /> Drug Interactions
                                </h4>
                                <div className="space-y-1">
                                    {result.analysis.drug_interactions.map((di, i) => (
                                        <div key={i} className="rounded bg-card px-3 py-2 text-sm">
                                            <div className="flex items-center gap-2">
                                                <Badge className={severityColor[di.severity]}>{di.severity}</Badge>
                                                <span className="font-medium">{di.drug_pair}</span>
                                            </div>
                                            <p className="mt-1 text-xs text-muted-foreground">{di.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Doctor Decision */}
                        <div className="rounded-md border border-primary/20 bg-primary/5 p-4">
                            <h4 className="mb-2 text-sm font-semibold text-primary">
                                Record Your Decision (Required for Audit)
                            </h4>
                            <textarea
                                value={decisionNotes}
                                onChange={(e) => setDecisionNotes(e.target.value)}
                                placeholder="Optional notes about your clinical decision..."
                                rows={2}
                                className="mb-3 w-full rounded border px-3 py-2 text-sm"
                            />
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    onClick={() => recordDecision('accepted')}
                                    className="bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                                >
                                    <CheckCircle className="mr-1 h-4 w-4" /> Accept Suggestions
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => recordDecision('partially_accepted')}
                                    className="border-primary text-primary"
                                >
                                    Partially Accept (Selected Items)
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => recordDecision('rejected')}
                                    className="border-destructive text-destructive"
                                >
                                    <XCircle className="mr-1 h-4 w-4" /> Reject
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
```

---

#### 3.9.8 AI Module Routes

```php
<?php
// app/Modules/AI/routes.php

use App\Modules\AI\Controllers\DiagnosticController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->prefix('api/v1/ai')->group(function () {
    Route::post('/diagnose/{encounter}', [DiagnosticController::class, 'diagnose'])
        ->name('ai.diagnose');

    Route::patch('/diagnostic-logs/{log}/decision', [DiagnosticController::class, 'recordDecision'])
        ->name('ai.decision');

    Route::get('/encounter/{encounter}/history', [DiagnosticController::class, 'history'])
        ->name('ai.history');
});
```

---

#### 3.9.9 AI Configuration

```php
<?php
// config/ihms.php (ai section — merge into existing ihms config)

return [
    // ... existing config ...

    'ai' => [
        'provider' => 'openai',                               // OpenAI API only (requires internet)

        // OpenAI (cloud — requires internet)
        'openai_api_key' => env('OPENAI_API_KEY'),
        'openai_model' => env('OPENAI_MODEL', 'gpt-4o'),

        // Safety
        'max_tokens' => env('AI_MAX_TOKENS', 4096),
        'temperature' => env('AI_TEMPERATURE', 0.2),
    ],
];
```

---

#### 3.9.10 Encounter Page Integration

> The AI panel and voice inputs are integrated into the encounter workflow page.
> A single consultation page combines: patient summary, vitals, SOAP notes (voice),
> ICD-11 diagnosis coding, AI diagnostics panel, prescriptions, and lab orders — all in one scrollable view.

```tsx
// resources/js/Pages/Clinical/EncounterWorkflow.tsx (key structure)

import { useState } from 'react';
import SOAPNoteEditor from './Partials/SOAPNoteEditor';
import DiagnosisSelector from './Partials/DiagnosisSelector';
import AIDiagnosticPanel from './Partials/AIDiagnosticPanel';
import VitalsForm from './Partials/VitalsForm';
import PrescriptionForm from './Partials/PrescriptionForm';
import LabOrderForm from './Partials/LabOrderForm';

interface EncounterWorkflowProps {
    encounter: {
        uuid: string;
        patient: { name: string; age: number; gender: string };
        chief_complaint: string;
        // ... other fields
    };
}

export default function EncounterWorkflow({ encounter }: EncounterWorkflowProps) {
    const [diagnoses, setDiagnoses] = useState<any[]>([]);

    return (
        <div className="mx-auto max-w-4xl space-y-6 py-6">
            {/* Patient Header */}
            <div className="rounded-lg bg-card text-card-foreground p-4 shadow-sm">
                <h2 className="text-lg font-semibold">{encounter.patient.name}</h2>
                <p className="text-sm text-muted-foreground">
                    {encounter.patient.age}yo {encounter.patient.gender} —
                    Chief Complaint: {encounter.chief_complaint}
                </p>
            </div>

            {/* Vital Signs */}
            <VitalsForm encounterId={encounter.uuid} />

            {/* SOAP Notes (Voice-Enabled) */}
            <SOAPNoteEditor encounterId={encounter.uuid} />

            {/* ICD-11 Diagnosis Coding */}
            <DiagnosisSelector value={diagnoses} onChange={setDiagnoses} />

            {/* AI Diagnostic Panel */}
            <AIDiagnosticPanel encounterId={encounter.uuid} />

            {/* Prescriptions */}
            <PrescriptionForm encounterId={encounter.uuid} />

            {/* Lab Orders */}
            <LabOrderForm encounterId={encounter.uuid} />
        </div>
    );
}
```

**Output:**
- ✅ AI-powered differential diagnosis with confidence levels
- ✅ Suggested examinations with urgency priorities
- ✅ Treatment recommendations with Nigerian-context dosages
- ✅ Drug interaction detection and warnings
- ✅ Red flag alerts for critical conditions
- ✅ Mandatory doctor accept/reject decision logging
- ✅ Full audit trail of every AI interaction
- ✅ Cloud AI via OpenAI GPT-4o API (requires internet; graceful degradation when offline)
- ✅ Feature-flagged per facility via Laravel Pennant

---

### 3.10 Hospital Federation Engine

> **Goal:** Enable a **network-of-hospitals** model — state health boards, NGO hospital chains, private
> hospital groups, or faith-based medical networks can federate multiple facilities under one network.
> Network administrators see **consolidated cross-facility reports, dashboards, and benchmarks**
> without breaching individual facility tenant isolation.

> **Use Cases:**
> - A **state government** views aggregated patient volume, revenue, and disease burden across all 12 LGA general hospitals
> - An **NGO** (e.g., MSF, LUTH group) monitors bed occupancy, maternal mortality, and drug stock across 8 clinics
> - A **private hospital chain** (e.g., Lagoon Hospitals) compares department revenue, staff efficiency, and patient satisfaction across 5 branches
> - A **faith-based network** (e.g., Catholic Hospital Network) tracks referral patterns and shared resources across facilities

> **Architecture:** Federation sits **above** the facility tenant layer. Network-level queries use `NetworkScope`
> to aggregate data from all member facilities. Individual facility data remains isolated — network admins
> see aggregated/comparative views, never raw patient-level records (unless explicitly configured with consent).

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                          FEDERATION ARCHITECTURE                               │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│   ┌─────────────────────────────────────────┐                                  │
│   │        NETWORK ("Gombe State PHC")      │                                  │
│   │   network_admin / network_analyst       │                                  │
│   │   ┌─────────────────────────────────┐   │                                  │
│   │   │   Consolidated Dashboard        │   │                                  │
│   │   │   • Revenue across all LGAs     │   │                                  │
│   │   │   • Patient volume comparison   │   │                                  │
│   │   │   • Bed occupancy heatmap       │   │                                  │
│   │   │   • Disease surveillance        │   │                                  │
│   │   │   • Drug stock network view     │   │                                  │
│   │   │   • Referral flow between sites │   │                                  │
│   │   └─────────────────────────────────┘   │                                  │
│   └──┬──────────┬──────────┬──────────┬─────┘                                  │
│      │          │          │          │                                        │
│   ┌──▼──┐    ┌──▼──┐    ┌──▼──┐    ┌──▼──┐                                     │
│   │ GH  │    │  GH │    │ PHC │    │ PHC │    (Each = independent tenant)      │
│   │Gombe│    │Kwami│    │Dukku│    │Lapai│                                     │
│   └─────┘    └─────┘    └─────┘    └─────┘                                     │
│                                                                                │
│   Tenant isolation PRESERVED — network sees aggregated views only              │
│                                                                                │
└────────────────────────────────────────────────────────────────────────────────┘
```

#### 3.10.1 Network & Membership Models (Migration)

```php
<?php
// database/migrations/2026_02_07_create_networks_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Hospital Network / Federation (created BEFORE facilities table)
        Schema::create('networks', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->string('name', 200);                // "Gombe State General Hospitals"
            $table->string('slug', 100)->unique();       // "Gombe-state-gh"
            $table->enum('network_type', [
                'government',        // State/LGA owned facilities
                'ngo',               // NGO/charitable hospital network
                'private_chain',     // Private hospital group (e.g., Lagoon, EHA Clinics)
                'faith_based',       // Faith-based medical networks
                'academic',          // Teaching hospital system
                'military',          // Armed forces medical facilities
            ]);
            $table->text('description')->nullable();
            $table->string('logo_url', 500)->nullable();
            $table->string('primary_color', 7)->default('#1e40af');
            $table->string('contact_email')->nullable();
            $table->string('contact_phone', 20)->nullable();
            $table->text('headquarters_address')->nullable();
            $table->string('state', 50)->nullable();     // Primary state (e.g., "Gombe")
            $table->json('settings')->nullable();         // Network-level config overrides
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Network membership tracking (which users are network-level admins)
        Schema::create('network_user', function (Blueprint $table) {
            $table->foreignId('network_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('role');  // 'network_admin' or 'network_analyst'
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->primary(['network_id', 'user_id', 'role']);
            $table->index(['user_id']);
        });

        // Patient data sharing consent between facilities in a network
        Schema::create('network_data_sharing_consents', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('network_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->foreignId('source_facility_id')->constrained('facilities')->onDelete('cascade');
            $table->enum('consent_scope', ['full', 'summary', 'referral_only', 'emergency_only']);
            $table->boolean('is_active')->default(true);
            $table->timestamp('consented_at');
            $table->timestamp('revoked_at')->nullable();
            $table->foreignId('consented_by')->constrained('users');  // Staff who recorded consent
            $table->text('consent_notes')->nullable();
            $table->timestamps();

            $table->index(['network_id', 'patient_id']);
        });

        // Cross-facility patient referrals within a network
        Schema::create('network_referrals', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('network_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->foreignId('source_facility_id')->constrained('facilities')->onDelete('cascade');
            $table->foreignId('destination_facility_id')->constrained('facilities')->onDelete('cascade');
            $table->foreignId('referring_doctor_id')->constrained('users');
            $table->foreignId('receiving_doctor_id')->nullable()->constrained('users');
            $table->text('referral_reason');
            $table->string('specialty', 100)->nullable();
            $table->enum('urgency', ['routine', 'urgent', 'emergency'])->default('routine');
            $table->enum('status', ['pending', 'accepted', 'declined', 'completed', 'cancelled'])->default('pending');
            $table->text('clinical_summary')->nullable();
            $table->text('response_notes')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['network_id', 'status']);
            $table->index(['destination_facility_id', 'status']);
        });
    }
};
```

#### 3.10.2 Network Eloquent Model

```php
<?php
// app/Modules/Federation/Models/Network.php

namespace App\Modules\Federation\Models;

use App\Shared\Traits\HasUuid;
use App\Shared\Traits\Auditable;
use App\Modules\Facility\Models\Facility;
use App\Modules\Auth\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Network extends Model
{
    use HasFactory, HasUuid, Auditable;

    protected $fillable = [
        'name', 'slug', 'network_type', 'description', 'logo_url',
        'primary_color', 'contact_email', 'contact_phone',
        'headquarters_address', 'state', 'settings', 'is_active',
    ];

    protected $casts = [
        'settings' => 'array',
        'is_active' => 'boolean',
    ];

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    // ─── Relationships ──────────────────────────────────

    public function facilities(): HasMany
    {
        return $this->hasMany(Facility::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'network_user')
            ->withPivot('role', 'is_active')
            ->withTimestamps();
    }

    public function admins(): BelongsToMany
    {
        return $this->users()->wherePivot('role', 'network_admin');
    }

    public function analysts(): BelongsToMany
    {
        return $this->users()->wherePivot('role', 'network_analyst');
    }

    public function referrals(): HasMany
    {
        return $this->hasMany(NetworkReferral::class);
    }

    // ─── Helpers ─────────────────────────────────────────

    public function facilityIds(): array
    {
        return $this->facilities()->pluck('id')->toArray();
    }

    public function facilityCount(): int
    {
        return $this->facilities()->count();
    }
}
```

#### 3.10.3 NetworkReferral Model

```php
<?php
// app/Modules/Federation/Models/NetworkReferral.php

namespace App\Modules\Federation\Models;

use App\Shared\Traits\HasUuid;
use App\Shared\Traits\Auditable;
use App\Modules\Facility\Models\Facility;
use App\Modules\Patient\Models\Patient;
use App\Modules\Auth\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NetworkReferral extends Model
{
    use HasUuid, Auditable;

    protected $fillable = [
        'network_id', 'patient_id', 'source_facility_id', 'destination_facility_id',
        'referring_doctor_id', 'receiving_doctor_id', 'referral_reason', 'specialty',
        'urgency', 'status', 'clinical_summary', 'response_notes',
        'accepted_at', 'completed_at',
    ];

    protected $casts = [
        'accepted_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function getRouteKeyName(): string { return 'uuid'; }

    public function network(): BelongsTo { return $this->belongsTo(Network::class); }
    public function patient(): BelongsTo { return $this->belongsTo(Patient::class); }
    public function sourceFacility(): BelongsTo { return $this->belongsTo(Facility::class, 'source_facility_id'); }
    public function destinationFacility(): BelongsTo { return $this->belongsTo(Facility::class, 'destination_facility_id'); }
    public function referringDoctor(): BelongsTo { return $this->belongsTo(User::class, 'referring_doctor_id'); }
    public function receivingDoctor(): BelongsTo { return $this->belongsTo(User::class, 'receiving_doctor_id'); }
}
```

#### 3.10.4 Network Aggregation Service

> Aggregates data across all facilities in a network. Uses read replicas for heavy queries.
> Returns only aggregated/summary data — never raw patient records.

```php
<?php
// app/Modules/Federation/Services/NetworkAggregationService.php

namespace App\Modules\Federation\Services;

use App\Modules\Federation\Models\Network;
use App\Modules\Federation\DTOs\NetworkStats;
use App\Modules\Federation\DTOs\FacilityComparison;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Carbon\Carbon;

class NetworkAggregationService
{
    /**
     * Get aggregate statistics across all facilities in a network.
     * Cached for 15 minutes to reduce load on read replicas.
     */
    public function getNetworkStats(Network $network, ?Carbon $from = null, ?Carbon $to = null): NetworkStats
    {
        $from ??= now()->startOfMonth();
        $to ??= now();
        $facilityIds = $network->facilityIds();
        $cacheKey = "network:{$network->id}:stats:" . md5("{$from}:{$to}");

        return Cache::remember($cacheKey, now()->addMinutes(15), function () use ($facilityIds, $from, $to, $network) {
            // Use read replica for heavy aggregation queries
            $connection = DB::connection('mysql::read');

            $revenue = $connection->table('invoices')
                ->whereIn('facility_id', $facilityIds)
                ->whereBetween('created_at', [$from, $to])
                ->where('status', 'paid')
                ->sum('total_amount');

            $totalPatients = $connection->table('patients')
                ->whereIn('facility_id', $facilityIds)
                ->count();

            $newPatients = $connection->table('patients')
                ->whereIn('facility_id', $facilityIds)
                ->whereBetween('created_at', [$from, $to])
                ->count();

            $totalEncounters = $connection->table('encounters')
                ->whereIn('facility_id', $facilityIds)
                ->whereBetween('created_at', [$from, $to])
                ->count();

            $totalBeds = $connection->table('facilities')
                ->whereIn('id', $facilityIds)
                ->sum('bed_count');

            $occupiedBeds = $connection->table('admissions')
                ->whereIn('facility_id', $facilityIds)
                ->whereNull('discharged_at')
                ->count();

            $pendingReferrals = $connection->table('network_referrals')
                ->where('network_id', $network->id)
                ->where('status', 'pending')
                ->count();

            $topDiagnoses = $connection->table('encounters')
                ->whereIn('facility_id', $facilityIds)
                ->whereBetween('created_at', [$from, $to])
                ->whereNotNull('primary_diagnosis_code')
                ->select('primary_diagnosis_code', 'primary_diagnosis_name',
                    DB::raw('COUNT(*) as count'))
                ->groupBy('primary_diagnosis_code', 'primary_diagnosis_name')
                ->orderByDesc('count')
                ->limit(20)
                ->get()
                ->toArray();

            return new NetworkStats(
                network_id: $network->id,
                network_name: $network->name,
                facility_count: count($facilityIds),
                total_revenue: (float) $revenue,
                total_patients: (int) $totalPatients,
                new_patients: (int) $newPatients,
                total_encounters: (int) $totalEncounters,
                total_beds: (int) $totalBeds,
                occupied_beds: (int) $occupiedBeds,
                bed_occupancy_rate: $totalBeds > 0 ? round(($occupiedBeds / $totalBeds) * 100, 1) : 0,
                pending_referrals: (int) $pendingReferrals,
                top_diagnoses: $topDiagnoses,
                period_from: $from,
                period_to: $to,
            );
        });
    }

    /**
     * Compare key metrics across all facilities in a network (benchmarking).
     *
     * @return FacilityComparison[]
     */
    public function compareFacilities(Network $network, ?Carbon $from = null, ?Carbon $to = null): array
    {
        $from ??= now()->startOfMonth();
        $to ??= now();
        $facilityIds = $network->facilityIds();

        $connection = DB::connection('mysql::read');

        // Revenue per facility
        $revenueByFacility = $connection->table('invoices')
            ->whereIn('facility_id', $facilityIds)
            ->whereBetween('created_at', [$from, $to])
            ->where('status', 'paid')
            ->select('facility_id', DB::raw('SUM(total_amount) as revenue'))
            ->groupBy('facility_id')
            ->pluck('revenue', 'facility_id');

        // Encounter count per facility
        $encountersByFacility = $connection->table('encounters')
            ->whereIn('facility_id', $facilityIds)
            ->whereBetween('created_at', [$from, $to])
            ->select('facility_id', DB::raw('COUNT(*) as encounters'))
            ->groupBy('facility_id')
            ->pluck('encounters', 'facility_id');

        // Patient count per facility
        $patientsByFacility = $connection->table('patients')
            ->whereIn('facility_id', $facilityIds)
            ->select('facility_id', DB::raw('COUNT(*) as patients'))
            ->groupBy('facility_id')
            ->pluck('patients', 'facility_id');

        // Bed occupancy per facility
        $bedsByFacility = $connection->table('facilities')
            ->whereIn('id', $facilityIds)
            ->pluck('bed_count', 'id');

        $occupancyByFacility = $connection->table('admissions')
            ->whereIn('facility_id', $facilityIds)
            ->whereNull('discharged_at')
            ->select('facility_id', DB::raw('COUNT(*) as occupied'))
            ->groupBy('facility_id')
            ->pluck('occupied', 'facility_id');

        // Build comparison objects
        $facilities = $connection->table('facilities')
            ->whereIn('id', $facilityIds)
            ->select('id', 'name', 'facility_type', 'state', 'city')
            ->get();

        return $facilities->map(fn ($f) => new FacilityComparison(
            facility_id: $f->id,
            facility_name: $f->name,
            facility_type: $f->facility_type,
            location: trim("{$f->city}, {$f->state}", ', '),
            revenue: (float) ($revenueByFacility[$f->id] ?? 0),
            encounter_count: (int) ($encountersByFacility[$f->id] ?? 0),
            patient_count: (int) ($patientsByFacility[$f->id] ?? 0),
            bed_count: (int) ($bedsByFacility[$f->id] ?? 0),
            occupied_beds: (int) ($occupancyByFacility[$f->id] ?? 0),
            bed_occupancy_rate: ($bedsByFacility[$f->id] ?? 0) > 0
                ? round((($occupancyByFacility[$f->id] ?? 0) / $bedsByFacility[$f->id]) * 100, 1)
                : 0,
        ))->toArray();
    }

    /**
     * Get disease surveillance data across the network (for public health monitoring).
     */
    public function getDiseaseSurveillance(Network $network, ?Carbon $from = null, ?Carbon $to = null): array
    {
        $from ??= now()->subDays(30);
        $to ??= now();
        $facilityIds = $network->facilityIds();

        return DB::connection('mysql::read')
            ->table('encounters')
            ->join('facilities', 'encounters.facility_id', '=', 'facilities.id')
            ->whereIn('encounters.facility_id', $facilityIds)
            ->whereBetween('encounters.created_at', [$from, $to])
            ->whereNotNull('encounters.primary_diagnosis_code')
            ->select(
                'encounters.primary_diagnosis_code as icd_code',
                'encounters.primary_diagnosis_name as diagnosis',
                'facilities.name as facility_name',
                'facilities.state',
                'facilities.city',
                DB::raw('COUNT(*) as case_count'),
                DB::raw('DATE(encounters.created_at) as report_date')
            )
            ->groupBy('icd_code', 'diagnosis', 'facility_name', 'state', 'city', 'report_date')
            ->orderByDesc('case_count')
            ->limit(100)
            ->get()
            ->toArray();
    }
}
```

#### 3.10.5 Network DTOs

```php
<?php
// app/Modules/Federation/DTOs/NetworkStats.php

namespace App\Modules\Federation\DTOs;

use Carbon\Carbon;

class NetworkStats
{
    public function __construct(
        public readonly int $network_id,
        public readonly string $network_name,
        public readonly int $facility_count,
        public readonly float $total_revenue,
        public readonly int $total_patients,
        public readonly int $new_patients,
        public readonly int $total_encounters,
        public readonly int $total_beds,
        public readonly int $occupied_beds,
        public readonly float $bed_occupancy_rate,
        public readonly int $pending_referrals,
        public readonly array $top_diagnoses,
        public readonly Carbon $period_from,
        public readonly Carbon $period_to,
    ) {}

    public function toArray(): array
    {
        return [
            'network_id' => $this->network_id,
            'network_name' => $this->network_name,
            'facility_count' => $this->facility_count,
            'total_revenue' => $this->total_revenue,
            'total_patients' => $this->total_patients,
            'new_patients' => $this->new_patients,
            'total_encounters' => $this->total_encounters,
            'total_beds' => $this->total_beds,
            'occupied_beds' => $this->occupied_beds,
            'bed_occupancy_rate' => $this->bed_occupancy_rate,
            'pending_referrals' => $this->pending_referrals,
            'top_diagnoses' => $this->top_diagnoses,
            'period_from' => $this->period_from->toDateString(),
            'period_to' => $this->period_to->toDateString(),
        ];
    }
}
```

```php
<?php
// app/Modules/Federation/DTOs/FacilityComparison.php

namespace App\Modules\Federation\DTOs;

class FacilityComparison
{
    public function __construct(
        public readonly int $facility_id,
        public readonly string $facility_name,
        public readonly string $facility_type,
        public readonly string $location,
        public readonly float $revenue,
        public readonly int $encounter_count,
        public readonly int $patient_count,
        public readonly int $bed_count,
        public readonly int $occupied_beds,
        public readonly float $bed_occupancy_rate,
    ) {}
}
```

#### 3.10.6 Network Controller & Dashboard Controller

```php
<?php
// app/Modules/Federation/Controllers/NetworkController.php

namespace App\Modules\Federation\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Federation\Models\Network;
use App\Modules\Federation\Models\NetworkReferral;
use App\Shared\Enums\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class NetworkController extends Controller
{
    /**
     * GET /networks
     * List all networks the current user has access to.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->hasRole(Role::SUPER_ADMIN)) {
            $networks = Network::withCount('facilities')->get();
        } else {
            $networks = $user->networks()
                ->withCount('facilities')
                ->get();
        }

        return Inertia::render('Federation/NetworkList', [
            'networks' => $networks,
        ]);
    }

    /**
     * GET /networks/{network}
     * Show network details with member facilities.
     */
    public function show(Network $network, Request $request)
    {
        $this->authorizeNetworkAccess($request->user(), $network);

        $network->load(['facilities' => function ($q) {
            $q->select('id', 'uuid', 'name', 'facility_type', 'city', 'state', 'bed_count', 'is_active', 'network_id')
              ->withCount('patients');
        }]);

        return Inertia::render('Federation/NetworkDetail', [
            'network' => $network,
        ]);
    }

    /**
     * POST /networks
     * Create a new hospital network (super_admin or network_admin).
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:200',
            'slug' => 'required|string|max:100|unique:networks',
            'network_type' => 'required|in:government,ngo,private_chain,faith_based,academic,military',
            'description' => 'nullable|string',
            'contact_email' => 'nullable|email',
            'state' => 'nullable|string|max:50',
        ]);

        $network = DB::transaction(function () use ($request) {
            $network = Network::create($request->only([
                'name', 'slug', 'network_type', 'description',
                'contact_email', 'contact_phone', 'headquarters_address', 'state',
            ]));

            // Assign creating user as network_admin
            $network->users()->attach($request->user()->id, [
                'role' => 'network_admin',
                'is_active' => true,
            ]);

            return $network;
        });

        return redirect()->route('networks.show', $network)
            ->with('success', 'Network created successfully.');
    }

    /**
     * POST /networks/{network}/facilities/{facility}/attach
     * Add a facility to a network.
     */
    public function attachFacility(Network $network, int $facilityId, Request $request)
    {
        $this->authorizeNetworkAccess($request->user(), $network);

        DB::table('facilities')
            ->where('id', $facilityId)
            ->update(['network_id' => $network->id]);

        return back()->with('success', 'Facility added to network.');
    }

    /**
     * POST /networks/{network}/facilities/{facility}/detach
     * Remove a facility from a network.
     */
    public function detachFacility(Network $network, int $facilityId, Request $request)
    {
        $this->authorizeNetworkAccess($request->user(), $network);

        DB::table('facilities')
            ->where('id', $facilityId)
            ->where('network_id', $network->id)
            ->update(['network_id' => null]);

        return back()->with('success', 'Facility removed from network.');
    }

    /**
     * POST /networks/{network}/referrals
     * Create a cross-facility referral within the network.
     */
    public function createReferral(Network $network, Request $request)
    {
        $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'destination_facility_id' => 'required|exists:facilities,id',
            'referral_reason' => 'required|string',
            'specialty' => 'nullable|string|max:100',
            'urgency' => 'required|in:routine,urgent,emergency',
            'clinical_summary' => 'nullable|string',
        ]);

        // Verify destination is in the same network
        $destinationInNetwork = DB::table('facilities')
            ->where('id', $request->destination_facility_id)
            ->where('network_id', $network->id)
            ->exists();

        if (! $destinationInNetwork) {
            abort(422, 'Destination facility is not in this network.');
        }

        $referral = NetworkReferral::create([
            'network_id' => $network->id,
            'patient_id' => $request->patient_id,
            'source_facility_id' => app('tenant')->id(),
            'destination_facility_id' => $request->destination_facility_id,
            'referring_doctor_id' => $request->user()->id,
            'referral_reason' => $request->referral_reason,
            'specialty' => $request->specialty,
            'urgency' => $request->urgency,
            'clinical_summary' => $request->clinical_summary,
            'status' => 'pending',
        ]);

        // TODO: Dispatch ReferralCreated notification to destination facility

        return back()->with('success', 'Referral submitted successfully.');
    }

    private function authorizeNetworkAccess($user, Network $network): void
    {
        if ($user->hasRole(Role::SUPER_ADMIN)) {
            return;
        }

        $hasAccess = DB::table('network_user')
            ->where('network_id', $network->id)
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->exists();

        if (! $hasAccess) {
            abort(403, 'You do not have access to this network.');
        }
    }
}
```

```php
<?php
// app/Modules/Federation/Controllers/NetworkDashboardController.php

namespace App\Modules\Federation\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Federation\Models\Network;
use App\Modules\Federation\Services\NetworkAggregationService;
use App\Shared\Enums\Role;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NetworkDashboardController extends Controller
{
    public function __construct(
        private NetworkAggregationService $aggregation
    ) {}

    /**
     * GET /networks/{network}/dashboard
     * Main network dashboard with aggregate stats and facility comparison.
     */
    public function index(Network $network, Request $request)
    {
        $this->authorizeNetworkAccess($request->user(), $network);

        $from = $request->date('from') ?? now()->startOfMonth();
        $to = $request->date('to') ?? now();

        $stats = $this->aggregation->getNetworkStats($network, $from, $to);
        $comparison = $this->aggregation->compareFacilities($network, $from, $to);

        return Inertia::render('Federation/NetworkDashboard', [
            'network' => $network->only('id', 'uuid', 'name', 'network_type', 'logo_url'),
            'stats' => $stats->toArray(),
            'facilityComparison' => $comparison,
            'filters' => [
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
            ],
        ]);
    }

    /**
     * GET /networks/{network}/surveillance
     * Disease surveillance dashboard for public health monitoring.
     */
    public function surveillance(Network $network, Request $request)
    {
        $this->authorizeNetworkAccess($request->user(), $network);

        $from = $request->date('from') ?? now()->subDays(30);
        $to = $request->date('to') ?? now();

        $data = $this->aggregation->getDiseaseSurveillance($network, $from, $to);

        return Inertia::render('Federation/DiseaseSurveillance', [
            'network' => $network->only('id', 'uuid', 'name'),
            'surveillance' => $data,
            'filters' => [
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
            ],
        ]);
    }

    /**
     * GET /networks/{network}/reports/export
     * Export network report as CSV/PDF.
     */
    public function export(Network $network, Request $request)
    {
        $this->authorizeNetworkAccess($request->user(), $network);

        $from = $request->date('from') ?? now()->startOfMonth();
        $to = $request->date('to') ?? now();
        $format = $request->input('format', 'csv');

        $stats = $this->aggregation->getNetworkStats($network, $from, $to);
        $comparison = $this->aggregation->compareFacilities($network, $from, $to);

        if ($format === 'csv') {
            return response()->streamDownload(function () use ($stats, $comparison) {
                $handle = fopen('php://output', 'w');

                // Header section
                fputcsv($handle, ['Network Report: ' . $stats->network_name]);
                fputcsv($handle, ['Period', $stats->period_from . ' to ' . $stats->period_to]);
                fputcsv($handle, []);

                // Summary
                fputcsv($handle, ['Metric', 'Value']);
                fputcsv($handle, ['Total Revenue (₦)', number_format($stats->total_revenue, 2)]);
                fputcsv($handle, ['Total Patients', $stats->total_patients]);
                fputcsv($handle, ['New Patients', $stats->new_patients]);
                fputcsv($handle, ['Total Encounters', $stats->total_encounters]);
                fputcsv($handle, ['Bed Occupancy Rate', $stats->bed_occupancy_rate . '%']);
                fputcsv($handle, ['Pending Referrals', $stats->pending_referrals]);
                fputcsv($handle, []);

                // Facility comparison
                fputcsv($handle, ['Facility', 'Type', 'Location', 'Revenue (₦)',
                    'Encounters', 'Patients', 'Beds', 'Occupancy %']);
                foreach ($comparison as $fc) {
                    fputcsv($handle, [
                        $fc->facility_name, $fc->facility_type, $fc->location,
                        number_format($fc->revenue, 2), $fc->encounter_count,
                        $fc->patient_count, $fc->bed_count, $fc->bed_occupancy_rate . '%',
                    ]);
                }

                fclose($handle);
            }, "network-report-{$network->slug}.csv", [
                'Content-Type' => 'text/csv',
            ]);
        }

        // For PDF: use a queued job with DomPDF or a dedicated report service
        return back()->with('info', 'PDF export queued. You will receive a download link.');
    }

    private function authorizeNetworkAccess($user, Network $network): void
    {
        if ($user->hasRole(Role::SUPER_ADMIN)) {
            return;
        }

        $hasAccess = \DB::table('network_user')
            ->where('network_id', $network->id)
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->exists();

        if (! $hasAccess) {
            abort(403, 'You do not have access to this network.');
        }
    }
}
```

#### 3.10.7 User Model Extensions for Federation

```php
<?php
// Add to app/Modules/Auth/Models/User.php (or app/Shared/Traits/HasNetworks.php)

use App\Modules\Federation\Models\Network;

// ─── Network/Federation Relationships ──────────────────────────

/**
 * Networks the user belongs to (as network_admin or network_analyst).
 */
public function networks(): BelongsToMany
{
    return $this->belongsToMany(Network::class, 'network_user')
        ->withPivot('role', 'is_active')
        ->wherePivot('is_active', true)
        ->withTimestamps();
}

/**
 * Get the user's active network ID (for network-scoped queries).
 * Returns the first active network. For users in multiple networks,
 * the active network can be switched via session.
 */
public function activeNetworkId(): ?int
{
    // Check session for explicitly selected network
    $sessionNetworkId = session('active_network_id');
    if ($sessionNetworkId) {
        return $sessionNetworkId;
    }

    // Default to first network
    return $this->networks()->first()?->id;
}

/**
 * Switch active network context (for users belonging to multiple networks).
 */
public function switchNetwork(int $networkId): void
{
    // Verify user belongs to this network
    $belongs = $this->networks()->where('networks.id', $networkId)->exists();
    if (! $belongs) {
        abort(403, 'You do not belong to this network.');
    }

    session(['active_network_id' => $networkId]);
}
```

#### 3.10.8 Network Dashboard React Component

```tsx
// resources/js/Pages/Federation/NetworkDashboard.tsx

import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { DataTable, type DataTableColumn } from '@/Components/common/DataTable';
import { Badge } from '@/Components/ui/badge';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, Title, Tooltip, Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, ArcElement, Title, Tooltip, Legend
);

interface NetworkStats {
    network_name: string;
    facility_count: number;
    total_revenue: number;
    total_patients: number;
    new_patients: number;
    total_encounters: number;
    total_beds: number;
    occupied_beds: number;
    bed_occupancy_rate: number;
    pending_referrals: number;
    top_diagnoses: { primary_diagnosis_code: string; primary_diagnosis_name: string; count: number }[];
    period_from: string;
    period_to: string;
}

interface FacilityComparison {
    facility_id: number;
    facility_name: string;
    facility_type: string;
    location: string;
    revenue: number;
    encounter_count: number;
    patient_count: number;
    bed_count: number;
    occupied_beds: number;
    bed_occupancy_rate: number;
}

interface NetworkDashboardProps {
    network: { id: number; uuid: string; name: string; network_type: string; logo_url: string | null };
    stats: NetworkStats;
    facilityComparison: FacilityComparison[];
    filters: { from: string; to: string };
}

// ─── Facility Comparison Column Definitions ─────────────────────────
const facilityColumns: DataTableColumn<FacilityComparison>[] = [
    { key: 'facility_name', label: 'Facility', sortable: true, pinned: true },
    { key: 'facility_type', label: 'Type', sortable: true,
      render: (row) => <span className="capitalize">{row.facility_type}</span> },
    { key: 'location', label: 'Location', sortable: true },
    { key: 'revenue', label: 'Revenue (₦)', sortable: true, align: 'right',
      render: (row) => `₦${row.revenue.toLocaleString()}` },
    { key: 'encounter_count', label: 'Encounters', sortable: true, align: 'right' },
    { key: 'patient_count', label: 'Patients', sortable: true, align: 'right' },
    { key: 'bed_count', label: 'Beds', sortable: true, align: 'right' },
    { key: 'bed_occupancy_rate', label: 'Occupancy', sortable: true, align: 'right',
      render: (row) => (
        <Badge className={
            row.bed_occupancy_rate > 90 ? 'bg-destructive/10 text-destructive' :
            row.bed_occupancy_rate > 70 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
            'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
        }>
            {row.bed_occupancy_rate}%
        </Badge>
      ),
      exportValue: (row) => `${row.bed_occupancy_rate}%`,
    },
];

export default function NetworkDashboard({ network, stats, facilityComparison, filters }: NetworkDashboardProps) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);

    const applyFilters = () => {
        router.get(`/networks/${network.uuid}/dashboard`, { from, to }, { preserveState: true });
    };

    // Revenue comparison chart
    const revenueChartData = {
        labels: facilityComparison.map(f => f.facility_name),
        datasets: [{
            label: 'Revenue (₦)',
            data: facilityComparison.map(f => f.revenue),
            backgroundColor: 'hsl(var(--primary) / 0.7)',
        }],
    };

    // Bed occupancy chart — semantic colors with dark-mode-safe CSS variables
    const occupancyChartData = {
        labels: facilityComparison.filter(f => f.bed_count > 0).map(f => f.facility_name),
        datasets: [{
            label: 'Occupancy Rate (%)',
            data: facilityComparison.filter(f => f.bed_count > 0).map(f => f.bed_occupancy_rate),
            backgroundColor: facilityComparison.filter(f => f.bed_count > 0).map(f =>
                f.bed_occupancy_rate > 90 ? 'hsl(var(--destructive) / 0.7)' :
                f.bed_occupancy_rate > 70 ? 'hsl(var(--chart-4) / 0.7)' :
                'hsl(var(--chart-2) / 0.7)'
            ),
        }],
    };

    // Top diagnoses chart — use --chart-N CSS variables
    const diagnosisChartData = {
        labels: stats.top_diagnoses.slice(0, 10).map(d => d.primary_diagnosis_name),
        datasets: [{
            data: stats.top_diagnoses.slice(0, 10).map(d => d.count),
            backgroundColor: [
                'hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))',
                'hsl(var(--chart-4))', 'hsl(var(--chart-5))', 'hsl(var(--primary) / 0.6)',
                'hsl(var(--chart-1) / 0.6)', 'hsl(var(--chart-2) / 0.6)',
                'hsl(var(--chart-3) / 0.6)', 'hsl(var(--chart-4) / 0.6)',
            ],
        }],
    };

    // Wrap facilityComparison in a fake paginated response for DataTable
    const paginatedFacilities = {
        data: facilityComparison,
        current_page: 1,
        last_page: 1,
        per_page: facilityComparison.length,
        total: facilityComparison.length,
        from: 1,
        to: facilityComparison.length,
        links: [],
    };

    return (
        <AuthenticatedLayout>
            <Head title={`${network.name} — Network Dashboard`} />

            <div className="py-6 space-y-6">
                {/* Network Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {network.logo_url && (
                            <img src={network.logo_url} alt="" className="h-12 w-12 rounded-lg" />
                        )}
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">{network.name}</h1>
                            <p className="text-sm text-muted-foreground capitalize">
                                {network.network_type.replace('_', ' ')} — {stats.facility_count} facilities
                            </p>
                        </div>
                    </div>

                    {/* Date Range Filter */}
                    <div className="flex items-center gap-2">
                        <input type="date" value={from} onChange={e => setFrom(e.target.value)}
                            className="rounded-md border-input text-sm" />
                        <span className="text-muted-foreground">to</span>
                        <input type="date" value={to} onChange={e => setTo(e.target.value)}
                            className="rounded-md border-input text-sm" />
                        <button onClick={applyFilters}
                            className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground hover:bg-primary/90">
                            Apply
                        </button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <KPICard label="Total Revenue" value={`₦${stats.total_revenue.toLocaleString()}`} />
                    <KPICard label="Total Patients" value={stats.total_patients.toLocaleString()} />
                    <KPICard label="New Patients" value={stats.new_patients.toLocaleString()} />
                    <KPICard label="Encounters" value={stats.total_encounters.toLocaleString()} />
                    <KPICard label="Bed Occupancy"
                        value={`${stats.bed_occupancy_rate}%`}
                        alert={stats.bed_occupancy_rate > 90} />
                    <KPICard label="Pending Referrals" value={stats.pending_referrals.toString()}
                        alert={stats.pending_referrals > 10} />
                </div>

                {/* Charts Row 1: Revenue + Occupancy */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-card text-card-foreground p-6 rounded-lg shadow">
                        <h3 className="text-lg font-semibold mb-4">Revenue by Facility</h3>
                        <Bar data={revenueChartData} options={{
                            indexAxis: 'y',
                            plugins: { legend: { display: false } },
                        }} />
                    </div>
                    <div className="bg-card text-card-foreground p-6 rounded-lg shadow">
                        <h3 className="text-lg font-semibold mb-4">Bed Occupancy by Facility</h3>
                        <Bar data={occupancyChartData} options={{
                            plugins: { legend: { display: false } },
                            scales: { y: { max: 100 } },
                        }} />
                    </div>
                </div>

                {/* Charts Row 2: Top Diagnoses */}
                <div className="bg-card text-card-foreground p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold mb-4">
                        Top 10 Diagnoses Across Network
                    </h3>
                    <div className="max-w-md mx-auto">
                        <Doughnut data={diagnosisChartData} />
                    </div>
                </div>

                {/* Facility Comparison — uses shared DataTable with dense mode */}
                <div className="space-y-2">
                    <h3 className="text-lg font-semibold">Facility Comparison</h3>
                    <DataTable
                        data={paginatedFacilities}
                        columns={facilityColumns}
                        dense
                        striped
                        searchPlaceholder="Search facilities..."
                        hidePagination
                        exportOptions={{
                            filename: `${network.name}-facility-comparison`,
                            formats: ['csv', 'xlsx'],
                        }}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

function KPICard({ label, value, alert = false }: { label: string; value: string; alert?: boolean }) {
    return (
        <div className={`rounded-lg p-4 shadow ${alert ? 'bg-destructive/10 border border-destructive/20' : 'bg-card'}`}>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className={`text-xl font-bold ${alert ? 'text-destructive' : 'text-foreground'}`}>{value}</p>
        </div>
    );
}
```

#### 3.10.9 Federation Module Routes

```php
<?php
// app/Modules/Federation/routes.php

use App\Modules\Federation\Controllers\NetworkController;
use App\Modules\Federation\Controllers\NetworkDashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {

    // Network CRUD (super_admin + network_admin)
    Route::get('/networks', [NetworkController::class, 'index'])->name('networks.index');
    Route::post('/networks', [NetworkController::class, 'store'])->name('networks.store');
    Route::get('/networks/{network}', [NetworkController::class, 'show'])->name('networks.show');

    // Facility membership
    Route::post('/networks/{network}/facilities/{facility}/attach',
        [NetworkController::class, 'attachFacility'])->name('networks.facilities.attach');
    Route::post('/networks/{network}/facilities/{facility}/detach',
        [NetworkController::class, 'detachFacility'])->name('networks.facilities.detach');

    // Cross-facility referrals
    Route::post('/networks/{network}/referrals',
        [NetworkController::class, 'createReferral'])->name('networks.referrals.store');

    // Network dashboards (network_admin + network_analyst)
    Route::get('/networks/{network}/dashboard',
        [NetworkDashboardController::class, 'index'])->name('networks.dashboard');
    Route::get('/networks/{network}/surveillance',
        [NetworkDashboardController::class, 'surveillance'])->name('networks.surveillance');
    Route::get('/networks/{network}/reports/export',
        [NetworkDashboardController::class, 'export'])->name('networks.reports.export');
});
```

#### 3.10.10 Federation Config

```php
<?php
// config/federation.php

return [
    /*
    |--------------------------------------------------------------------------
    | Federation / Hospital Network Settings
    |--------------------------------------------------------------------------
    */

    // Whether federation features are enabled globally
    'enabled' => env('FEDERATION_ENABLED', true),

    // Default cache TTL for network aggregate stats (minutes)
    'stats_cache_ttl' => env('FEDERATION_STATS_CACHE_TTL', 15),

    // Maximum facilities per network
    'max_facilities_per_network' => env('FEDERATION_MAX_FACILITIES', 100),

    // Data sharing defaults
    'data_sharing' => [
        // Whether patient data can be shared across facilities in a network
        'patient_data' => env('FEDERATION_PATIENT_DATA_SHARING', false),

        // Require explicit patient consent before sharing
        'require_consent' => env('FEDERATION_REQUIRE_CONSENT', true),

        // Default consent scope when sharing is enabled
        'default_scope' => env('FEDERATION_DEFAULT_CONSENT_SCOPE', 'referral_only'),
    ],

    // Network report export settings
    'reports' => [
        'max_date_range_days' => 365,
        'csv_enabled' => true,
        'pdf_enabled' => false,  // Requires DomPDF; enable when configured
    ],
];
```

**Output:**
- ✅ Hospital network/federation model with `networks` table
- ✅ Facility membership management (attach/detach)
- ✅ Network-level RBAC (`network_admin`, `network_analyst`) with scope enforcement
- ✅ Cross-facility aggregated dashboards (revenue, patients, encounters, beds)
- ✅ Facility comparison/benchmarking table and charts
- ✅ Disease surveillance across network (public health monitoring)
- ✅ Cross-facility patient referrals with status tracking
- ✅ Patient data sharing with consent management
- ✅ CSV export for network reports
- ✅ Network statistics cached (15-min TTL) on read replicas
- ✅ Feature-flagged per facility via Laravel Pennant

---

## Phase 4-8: Inpatient, Insurance, Operations, Analytics, Advanced

(See original PRD for detailed business specifications - same logic applies with Laravel patterns)

---

## WAN Dependency & Graceful Degradation

> **Critical:** IHMS is designed for on-premise LAN-first deployment in Nigerian hospitals
> where internet connectivity can be unreliable. All AI and voice transcription features
> use cloud APIs (OpenAI) exclusively — **no local AI is installed**. This ensures the
> highest quality clinical decision support using the latest models, because we are
> dealing with human lives.

### Feature Degradation Matrix

| Feature | LAN Only (No Internet) | LAN + WAN (Internet Available) |
|---------|------------------------|--------------------------------|
| **Patient Registration** | ✅ Full functionality | ✅ Full functionality |
| **Billing & Invoicing** | ✅ Full functionality | ✅ Full functionality |
| **Queue Management** | ✅ Full functionality | ✅ Full functionality |
| **Encounter / EMR** | ✅ Full functionality | ✅ Full functionality |
| **Prescriptions** | ✅ Full functionality | ✅ Full functionality |
| **Lab Orders & Results** | ✅ Full functionality | ✅ Full functionality |
| **Inventory Management** | ✅ Full functionality | ✅ Full functionality |
| **Inpatient / Wards** | ✅ Full functionality | ✅ Full functionality |
| **Reports & Dashboards** | ✅ Full functionality | ✅ Full functionality |
| **ICD-11 Coding** | ✅ Local cache + Docker API | ✅ Local cache + Docker API |
| **Voice Dictation** | ⚠️ Web Speech API only (browser-native, basic accuracy) | ✅ OpenAI Whisper API (high accuracy) |
| **AI Diagnostics** | ❌ Unavailable — button disabled with "Internet required" tooltip | ✅ OpenAI GPT-4o (full clinical decision support) |
| **SMS Notifications** | ❌ Queued for delivery when WAN returns | ✅ Sent immediately via Termii |
| **Email Notifications** | ❌ Queued for delivery when WAN returns | ✅ Sent immediately |
| **Offsite Backup** | ❌ Queued — local backup continues | ✅ S3/Backblaze offsite sync |
| **Sentry Error Tracking** | ❌ Errors logged locally only | ✅ Errors sent to Sentry |
| **Federation Dashboards** | ✅ Uses cached data (15-min TTL) | ✅ Live aggregation |

### WAN Status Detection

```tsx
// resources/js/Hooks/useWanStatus.ts

import { useState, useEffect, useCallback } from 'react';

/**
 * Detects internet (WAN) connectivity by pinging the OpenAI API health endpoint.
 * Returns { isOnline, lastChecked } — polls every 30 seconds.
 */
export function useWanStatus(pollIntervalMs = 30_000) {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [lastChecked, setLastChecked] = useState<Date>(new Date());

    const checkWan = useCallback(async () => {
        try {
            // Lightweight ping to verify actual internet (not just LAN)
            const response = await fetch('/api/v1/health/wan', {
                method: 'GET',
                signal: AbortSignal.timeout(5000),
            });
            setIsOnline(response.ok);
        } catch {
            setIsOnline(false);
        }
        setLastChecked(new Date());
    }, []);

    useEffect(() => {
        checkWan();
        const interval = setInterval(checkWan, pollIntervalMs);

        window.addEventListener('online', checkWan);
        window.addEventListener('offline', () => setIsOnline(false));

        return () => {
            clearInterval(interval);
            window.removeEventListener('online', checkWan);
            window.removeEventListener('offline', () => setIsOnline(false));
        };
    }, [checkWan, pollIntervalMs]);

    return { isOnline, lastChecked, recheckNow: checkWan };
}
```

### WAN Health Check Endpoint

```php
<?php
// app/Http/Controllers/HealthController.php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;

class HealthController extends Controller
{
    /**
     * GET /api/v1/health/wan
     *
     * Check if the server has internet connectivity (for OpenAI API).
     * Cached for 30 seconds to avoid excessive external pings.
     */
    public function wan(): JsonResponse
    {
        $isOnline = cache()->remember('wan_status', 30, function () {
            try {
                $response = Http::timeout(3)->head('https://api.openai.com');
                return $response->successful() || $response->status() === 401;
            } catch (\Exception $e) {
                return false;
            }
        });

        return response()->json([
            'online' => $isOnline,
            'checked_at' => now()->toISOString(),
        ]);
    }
}
```

### Offline-Aware AI Diagnostic Panel

> The `AIDiagnosticPanel` component checks WAN status before showing the "Run AI Diagnosis" button.
> When offline, the button is disabled with a clear message explaining that internet is required.

```tsx
// In AIDiagnosticPanel.tsx — add WAN awareness

import { useWanStatus } from '@/Hooks/useWanStatus';

// Inside the component:
const { isOnline } = useWanStatus();

// Replace the Run AI Diagnostics button with:
<Button
    onClick={runDiagnostics}
    disabled={loading || !isOnline}
    className="w-full"
    title={!isOnline ? 'Internet connection required for AI diagnostics' : ''}
>
    {loading ? (
        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</>
    ) : !isOnline ? (
        <><BrainCircuit className="mr-2 h-4 w-4" /> AI Diagnostics (Internet Required)</>
    ) : (
        <><BrainCircuit className="mr-2 h-4 w-4" /> Run AI Diagnosis</>
    )}
</Button>
```

### Offline-Aware Voice Input

> The `VoiceInput` component automatically falls back to Web Speech API when offline.
> When online, it uses OpenAI Whisper API for higher accuracy medical transcription.

```tsx
// In VoiceInput.tsx — add automatic fallback logic

import { useWanStatus } from '@/Hooks/useWanStatus';

// Inside the component:
const { isOnline } = useWanStatus();

// Modify toggleListening to auto-select provider:
const toggleListening = () => {
    if (isListening) {
        stopListening();
    } else if (useWhisper && isOnline) {
        // High-accuracy Whisper API when internet is available
        startWhisperRecording();
    } else {
        // Offline fallback: browser Web Speech API (webkitSpeechRecognition)
        startWebSpeechAPI();
    }
};

// Show indicator of which mode is active:
{isListening && (
    <div className="mt-1 flex items-center gap-1 text-xs text-destructive">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-destructive" />
        Listening ({isOnline ? 'Whisper AI' : 'Browser Speech'})...
    </div>
)}
```

### Queue & Retry for WAN-Dependent Jobs

> SMS, email, and offsite backup jobs are queued and automatically retried when WAN returns.
> AI diagnostic requests fail immediately with a clear error (not queued) because doctors
> need real-time responses during consultations.

```php
<?php
// app/Shared/Middleware/RequiresWan.php

namespace App\Shared\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class RequiresWan
{
    /**
     * Middleware to check WAN availability before processing AI/voice API requests.
     * Returns 503 Service Unavailable when internet is not available.
     */
    public function handle(Request $request, Closure $next)
    {
        $isOnline = Cache::get('wan_status', false);

        if (!$isOnline) {
            return response()->json([
                'success' => false,
                'message' => 'Internet connection required for this feature. Please check your WAN connectivity.',
                'code' => 'WAN_UNAVAILABLE',
            ], 503);
        }

        return $next($request);
    }
}

// Apply to AI and Voice routes:
// Route::middleware(['auth:sanctum', 'requires-wan'])->prefix('api/v1/ai')->group(...)
// Route::middleware(['auth:sanctum', 'requires-wan'])->prefix('api/v1/voice')->group(...)
```

---

## OpenAI API Cost Estimation & Budgeting

> **Important:** Since all AI and voice transcription features use OpenAI cloud APIs exclusively,
> API costs must be budgeted per facility. This section provides cost estimates and
> controls to prevent unexpected charges.

### Pricing Reference (as of February 2026)

| API | Model | Input Cost | Output Cost | Notes |
|-----|-------|-----------|-------------|-------|
| **Chat Completions** | GPT-4o | $2.50 / 1M tokens | $10.00 / 1M tokens | Used for AI diagnostics |
| **Chat Completions** | GPT-4o-mini | $0.15 / 1M tokens | $0.60 / 1M tokens | Budget fallback option |
| **Audio Transcription** | Whisper-1 | $0.006 / minute | — | Used for voice-to-text |

> **Note:** OpenAI pricing changes periodically. Monitor [openai.com/pricing](https://openai.com/pricing)
> and update the cost estimates in this document accordingly.

### Cost Estimation per Facility

| Scenario | Monthly Volume | Est. Cost (GPT-4o) | Est. Cost (GPT-4o-mini) |
|----------|---------------|---------------------|------------------------|
| **Small Clinic** (5 doctors, 30 patients/day) | ~900 AI diagnostics, ~1,800 min voice | $45–$70 | $5–$10 |
| **Medium Hospital** (20 doctors, 150 patients/day) | ~4,500 AI diagnostics, ~9,000 min voice | $200–$350 | $25–$50 |
| **Large Hospital** (50 doctors, 500 patients/day) | ~15,000 AI diagnostics, ~30,000 min voice | $700–$1,200 | $80–$150 |

**Assumptions:**
- ~1 AI diagnostic request per encounter (~2,000 tokens input + ~1,500 tokens output average)
- ~2 minutes of voice transcription per encounter
- Not every encounter uses AI or voice — adoption rates of 60% voice and 50% AI assumed

### Cost Control Implementation

```php
<?php
// app/Modules/AI/Services/ApiCostTracker.php

namespace App\Modules\AI\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class ApiCostTracker
{
    /**
     * Track API usage per facility per month.
     * Prevents runaway costs by enforcing monthly limits.
     */
    public function trackUsage(int $facilityId, string $service, int $tokens = 0, float $audioMinutes = 0): void
    {
        $monthKey = now()->format('Y-m');
        $cacheKey = "api_usage:{$facilityId}:{$monthKey}:{$service}";

        $current = Cache::get($cacheKey, ['tokens' => 0, 'audio_minutes' => 0, 'requests' => 0]);
        $current['tokens'] += $tokens;
        $current['audio_minutes'] += $audioMinutes;
        $current['requests'] += 1;

        Cache::put($cacheKey, $current, now()->endOfMonth());
    }

    /**
     * Check if facility has exceeded its monthly API budget.
     */
    public function hasExceededBudget(int $facilityId): bool
    {
        $monthKey = now()->format('Y-m');
        $aiUsage = Cache::get("api_usage:{$facilityId}:{$monthKey}:ai", ['tokens' => 0]);
        $voiceUsage = Cache::get("api_usage:{$facilityId}:{$monthKey}:voice", ['audio_minutes' => 0]);

        $maxTokens = config('ihms.ai.monthly_token_limit', 5_000_000);  // ~$25 at GPT-4o rates
        $maxAudioMinutes = config('ihms.ai.monthly_audio_limit', 10_000); // ~$60 at Whisper rates

        return $aiUsage['tokens'] > $maxTokens || $voiceUsage['audio_minutes'] > $maxAudioMinutes;
    }

    /**
     * Get usage summary for a facility (for admin dashboard).
     */
    public function getUsageSummary(int $facilityId): array
    {
        $monthKey = now()->format('Y-m');

        return [
            'month' => $monthKey,
            'ai' => Cache::get("api_usage:{$facilityId}:{$monthKey}:ai", [
                'tokens' => 0, 'requests' => 0,
            ]),
            'voice' => Cache::get("api_usage:{$facilityId}:{$monthKey}:voice", [
                'audio_minutes' => 0, 'requests' => 0,
            ]),
            'estimated_cost_usd' => $this->estimateCost($facilityId, $monthKey),
        ];
    }

    private function estimateCost(int $facilityId, string $monthKey): float
    {
        $ai = Cache::get("api_usage:{$facilityId}:{$monthKey}:ai", ['tokens' => 0]);
        $voice = Cache::get("api_usage:{$facilityId}:{$monthKey}:voice", ['audio_minutes' => 0]);

        // GPT-4o: ~$12.50 per 1M tokens (blended input/output)
        $aiCost = ($ai['tokens'] / 1_000_000) * 12.50;
        // Whisper: $0.006 per minute
        $voiceCost = $voice['audio_minutes'] * 0.006;

        return round($aiCost + $voiceCost, 2);
    }
}
```

### Environment Configuration for Cost Limits

```env
# ─── API Cost Controls ───────────────────────────────
AI_MONTHLY_TOKEN_LIMIT=5000000              # Tokens per facility per month (~$25-$60)
AI_MONTHLY_AUDIO_LIMIT=10000                # Whisper minutes per facility per month (~$60)
AI_COST_ALERT_THRESHOLD=0.8                 # Alert facility admin at 80% of budget
```

### API Key Security

| Concern | Implementation |
|---------|----------------|
| **Storage** | `OPENAI_API_KEY` in `.env` only; never in code, config cache, or logs |
| **Rotation** | Rotate API key monthly via OpenAI dashboard; update `.env` and restart |
| **Monitoring** | Track usage via `ApiCostTracker`; alert on unusual spikes |
| **Rate Limiting** | Apply `throttle:10,1` middleware to AI endpoints (10 requests/minute per user) |
| **Budget Alerts** | `ApiCostTracker` checks budget before each request; blocks if exceeded |
| **Audit Trail** | Every API call logged in `ai_diagnostic_logs` / `voice_transcriptions` with token count |

---

## Success Metrics by Phase

| Phase | Target Completion | Key Metrics |
|-------|-------------------|-------------|
| **Phase 1** | Week 6 | System running, auth working, 1+ test facility |
| **Phase 2** | Week 14 | 10+ facilities, 10,000+ invoices/month |
| **Phase 3** | Week 26 | 50+ facilities with EMR, voice-to-text active, AI diagnostics deployed, >60% voice adoption, >80% AI acceptance rate |
| **Phase 4** | Week 36 | 20+ hospitals with inpatient, 500+ beds managed |
| **Phase 5** | Week 44 | 3+ HMO integrations, ₦100M+ claims processed |
| **Phase 6** | Week 52 | Full operations suite deployed |
| **Phase 7** | Week 58 | Analytics dashboards with AI insights used daily, 3+ hospital networks federated with cross-facility reporting |
| **Phase 8** | Week 70 | 5+ teaching hospitals onboarded, AI models fine-tuned, 10+ facilities in federated networks, network referral workflow active |

---

## Appendix A: API Response Format (for Sanctum API routes)

```php
<?php
// app/Shared/Traits/ApiResponses.php

namespace App\Shared\Traits;

trait ApiResponses
{
    protected function success(mixed $data, array $meta = []): \Illuminate\Http\JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $data,
            'meta' => $meta ?: null,
        ]);
    }

    protected function error(string $message, string $code = 'ERROR', int $status = 400): \Illuminate\Http\JsonResponse
    {
        return response()->json([
            'success' => false,
            'message' => $message,
            'code' => $code,
        ], $status);
    }
}
```

---

## Appendix B: Environment Variables (.env)

```env
APP_NAME="Nigerian IHMS"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_TIMEZONE=Africa/Lagos
APP_URL=https://ihms.local  # On-premise LAN hostname

# Deployment Mode
IHMS_DEPLOYMENT=on-premise  # On-premise LAN-first; cloud used only for offsite backup

# ─── Initial Super Admin (used by SuperAdminSeeder) ──
SUPER_ADMIN_EMAIL=admin@ihms.local
SUPER_ADMIN_NAME="System Administrator"
SUPER_ADMIN_PASSWORD=changeme123!

# ─── Database (Primary - Write) ───────────────────────
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ihms
DB_USERNAME=ihms_user
DB_PASSWORD=secure_password

# ─── Database (Read Replicas — Optional) ─────────────
# Single database is acceptable for initial deployment.
# Leave empty — system falls back to primary automatically.
# Add read replicas later when query volume demands it.
DB_READ_HOST_1=
DB_READ_HOST_2=
DB_STICKY=true  # Ensures reads-after-writes hit primary within same request

# ─── Redis (Sessions, Cache, Queue) ──────────────────
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# ─── Session ─────────────────────────────────────────
SESSION_DRIVER=redis
SESSION_LIFETIME=120

# ─── Queue ───────────────────────────────────────────
QUEUE_CONNECTION=redis

# ─── Cache ───────────────────────────────────────────
CACHE_STORE=redis

# ─── Filesystem ──────────────────────────────────────
FILESYSTEM_DISK=local

# ─── Search Engine (Meilisearch — On-Premise) ────────
SCOUT_DRIVER=meilisearch
MEILISEARCH_HOST=http://127.0.0.1:7700
MEILISEARCH_KEY=your-master-key

# ─── Monitoring ──────────────────────────────────────
PULSE_ENABLED=true
SENTRY_LARAVEL_DSN=  # Leave empty to disable; set when WAN available
SENTRY_TRACES_SAMPLE_RATE=0.1

# ─── Mail ────────────────────────────────────────────
MAIL_MAILER=smtp
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=noreply@example.com
MAIL_PASSWORD=password
MAIL_ENCRYPTION=tls

# ─── Broadcasting (for real-time features) ───────────
BROADCAST_CONNECTION=reverb  # Laravel Reverb for on-premise WebSocket
REVERB_APP_ID=ihms
REVERB_APP_KEY=ihms-key
REVERB_APP_SECRET=ihms-secret
REVERB_HOST=127.0.0.1
REVERB_PORT=8080

# ─── SMS Gateway ─────────────────────────────────────
SMS_PROVIDER=termii
TERMII_API_KEY=
TERMII_SENDER_ID=IHMS

# ─── Backup (spatie/laravel-backup) ──────────────────
BACKUP_LOCAL_DISK=/mnt/backup  # Secondary local drive
BACKUP_OFFSITE_ENABLED=true
BACKUP_OFFSITE_DISK=s3                          # S3-compatible: aws, backblaze, digitalocean
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=af-south-1
AWS_BUCKET=ihms-backups
AWS_ENDPOINT=                                   # Set for Backblaze/DO Spaces
BACKUP_RETENTION_DAYS=30

# ─── Data Archival ───────────────────────────────────
ARCHIVAL_ENABLED=true
ARCHIVAL_RETENTION_MONTHS=24

# ─── AI Engine (Clinical Decision Support — OpenAI API Only) ──
# AI features require internet connectivity. When WAN is unavailable,
# AI diagnostics are disabled; voice falls back to browser Web Speech API.
OPENAI_API_KEY=                                 # Required — obtain from platform.openai.com
OPENAI_MODEL=gpt-4o                             # OpenAI model to use
AI_MAX_TOKENS=4096
AI_TEMPERATURE=0.2

# ─── Voice-to-Text Engine (OpenAI Whisper API) ───────────────
# Server-side transcription via OpenAI Whisper API (requires internet).
# Frontend automatically falls back to browser Web Speech API when offline.
# No additional env vars needed — uses OPENAI_API_KEY above.

# ─── ICD-11 Classification Engine ────────────────────
ICD11_API_URL=http://127.0.0.1:7780             # WHO ICD-API Docker container
ICD11_SECURED=false                              # false for on-premise Docker, true for WHO cloud
ICD11_CLIENT_ID=                                 # Required only if ICD11_SECURED=true
ICD11_CLIENT_SECRET=                             # Required only if ICD11_SECURED=true
ICD11_CACHE_TTL=24                               # Hours to cache ICD-11 entity lookups

# ─── Hospital Federation ─────────────────────────────
FEDERATION_ENABLED=true                          # Enable federation module
FEDERATION_STATS_CACHE_TTL=15                    # Minutes to cache network aggregation stats
FEDERATION_MAX_FACILITIES=100                    # Max facilities per network
FEDERATION_PATIENT_DATA_SHARING=false            # Allow cross-facility patient data sharing
FEDERATION_REQUIRE_CONSENT=true                  # Require explicit consent for data sharing
FEDERATION_DEFAULT_CONSENT_SCOPE=referral_only   # Default scope: referral_only | clinical | full

# ─── Vite ────────────────────────────────────────────
VITE_APP_NAME="${APP_NAME}"
VITE_ICD11_API_URL=http://127.0.0.1:7780        # Exposed to frontend ECT widget
```

---

## Appendix C: On-Premise Deployment

> All services run on a single hospital server or a small local cluster.
> No cloud dependency for core operations.

**System Requirements:**
| Component | Minimum | Recommended |
|---|---|---|
| CPU | 4 cores | 8+ cores |
| RAM | 8 GB | 16+ GB |
| GPU | Not required | Not required |
| Disk | 100 GB SSD | 500 GB SSD + 1 TB HDD (backup) |
| OS | Ubuntu 22.04 LTS / RHEL 9 | Ubuntu 24.04 LTS |
| Network | 100 Mbps LAN | 1 Gbps LAN |

**Supervisor Configuration:**
```ini
# /etc/supervisor/conf.d/ihms.conf

# Laravel Octane (Application Server)
[program:ihms-octane]
command=php /var/www/ihms/artisan octane:start --server=frankenphp --host=127.0.0.1 --port=8000 --workers=4
user=www-data
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
stdout_logfile=/var/log/ihms/octane.log
stderr_logfile=/var/log/ihms/octane-error.log

# Horizon (Queue Workers)
[program:ihms-horizon]
command=php /var/www/ihms/artisan horizon
user=www-data
autostart=true
autorestart=true
stdout_logfile=/var/log/ihms/horizon.log
stderr_logfile=/var/log/ihms/horizon-error.log

# Laravel Reverb (WebSocket Server — On-Premise)
[program:ihms-reverb]
command=php /var/www/ihms/artisan reverb:start --host=127.0.0.1 --port=8080
user=www-data
autostart=true
autorestart=true
stdout_logfile=/var/log/ihms/reverb.log

# Laravel Pulse (check worker)
[program:ihms-pulse]
command=php /var/www/ihms/artisan pulse:check
user=www-data
autostart=true
autorestart=true

# Laravel Scheduler (runs via cron)
# Add to crontab: * * * * * cd /var/www/ihms && php artisan schedule:run >> /dev/null 2>&1
```

**Nginx Configuration (Self-Signed SSL):**
```nginx
# /etc/nginx/sites-available/ihms
server {
    listen 443 ssl;
    server_name ihms.local;

    ssl_certificate     /etc/ssl/ihms/ihms.crt;
    ssl_certificate_key /etc/ssl/ihms/ihms.key;

    root /var/www/ihms/public;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /app {
        proxy_pass http://127.0.0.1:8080;  # Reverb WebSocket
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

server {
    listen 80;
    server_name ihms.local;
    return 301 https://$host$request_uri;
}
```

**Meilisearch Systemd Service:**
```ini
# /etc/systemd/system/meilisearch.service
[Unit]
Description=Meilisearch Search Engine
After=network.target

[Service]
ExecStart=/usr/bin/meilisearch --http-addr 127.0.0.1:7700 --master-key=your-master-key --db-path /var/lib/meilisearch/data
User=meilisearch
Restart=always

[Install]
WantedBy=multi-user.target
```

**WHO ICD-API Docker Service:**
```ini
# /etc/systemd/system/icd-api.service
[Unit]
Description=WHO ICD-11 API (Docker)
After=docker.service
Requires=docker.service

[Service]
ExecStartPre=-/usr/bin/docker stop icd-api
ExecStartPre=-/usr/bin/docker rm icd-api
ExecStart=/usr/bin/docker run --name icd-api -p 7780:80 \
  -e acceptLicense=true \
  -e include=2024-01_en \
  whoicd/icd-api
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

**ICD-API Setup Script:**
```bash
#!/bin/bash
# setup-icd-api.sh — Install WHO ICD-API Docker container on-premise

# ─── Pull WHO ICD-API Docker image ───────────────────
docker pull whoicd/icd-api
systemctl enable icd-api
systemctl start icd-api
echo "ICD-API running at http://127.0.0.1:7780"
echo "Coding Tool at http://127.0.0.1:7780/ct11"
echo "Browser at http://127.0.0.1:7780/browse11"

# Note: AI (OpenAI GPT-4o) and Voice (OpenAI Whisper API) are cloud-based.
# No local AI/voice setup is needed — only a valid OPENAI_API_KEY in .env.
# Internet connectivity is required for AI diagnostics and Whisper transcription.
# Browser Web Speech API provides offline voice dictation as fallback.
```

**Deployment Script:**
```bash
#!/bin/bash
# deploy.sh — Run on the on-premise server

cd /var/www/ihms

# Pull latest code
git pull origin main

# Install dependencies
composer install --no-dev --optimize-autoloader
npm ci && npm run build

# Run migrations
php artisan migrate --force

# Clear and rebuild caches
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache
php artisan icons:cache

# Sync Meilisearch indexes
php artisan scout:sync-index-settings

# Sync ICD-11 code cache
echo "Syncing ICD-11 codes from local Docker API..."
php artisan icd11:sync
php artisan scout:import "App\\Modules\\ICD\\Models\\ICD11Code"

# Verify services
echo "Checking OpenAI API connectivity..."
curl -s --max-time 5 https://api.openai.com/v1/models -H "Authorization: Bearer $OPENAI_API_KEY" | head -c 200 || echo "WARNING: OpenAI API unreachable — AI diagnostics and Whisper will be unavailable"

echo "Checking ICD-11 API..."
curl -s http://127.0.0.1:7780/icd/release/11/2024-01/mms | head -c 200 || echo "WARNING: ICD-API not running"

# Restart services
sudo supervisorctl restart ihms-octane
sudo supervisorctl restart ihms-horizon
sudo supervisorctl restart ihms-reverb

echo "Deployment complete."
```

---

## Appendix D: Testing Strategy

> Tests use the multi-role pivot table (`role_user`) and domain-driven module namespaces.
> The `assignRole()` helper attaches roles via the pivot table, not a string column.

```php
<?php
// tests/Feature/PatientTest.php

namespace Tests\Feature;

use App\Shared\Enums\Role;
use App\Modules\Facility\Models\Facility;
use App\Modules\Patient\Models\Patient;
use App\Modules\Auth\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PatientTest extends TestCase
{
    use RefreshDatabase;

    private function createUserWithRole(Facility $facility, Role $role): User
    {
        $user = User::factory()->create(['facility_id' => $facility->id]);
        // Attach role via pivot table (multi-role)
        $user->roles()->attach($role->value, [
            'facility_id' => $facility->id,
            'is_primary' => true,
        ]);
        return $user;
    }

    public function test_receptionist_can_register_patient(): void
    {
        $facility = Facility::factory()->create();
        $user = $this->createUserWithRole($facility, Role::RECEPTIONIST);

        $response = $this->actingAs($user)->post(route('patients.store', $facility), [
            'name' => 'John Doe',
            'gender' => 'male',
            'phone' => '08012345678',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('patients', [
            'facility_id' => $facility->id,
            'name' => 'John Doe',
        ]);
    }

    public function test_patient_cannot_access_other_facility(): void
    {
        $facility1 = Facility::factory()->create();
        $facility2 = Facility::factory()->create();

        $user = $this->createUserWithRole($facility1, Role::RECEPTIONIST);
        $patient = Patient::factory()->create(['facility_id' => $facility2->id]);

        $response = $this->actingAs($user)->get(route('patients.show', [$facility2, $patient]));

        $response->assertForbidden();
    }

    public function test_user_can_hold_multiple_roles(): void
    {
        $facility = Facility::factory()->create();
        $user = User::factory()->create(['facility_id' => $facility->id]);

        // Assign multiple roles
        $user->roles()->attach(Role::DOCTOR->value, [
            'facility_id' => $facility->id,
            'is_primary' => true,
        ]);
        $user->roles()->attach(Role::LAB_SCIENTIST->value, [
            'facility_id' => $facility->id,
            'is_primary' => false,
        ]);

        $this->assertTrue($user->hasRole(Role::DOCTOR, $facility->id));
        $this->assertTrue($user->hasRole(Role::LAB_SCIENTIST, $facility->id));
        $this->assertFalse($user->hasRole(Role::PHARMACIST, $facility->id));
        $this->assertTrue($user->hasAnyRole([Role::DOCTOR, Role::PHARMACIST], $facility->id));
    }

    public function test_uuid_is_used_for_route_binding(): void
    {
        $facility = Facility::factory()->create();
        $user = $this->createUserWithRole($facility, Role::RECEPTIONIST);
        $patient = Patient::factory()->create(['facility_id' => $facility->id]);

        // Patient should be accessible via UUID, not integer ID
        $this->assertNotNull($patient->uuid);
        $this->assertEquals('uuid', $patient->getRouteKeyName());
    }

    public function test_audit_log_created_on_patient_save(): void
    {
        $facility = Facility::factory()->create();
        $user = $this->createUserWithRole($facility, Role::RECEPTIONIST);

        $this->actingAs($user)->post(route('patients.store', $facility), [
            'name' => 'Audit Test Patient',
            'gender' => 'female',
            'phone' => '08099999999',
        ]);

        $this->assertDatabaseHas('audit_logs', [
            'auditable_type' => Patient::class,
            'event' => 'created',
            'user_id' => $user->id,
        ]);
    }
}
```

**AI Diagnostics Tests:**

```php
<?php
// tests/Feature/AIDiagnosticTest.php

namespace Tests\Feature;

use App\Shared\Enums\Role;
use App\Modules\Facility\Models\Facility;
use App\Modules\Auth\Models\User;
use App\Modules\Clinical\Models\Encounter;
use App\Modules\Patient\Models\Patient;
use App\Modules\AI\Models\AIDiagnosticLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Pennant\Feature;
use Tests\TestCase;

class AIDiagnosticTest extends TestCase
{
    use RefreshDatabase;

    public function test_doctor_can_run_ai_diagnosis(): void
    {
        // Arrange: Enable feature, create encounter
        Feature::activate('ai-diagnostics');

        $facility = Facility::factory()->create();
        $doctor = User::factory()->create(['facility_id' => $facility->id]);
        $doctor->roles()->attach(Role::DOCTOR->value, [
            'facility_id' => $facility->id,
            'is_primary' => true,
        ]);

        $patient = Patient::factory()->create(['facility_id' => $facility->id]);
        $encounter = Encounter::factory()->create([
            'facility_id' => $facility->id,
            'patient_id' => $patient->id,
            'attending_doctor_id' => $doctor->id,
            'chief_complaint' => 'Fever and headache for 3 days',
        ]);

        // Mock OpenAI API
        Http::fake([
            'api.openai.com/v1/chat/completions' => Http::response([
                'choices' => [
                    [
                        'message' => [
                            'content' => json_encode([
                                'differential_diagnoses' => [
                                    ['condition' => 'Malaria', 'confidence' => 'high', 'reasoning' => 'Endemic area, fever pattern', 'icd11_code' => '1C62.1', 'icd11_uri' => 'http://id.who.int/icd/entity/NNN'],
                                ],
                                'suggested_examinations' => [
                                    ['examination' => 'Malaria RDT', 'purpose' => 'Confirm malaria', 'priority' => 'urgent'],
                                ],
                                'suggested_treatments' => [],
                                'drug_interactions' => [],
                                'red_flags' => [],
                                'clinical_summary' => 'Likely malaria. Confirm with RDT.',
                            ]),
                        ],
                    ],
                ],
            ]),
        ]);

        // Act
        $response = $this->actingAs($doctor)->postJson(
            route('ai.diagnose', $encounter)
        );

        // Assert
        $response->assertOk()
            ->assertJsonPath('data.analysis.differential_diagnoses.0.condition', 'Malaria');

        $this->assertDatabaseHas('ai_diagnostic_logs', [
            'encounter_id' => $encounter->id,
            'requested_by' => $doctor->id,
            'ai_provider' => 'openai',
        ]);
    }

    public function test_ai_diagnosis_requires_feature_flag(): void
    {
        Feature::deactivate('ai-diagnostics');

        $facility = Facility::factory()->create();
        $doctor = User::factory()->create(['facility_id' => $facility->id]);
        $encounter = Encounter::factory()->create(['facility_id' => $facility->id]);

        $response = $this->actingAs($doctor)->postJson(
            route('ai.diagnose', $encounter)
        );

        $response->assertForbidden();
    }

    public function test_doctor_can_record_decision_on_ai_suggestion(): void
    {
        $facility = Facility::factory()->create();
        $doctor = User::factory()->create(['facility_id' => $facility->id]);
        $log = AIDiagnosticLog::factory()->create([
            'facility_id' => $facility->id,
            'requested_by' => $doctor->id,
            'doctor_decision' => null,
        ]);

        $response = $this->actingAs($doctor)->patchJson(
            route('ai.decision', $log), [
                'decision' => 'partially_accepted',
                'doctor_notes' => 'Agreed with malaria diagnosis, but added typhoid as co-infection.',
                'selected_diagnoses' => ['Malaria'],
                'selected_treatments' => ['ACT'],
            ]
        );

        $response->assertOk();
        $this->assertDatabaseHas('ai_diagnostic_logs', [
            'id' => $log->id,
            'doctor_decision' => 'partially_accepted',
        ]);
    }
}
```

**ICD-11 Classification Tests:**

```php
<?php
// tests/Feature/ICD11Test.php

namespace Tests\Feature;

use App\Shared\Enums\Role;
use App\Modules\Facility\Models\Facility;
use App\Modules\Auth\Models\User;
use App\Modules\ICD\Models\ICD11Code;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ICD11Test extends TestCase
{
    use RefreshDatabase;

    private function createDoctor(Facility $facility): User
    {
        $user = User::factory()->create(['facility_id' => $facility->id]);
        $user->roles()->attach(Role::DOCTOR->value, [
            'facility_id' => $facility->id,
            'is_primary' => true,
        ]);
        return $user;
    }

    public function test_search_icd11_codes(): void
    {
        $facility = Facility::factory()->create();
        $doctor = $this->createDoctor($facility);

        // Mock ICD-API Docker response
        Http::fake([
            '127.0.0.1:7780/icd/entity/search*' => Http::response([
                'destinationEntities' => [
                    [
                        'id' => 'http://id.who.int/icd/entity/257068234',
                        'title' => 'Malaria due to Plasmodium falciparum',
                        'theCode' => '1C62.1',
                        'score' => 0.95,
                        'chapter' => '01',
                    ],
                    [
                        'id' => 'http://id.who.int/icd/entity/1249056269',
                        'title' => 'Malaria',
                        'theCode' => '1C62',
                        'score' => 0.88,
                        'chapter' => '01',
                    ],
                ],
                'resultChopped' => false,
                'wordSuggestionsChopped' => false,
            ]),
        ]);

        $response = $this->actingAs($doctor)->getJson(
            route('icd11.search', ['q' => 'malaria', 'limit' => 10])
        );

        $response->assertOk()
            ->assertJsonCount(2, 'data.results')
            ->assertJsonPath('data.results.0.code', '1C62.1')
            ->assertJsonPath('data.results.0.title', 'Malaria due to Plasmodium falciparum');
    }

    public function test_get_icd11_entity_details(): void
    {
        $facility = Facility::factory()->create();
        $doctor = $this->createDoctor($facility);

        Http::fake([
            '127.0.0.1:7780/icd/release/11/2024-01/mms/257068234*' => Http::response([
                '@id' => 'http://id.who.int/icd/release/11/2024-01/mms/257068234',
                'code' => '1C62.1',
                'title' => ['@value' => 'Malaria due to Plasmodium falciparum'],
                'definition' => ['@value' => 'A disease caused by Plasmodium falciparum...'],
                'classKind' => 'category',
                'parent' => ['http://id.who.int/icd/release/11/2024-01/mms/1C62'],
            ]),
        ]);

        $response = $this->actingAs($doctor)->getJson(
            route('icd11.entity', ['code' => '1C62.1'])
        );

        $response->assertOk()
            ->assertJsonPath('data.code', '1C62.1')
            ->assertJsonPath('data.title', 'Malaria due to Plasmodium falciparum');
    }

    public function test_validate_icd11_codes_batch(): void
    {
        $facility = Facility::factory()->create();
        $doctor = $this->createDoctor($facility);

        // Pre-populate local cache with valid code
        ICD11Code::factory()->create([
            'code' => '1C62.1',
            'title' => 'Malaria due to Plasmodium falciparum',
            'foundation_uri' => 'http://id.who.int/icd/entity/257068234',
        ]);

        $response = $this->actingAs($doctor)->postJson(
            route('icd11.validate'), [
                'codes' => ['1C62.1', 'INVALID.99'],
            ]
        );

        $response->assertOk()
            ->assertJsonPath('data.1C62\\.1.valid', true)
            ->assertJsonPath('data.INVALID\\.99.valid', false);
    }

    public function test_icd11_sync_command(): void
    {
        Http::fake([
            '127.0.0.1:7780/icd/release/11/2024-01/mms' => Http::response([
                'child' => [
                    'http://id.who.int/icd/release/11/2024-01/mms/1',
                ],
            ]),
            '127.0.0.1:7780/icd/release/11/2024-01/mms/1' => Http::response([
                '@id' => 'http://id.who.int/icd/release/11/2024-01/mms/1',
                'code' => '01',
                'title' => ['@value' => 'Certain infectious or parasitic diseases'],
                'definition' => ['@value' => 'Diseases classified as infectious...'],
                'classKind' => 'chapter',
                'child' => [],
            ]),
        ]);

        $this->artisan('icd11:sync')
            ->assertExitCode(0);

        $this->assertDatabaseHas('icd11_codes_cache', [
            'code' => '01',
            'title' => 'Certain infectious or parasitic diseases',
        ]);
    }

    public function test_icd11_local_cache_used_before_api(): void
    {
        // Create cached code
        ICD11Code::factory()->create([
            'code' => '1C62.1',
            'title' => 'Malaria due to Plasmodium falciparum',
            'foundation_uri' => 'http://id.who.int/icd/entity/257068234',
        ]);

        $facility = Facility::factory()->create();
        $doctor = $this->createDoctor($facility);

        // No HTTP fake — if the API is called, it will fail
        Http::fake(); // Empty fake = no responses configured

        // Search should use Meilisearch/local cache, not remote API
        $response = $this->actingAs($doctor)->getJson(
            route('icd11.search', ['q' => 'malaria', 'source' => 'local'])
        );

        $response->assertOk();
        Http::assertNothingSent();
    }
}
```

**Voice Transcription Tests:**

```php
<?php
// tests/Feature/VoiceTranscriptionTest.php

namespace Tests\Feature;

use App\Shared\Enums\Role;
use App\Modules\Facility\Models\Facility;
use App\Modules\Auth\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Laravel\Pennant\Feature;
use Tests\TestCase;

class VoiceTranscriptionTest extends TestCase
{
    use RefreshDatabase;

    public function test_doctor_can_transcribe_audio(): void
    {
        Feature::activate('voice-to-text');

        $facility = Facility::factory()->create();
        $doctor = User::factory()->create(['facility_id' => $facility->id]);
        $doctor->roles()->attach(Role::DOCTOR->value, [
            'facility_id' => $facility->id,
            'is_primary' => true,
        ]);

        // Mock OpenAI Whisper API
        Http::fake([
            'api.openai.com/v1/audio/transcriptions' => Http::response(
                'Patient presents with fever and headache for three days.'
            ),
        ]);

        $audioFile = UploadedFile::fake()->create('recording.webm', 1024, 'audio/webm');

        $response = $this->actingAs($doctor)->postJson(
            route('voice.transcribe'), [
                'audio' => $audioFile,
                'context' => 'soap_subjective',
            ]
        );

        $response->assertOk()
            ->assertJsonPath('data.text', 'Patient presents with fever and headache for three days.');

        $this->assertDatabaseHas('voice_transcriptions', [
            'user_id' => $doctor->id,
            'facility_id' => $facility->id,
            'context' => 'soap_subjective',
        ]);
    }

    public function test_voice_transcription_requires_feature_flag(): void
    {
        Feature::deactivate('voice-to-text');

        $facility = Facility::factory()->create();
        $user = User::factory()->create(['facility_id' => $facility->id]);

        $audioFile = UploadedFile::fake()->create('recording.webm', 1024, 'audio/webm');

        $response = $this->actingAs($user)->postJson(
            route('voice.transcribe'), ['audio' => $audioFile]
        );

        $response->assertForbidden();
    }
}
```

### Federation Tests

```php
<?php
// tests/Feature/FederationTest.php

namespace Tests\Feature;

use App\Modules\Facility\Models\Facility;
use App\Modules\Auth\Models\User;
use App\Modules\Federation\Models\Network;
use App\Modules\Federation\Models\NetworkReferral;
use App\Modules\Patient\Models\Patient;
use App\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Pennant\Feature;
use Tests\TestCase;

class FederationTest extends TestCase
{
    use RefreshDatabase;

    public function test_network_admin_can_create_network(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(Role::NETWORK_ADMIN);

        $response = $this->actingAs($admin)->postJson(route('federation.networks.store'), [
            'name' => 'State General Hospitals Network',
            'type' => 'state_government',
            'description' => 'Network of state-owned secondary facilities',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.name', 'State General Hospitals Network');

        $this->assertDatabaseHas('networks', ['name' => 'State General Hospitals Network']);
    }

    public function test_network_admin_can_attach_facility(): void
    {
        $network = Network::factory()->create();
        $facility = Facility::factory()->create();
        $admin = User::factory()->create();
        $admin->assignRole(Role::NETWORK_ADMIN);
        $network->users()->attach($admin, ['role' => 'admin']);

        $response = $this->actingAs($admin)->postJson(
            route('federation.networks.attach-facility', $network),
            ['facility_id' => $facility->id]
        );

        $response->assertOk();
        $this->assertEquals($network->id, $facility->fresh()->network_id);
    }

    public function test_network_admin_can_detach_facility(): void
    {
        $network = Network::factory()->create();
        $facility = Facility::factory()->create(['network_id' => $network->id]);
        $admin = User::factory()->create();
        $admin->assignRole(Role::NETWORK_ADMIN);
        $network->users()->attach($admin, ['role' => 'admin']);

        $response = $this->actingAs($admin)->postJson(
            route('federation.networks.detach-facility', $network),
            ['facility_id' => $facility->id]
        );

        $response->assertOk();
        $this->assertNull($facility->fresh()->network_id);
    }

    public function test_network_dashboard_returns_aggregated_stats(): void
    {
        $network = Network::factory()->create();
        $facilities = Facility::factory()->count(3)->create(['network_id' => $network->id]);
        $admin = User::factory()->create();
        $admin->assignRole(Role::NETWORK_ADMIN);
        $network->users()->attach($admin, ['role' => 'admin']);

        $response = $this->actingAs($admin)->getJson(
            route('federation.dashboard', $network)
        );

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'total_revenue',
                    'total_patients',
                    'total_encounters',
                    'total_beds',
                    'occupied_beds',
                    'facility_count',
                ],
            ]);
    }

    public function test_network_analyst_has_read_only_access(): void
    {
        $network = Network::factory()->create();
        $analyst = User::factory()->create();
        $analyst->assignRole(Role::NETWORK_ANALYST);
        $network->users()->attach($analyst, ['role' => 'analyst']);

        // Analyst CAN view dashboard
        $response = $this->actingAs($analyst)->getJson(
            route('federation.dashboard', $network)
        );
        $response->assertOk();

        // Analyst CANNOT create networks
        $response = $this->actingAs($analyst)->postJson(route('federation.networks.store'), [
            'name' => 'Unauthorized Network',
            'type' => 'ngo',
        ]);
        $response->assertForbidden();
    }

    public function test_cross_facility_referral_within_network(): void
    {
        $network = Network::factory()->create();
        $source = Facility::factory()->create(['network_id' => $network->id]);
        $destination = Facility::factory()->create(['network_id' => $network->id]);
        $admin = User::factory()->create();
        $admin->assignRole(Role::NETWORK_ADMIN);
        $network->users()->attach($admin, ['role' => 'admin']);
        $patient = Patient::factory()->create(['facility_id' => $source->id]);
        $referringDoctor = User::factory()->create(['facility_id' => $source->id]);

        $response = $this->actingAs($admin)->postJson(
            route('federation.networks.create-referral', $network),
            [
                'patient_id' => $patient->id,
                'source_facility_id' => $source->id,
                'destination_facility_id' => $destination->id,
                'referring_doctor_id' => $referringDoctor->id,
                'reason' => 'Specialist consultation required',
                'priority' => 'urgent',
                'clinical_summary' => 'Patient requires cardiology evaluation.',
            ]
        );

        $response->assertCreated();
        $this->assertDatabaseHas('network_referrals', [
            'network_id' => $network->id,
            'patient_id' => $patient->id,
            'status' => 'pending',
        ]);
    }

    public function test_non_network_user_cannot_access_network_dashboard(): void
    {
        $network = Network::factory()->create();
        $outsider = User::factory()->create();
        $outsider->assignRole(Role::FACILITY_ADMIN);

        $response = $this->actingAs($outsider)->getJson(
            route('federation.dashboard', $network)
        );

        $response->assertForbidden();
    }

    public function test_federation_requires_feature_flag(): void
    {
        Feature::deactivate('hospital-federation');

        $admin = User::factory()->create();
        $admin->assignRole(Role::NETWORK_ADMIN);

        $response = $this->actingAs($admin)->getJson(route('federation.networks.index'));

        $response->assertForbidden();
    }

    public function test_disease_surveillance_returns_top_diagnoses(): void
    {
        $network = Network::factory()->create();
        Facility::factory()->count(2)->create(['network_id' => $network->id]);
        $admin = User::factory()->create();
        $admin->assignRole(Role::NETWORK_ADMIN);
        $network->users()->attach($admin, ['role' => 'admin']);

        $response = $this->actingAs($admin)->getJson(
            route('federation.surveillance', $network)
        );

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    '*' => ['icd_code', 'description', 'count', 'facilities_affected'],
                ],
            ]);
    }
}
```

---

## Appendix E: Success Metrics

| Metric | Target | Measurement |
|---|---|---|
| Page Load Time (LAN) | < 200ms | Laravel Pulse / Telescope |
| API Response Time | < 100ms | Pulse + structured logs |
| Queue Processing Latency | < 5 seconds | Horizon dashboard |
| Search Response Time | < 50ms | Meilisearch metrics |
| Concurrent Users per Server | 200+ | Load testing (k6) |
| Database Query Count per Request | < 10 | Pulse N+1 detection |
| Audit Log Coverage | 100% of CUD operations | Architecture tests |
| Tenant Isolation Violations | 0 | `TenantIsolationTest` in CI |
| Uptime (on-premise) | 99.5% | Health check scheduler |
| Backup Success Rate | 100% | Spatie backup notifications |
| Data Archival Compliance | < 24 months hot data | `data:archive` command logs |
| **AI Diagnostic Response Time** | < 3s (OpenAI API) | Pulse + AI diagnostic logs |
| **AI Diagnostic Relevance** | > 80% doctor acceptance rate | `ai_diagnostic_logs.doctor_decision` analytics |
| **AI Suggestion Accuracy** | Top-3 diagnoses include correct Dx > 85% of the time | Periodic clinical audit |
| **Voice Transcription Accuracy** | > 90% word accuracy | Spot-check audit of `voice_transcriptions` |
| **Voice Transcription Latency** | < 2s (Web Speech API), < 3s (OpenAI Whisper API) | Client-side + server-side timers |
| **Voice Adoption Rate** | > 60% of clinical notes use voice input | `voice_transcriptions` count vs total notes |
| **AI Audit Compliance** | 100% of AI suggestions have doctor decision | Query logs where `doctor_decision IS NULL` |
| **ICD-11 Code Lookup Latency** | < 100ms (local cache), < 300ms (Docker API) | Pulse + ICD-11 service timers |
| **ICD-11 Cache Hit Rate** | > 90% after initial sync | `icd11_codes_cache` count + Redis cache stats |
| **ICD-11 Coding Compliance** | 100% of diagnoses use valid ICD-11 codes | Validation audit on `encounters.diagnosis_codes` |
| **ICD-11 Sync Coverage** | > 95% of MMS linearization codes cached | `icd11:sync` command output vs WHO code count |
| **ECT Widget Load Time** | < 500ms | Front-end performance monitoring |
| **Network Dashboard Load Time** | < 500ms | Pulse + front-end performance monitoring |
| **Network Aggregation Query Time** | < 2s (read replica + 15-min cache) | Pulse + `NetworkAggregationService` timers |
| **Cross-Facility Referral Response** | < 24 hours | `network_referrals.responded_at - created_at` analytics |
| **Network Data Freshness** | < 15 minutes (cache TTL) | Cache hit/miss ratio on network stats |
| **Federation Adoption** | 3+ networks with 5+ facilities each | `networks` + `facilities.network_id` counts |
| **Network Referral Completion Rate** | > 80% of referrals reach `accepted` or `completed` | `network_referrals.status` analytics |
| **Cross-Facility Data Consent Rate** | > 90% consent within 48 hours | `network_data_sharing_consents` response time |

---

*This PRD is a living document and will be updated as development progresses.*
