# Nigerian IHMS — Comprehensive Developer Guidelines

> **AI-Agent & Developer Reference for Building the IHMS Platform**
> **Laravel 12 + Inertia.js 2.x (React 19.2) + TailwindCSS 4.1 + shadcn/ui**
> **Version 1.1 — February 15, 2026**

---

## Table of Contents

1. [Team Structure & Responsibilities](#1-team-structure--responsibilities)
2. [Golden Rules (Non-Negotiable)](#2-golden-rules-non-negotiable)
3. [Backend Guidelines (Laravel 12)](#3-backend-guidelines-laravel-12)
4. [Frontend Guidelines (React 19.2 + Inertia.js)](#4-frontend-guidelines-react-192--inertiajs)
5. [Reusable Component Library](#5-reusable-component-library)
6. [TypeScript Standards](#6-typescript-standards)
7. [API & Data Flow Patterns](#7-api--data-flow-patterns)
8. [Security Standards](#8-security-standards)
9. [Performance Standards](#9-performance-standards)
10. [Testing Standards](#10-testing-standards)
11. [Git Workflow & Code Review](#11-git-workflow--code-review)
12. [Naming Conventions](#12-naming-conventions)
13. [Error Handling](#13-error-handling)
14. [Accessibility (a11y)](#14-accessibility-a11y)
15. [Documentation Standards](#15-documentation-standards)

---

## 1. Team Structure & Responsibilities

### Team Allocation

| Role | Count | Scope |
|------|-------|-------|
| **Backend Developer A** | 1 | Phase 1-3: Foundation, Auth, RBAC, Facility, Patient, Billing, Inventory, Clinical, Lab, Pharmacy |
| **Backend Developer B** | 1 | Phase 4-7: Inpatient, Insurance, HR, Analytics, Federation, AI, Voice, ICD-11 |
| **Frontend Developer A** | 1 | Component Library, Layouts, Patient Module, Billing Module, Queue UI, Dashboard |
| **Frontend Developer B** | 1 | Clinical/EMR UI, Lab/Radiology UI, Pharmacy UI, Inpatient UI, Analytics/Charts |

### Shared Responsibilities (All Devs)

- Writing tests for your modules
- Reviewing PRs from your counterpart
- Maintaining documentation for your modules
- Following these guidelines without exception

### Communication Rules

- Every module MUST have its interfaces agreed upon (props, API contracts, types) before implementation starts
- Frontend devs define TypeScript interfaces → Backend devs match them in API responses
- Use the shared `resources/js/Types/` directory as the single source of truth for data shapes
- Backend devs MUST provide API response examples in their PR descriptions

---

## 2. Golden Rules (Non-Negotiable)

These rules apply to **every line of code** in the project. AI agents and developers must never violate them.

### Backend Golden Rules

| # | Rule | Enforcement |
|---|------|-------------|
| 1 | **Every model with `facility_id` MUST use `BelongsToFacility` trait** | Architecture test fails build |
| 2 | **Never expose integer IDs in URLs or API responses** — use UUID (UUIDv7) | `HasUuid` trait + `getRouteKeyName()` |
| 3 | **Every multi-table write MUST use `DB::transaction()`** | Code review + static analysis |
| 4 | **Never use raw `LIKE` queries for search** — use Laravel Scout + Meilisearch | Code review |
| 5 | **Never check roles with `$user->role ===`** — use `$user->hasRole()` or `$user->hasAnyRole()`** | phpstan rule |
| 6 | **All clinical & financial models MUST use `Auditable` trait** | Architecture test |
| 7 | **Use Laravel Pennant for feature flags** — never hard-code boolean toggles | Code review |
| 8 | **AI output is ADVISORY ONLY** — never auto-apply without doctor confirmation | Architecture test |
| 9 | **All Eloquent queries go through Global Scopes** — never bypass tenant isolation | Architecture test |
| 10 | **New features go in `app/Modules/{Domain}/`** — never in flat `app/` directories | Directory structure check |

### Frontend Golden Rules

| # | Rule | Enforcement |
|---|------|-------------|
| 1 | **All components MUST be TypeScript** — no `.jsx` files allowed | tsconfig strict mode |
| 2 | **Every reusable component MUST accept `className` prop** for styling overrides | Code review |
| 3 | **Never hard-code colors or spacing** — use Tailwind semantic classes (`bg-background`, `text-foreground`) + CSS variables | Lint rule |
| 4 | **Every form MUST use the shared `useForm` hook** from Inertia or custom wrapper | Code review |
| 5 | **Every data table MUST use the shared `DataTable` component** (built on `@tanstack/react-table`) — search enabled by default, `dense` prop for dense views. No inline `<table>` elements in React pages | Code review |
| 6 | **Every page MUST use the shared `DashboardLayout`** (or `AuthLayout` for login) | Code review |
| 7 | **Never call `axios` directly for page navigation** — use `router.visit()` from Inertia | Code review |
| 8 | **All money values MUST be formatted with `formatNaira()` utility** | Code review |
| 9 | **Every interactive element MUST have accessibility labels** | a11y audit |
| 10 | **Never store sensitive data in localStorage/sessionStorage** (exception: `ihms-ui-theme` key for dark mode preference) | Security review |
| 11 | **All color usage MUST use shadcn/ui CSS variable tokens** — never raw colors like `#fff`, `bg-white`, or `text-gray-900`. Use `bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, etc. | Code review |
| 12 | **The `ThemeProvider` MUST wrap the Inertia app root** — all pages inherit theme context via `useTheme()` hook | Code review |

---

## 3. Backend Guidelines (Laravel 12)

### 3.1 Project Structure

```
app/
├── Modules/                       # Domain-driven modules
│   ├── {Module}/
│   │   ├── Controllers/           # HTTP controllers (Inertia + API)
│   │   │   ├── {Resource}Controller.php        # Inertia (web) controller
│   │   │   └── Api/V1/{Resource}Controller.php # API v1 controller
│   │   ├── Models/                # Eloquent models
│   │   ├── Actions/               # Single-responsibility action classes
│   │   ├── Services/              # Complex business logic
│   │   ├── DTOs/                  # Data Transfer Objects (readonly)
│   │   ├── Requests/              # Form Request validation
│   │   ├── Policies/              # Authorization policies
│   │   ├── Events/                # Domain events
│   │   ├── Notifications/         # Channel notifications
│   │   ├── Observers/             # Model observers
│   │   ├── Scopes/                # Query scopes (not global)
│   │   └── routes.php             # Module route definitions
│   └── ...
├── Shared/                        # Cross-cutting concerns
│   ├── Enums/                     # PHP 8.4 backed enums
│   ├── Traits/                    # BelongsToFacility, HasUuid, Auditable, HasRoles
│   ├── Scopes/                    # FacilityScope (global), NetworkScope
│   ├── Services/                  # TenantContext, AuditService, NotificationDispatcher
│   ├── Middleware/                # EnsureFacilityAccess, SetTenantContext, RequireMinRole
│   └── Exceptions/                # Custom exception classes
├── Console/                       # Artisan commands
└── Providers/                     # Service providers
```

### 3.2 Model Standards

Every Eloquent model MUST follow this template:

```php
<?php

namespace App\Modules\{Module}\Models;

use App\Shared\Traits\BelongsToFacility;
use App\Shared\Traits\HasUuid;
use App\Shared\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class {ModelName} extends Model
{
    // 1. Traits — always in this order
    use HasFactory, SoftDeletes, BelongsToFacility, HasUuid, Auditable;

    // 2. Fillable — explicit, never use $guarded = []
    protected $fillable = [
        'facility_id',
        // ... other columns
    ];

    // 3. Casts — use PHP enums, typed casts
    protected $casts = [
        'status' => StatusEnum::class,
        'date_of_birth' => 'date',
        'amount' => 'decimal:2',
        'is_active' => 'boolean',
        'metadata' => 'array',
    ];

    // 4. Hidden — never expose internals
    protected $hidden = [
        'id',           // Integer ID hidden; use uuid
        'facility_id',  // Tenant ID hidden from API
    ];

    // 5. Relationships — alphabetical, fully typed
    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    // 6. Scopes — prefixed with 'scope'
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    // 7. Accessors — use Attribute casts (Laravel 12 syntax)
    protected function age(): Attribute
    {
        return Attribute::get(fn () => $this->date_of_birth?->age);
    }

    // 8. Scout searchable array (if Searchable)
    public function toSearchableArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'facility_id' => $this->facility_id,
        ];
    }
}
```

**Model Checklist:**

- [ ] Uses `BelongsToFacility` if table has `facility_id`
- [ ] Uses `HasUuid` if model appears in URLs or API responses
- [ ] Uses `Auditable` if clinical or financial data
- [ ] Uses `SoftDeletes` if data is recoverable
- [ ] `$fillable` is explicit — never `$guarded = []`
- [ ] `$hidden` includes `id` and `facility_id`
- [ ] `$casts` defined for dates, decimals, booleans, enums, JSON
- [ ] Relationships are fully type-hinted
- [ ] Factory exists in `database/factories/`

### 3.3 Controller Standards

#### Inertia Controller Pattern (Web)

```php
<?php

namespace App\Modules\{Module}\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\{Module}\Models\{Model};
use App\Modules\{Module}\Requests\Store{Model}Request;
use App\Modules\{Module}\Requests\Update{Model}Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class {Model}Controller extends Controller
{
    public function __construct()
    {
        $this->authorizeResource({Model}::class, '{model}');
    }

    public function index(Request $request): Response
    {
        $items = {Model}::query()
            ->when($request->filled('search'), fn ($q) =>
                $q->search($request->input('search'))
            )
            ->when($request->filled('status'), fn ($q) =>
                $q->where('status', $request->input('status'))
            )
            ->with(['relationship:id,uuid,name'])  // Always select minimal columns
            ->orderByDesc('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('{Module}/Index', [
            'items' => $items,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function store(Store{Model}Request $request): RedirectResponse
    {
        $item = DB::transaction(function () use ($request) {
            return {Model}::create([
                ...$request->validated(),
                'created_by' => $request->user()->id,
            ]);
        });

        return redirect()
            ->route('{module}.show', [
                'facility' => app('tenant')->id(),
                '{model}' => $item,
            ])
            ->with('success', '{Model} created successfully.');
    }

    public function show({Model} $item): Response
    {
        return Inertia::render('{Module}/Show', [
            'item' => $item->load(['relationship:id,uuid,name']),
        ]);
    }

    public function update(Update{Model}Request $request, {Model} $item): RedirectResponse
    {
        $item->update($request->validated());

        return back()->with('success', '{Model} updated successfully.');
    }

    public function destroy({Model} $item): RedirectResponse
    {
        $item->delete(); // Soft delete

        return redirect()
            ->route('{module}.index', ['facility' => app('tenant')->id()])
            ->with('success', '{Model} archived.');
    }
}
```

#### API Controller Pattern (Mobile/External)

```php
<?php

namespace App\Modules\{Module}\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Modules\{Module}\Models\{Model};
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class {Model}Controller extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $items = {Model}::query()
            ->when($request->filled('search'), fn ($q) =>
                $q->search($request->input('search'))
            )
            ->paginate($request->integer('per_page', 20));

        return response()->json([
            'status' => 'success',
            'data' => $items,
        ]);
    }

    public function show({Model} $item): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $item->load(['relationship:id,uuid,name']),
        ]);
    }
}
```

**Controller Rules:**
- Never put business logic in controllers — use Action or Service classes
- Every controller method authorizes access via Policy
- Inertia controllers return `Inertia::render()` or `RedirectResponse`
- API controllers return `JsonResponse` with consistent shape: `{ status, data, message? }`
- Always use `->with()` for eager loading, selecting only needed columns
- Always pass filters back to frontend for persistent filter state
- Paginate all list endpoints — default 20 items per page

### 3.4 Action Classes (Single-Responsibility)

Use Action classes for discrete operations. An Action does ONE thing.

```php
<?php

namespace App\Modules\Patient\Actions;

use Illuminate\Support\Facades\DB;

class GenerateHospitalNumber
{
    /**
     * Generate a unique sequential hospital number for a facility.
     * Format: {facility_prefix}-{year}-{sequence}
     * Example: GH-2026-00001
     */
    public function execute(int $facilityId): string
    {
        return DB::transaction(function () use ($facilityId) {
            $year = now()->year;
            $prefix = DB::table('facilities')
                ->where('id', $facilityId)
                ->value('subdomain');

            $last = DB::table('patients')
                ->where('facility_id', $facilityId)
                ->where('hospital_number', 'like', strtoupper($prefix) . "-{$year}-%")
                ->lockForUpdate()
                ->max('hospital_number');

            $sequence = $last
                ? ((int) substr($last, -5)) + 1
                : 1;

            return strtoupper($prefix) . "-{$year}-" . str_pad($sequence, 5, '0', STR_PAD_LEFT);
        });
    }
}
```

**When to use Actions vs Services:**
- **Action**: Single operation, usually called from one controller method (e.g., `GenerateHospitalNumber`, `CheckInPatient`)
- **Service**: Complex logic used across multiple controllers/actions (e.g., `TenantContext`, `AuditService`, `ICD11Service`)

### 3.5 Form Request Validation

Every write endpoint MUST use a FormRequest class:

```php
<?php

namespace App\Modules\Patient\Requests;

use App\Shared\Enums\Gender;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePatientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Authorization is handled by the Policy
    }

    public function rules(): array
    {
        return [
            'name'                    => ['required', 'string', 'max:150'],
            'gender'                  => ['required', Rule::enum(Gender::class)],
            'date_of_birth'           => ['nullable', 'date', 'before:today'],
            'phone'                   => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
            'email'                   => ['nullable', 'email:rfc,dns', 'max:255'],
            'address'                 => ['nullable', 'string', 'max:500'],
            'city'                    => ['nullable', 'string', 'max:100'],
            'state'                   => ['nullable', 'string', 'max:50'],
            'blood_group'             => ['nullable', 'string', 'in:A+,A-,B+,B-,AB+,AB-,O+,O-'],
            'genotype'                => ['nullable', 'string', 'in:AA,AS,AC,SS,SC,CC'],
            'emergency_contact_name'  => ['nullable', 'string', 'max:150'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:20'],
            'insurance_partner_id'    => ['nullable', 'exists:insurance_partners,id'],
            'insurance_number'        => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Patient name is required.',
            'gender.required' => 'Please select a gender.',
            'date_of_birth.before' => 'Date of birth must be in the past.',
        ];
    }
}
```

### 3.6 Enum Standards

Use PHP 8.1+ backed enums for all bounded value sets:

```php
<?php

namespace App\Shared\Enums;

enum Gender: string
{
    case MALE = 'male';
    case FEMALE = 'female';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::MALE => 'Male',
            self::FEMALE => 'Female',
            self::OTHER => 'Other',
        };
    }

    /**
     * Return as array for frontend dropdowns.
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
```

Share enum options with frontend via Inertia shared data or pass per-page.

#### Billing & Revenue Enums

The billing system relies on several enums to enforce the Nigerian hospital revenue cycle. These MUST stay in sync
with their TypeScript counterparts in `resources/js/Types/enums.ts`.

```php
<?php
// app/Shared/Enums/InvoiceType.php

namespace App\Shared\Enums;

enum InvoiceType: string
{
    case REGISTRATION = 'registration';   // Folder fee for new patients
    case CONSULTATION = 'consultation';   // Consultation fee per visit
    case SERVICE = 'service';             // Auto-generated when doctor orders lab/radiology/pharmacy
    case GENERAL = 'general';             // Manual invoice by cashier
    case WALK_IN = 'walk_in';             // Non-registered patient purchase

    public function label(): string
    {
        return match ($this) {
            self::REGISTRATION => 'Registration (Folder Fee)',
            self::CONSULTATION => 'Consultation Fee',
            self::SERVICE => 'Service Invoice',
            self::GENERAL => 'General Invoice',
            self::WALK_IN => 'Walk-In Invoice',
        };
    }

    /** Types that are auto-generated by the system (not manually created). */
    public static function autoGenerated(): array
    {
        return [self::REGISTRATION, self::CONSULTATION, self::SERVICE];
    }

    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
```

```php
<?php
// app/Shared/Enums/PaymentMode.php

namespace App\Shared\Enums;

enum PaymentMode: string
{
    case PREPAY = 'prepay';       // Patient MUST pay before service is rendered
    case POSTPAY = 'postpay';     // Charges accumulate on patient balance
    case INSURANCE = 'insurance'; // Routed to HMO claim; copay charged to patient

    public function label(): string
    {
        return match ($this) {
            self::PREPAY => 'Pay Before Service',
            self::POSTPAY => 'Pay After Service (Credit)',
            self::INSURANCE => 'Insurance / HMO',
        };
    }

    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
```

```php
<?php
// app/Shared/Enums/ServiceStatus.php

namespace App\Shared\Enums;

enum ServiceStatus: string
{
    case PENDING_PAYMENT = 'pending_payment';       // Awaiting payment (prepay mode)
    case PAID = 'paid';                             // Payment received, awaiting service
    case SERVICE_IN_PROGRESS = 'service_in_progress';
    case SERVICE_COMPLETED = 'service_completed';
    case WAIVED = 'waived';                         // Fee waived by authorized staff
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::PENDING_PAYMENT => 'Pending Payment',
            self::PAID => 'Paid — Awaiting Service',
            self::SERVICE_IN_PROGRESS => 'In Progress',
            self::SERVICE_COMPLETED => 'Completed',
            self::WAIVED => 'Waived',
            self::CANCELLED => 'Cancelled',
        };
    }

    /** Statuses that allow the service department to begin work. */
    public static function serviceReady(): array
    {
        return [self::PAID, self::SERVICE_IN_PROGRESS, self::WAIVED];
    }

    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
```

```php
<?php
// app/Shared/Enums/FeeType.php

namespace App\Shared\Enums;

enum FeeType: string
{
    case REGISTRATION = 'registration';
    case CONSULTATION = 'consultation';
    case SERVICE = 'service';

    public function label(): string
    {
        return match ($this) {
            self::REGISTRATION => 'Registration Fee',
            self::CONSULTATION => 'Consultation Fee',
            self::SERVICE => 'Service Fee',
        };
    }

    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
```

### 3.7 Migration Standards

```php
<?php

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('table_name', function (Blueprint $table) {
            // 1. Primary key
            $table->id();

            // 2. UUID (if model exposed in URLs)
            $table->uuid('uuid')->unique();

            // 3. Tenant FK (always first FK)
            $table->foreignId('facility_id')->constrained()->cascadeOnDelete();

            // 4. Domain FKs
            $table->foreignId('patient_id')->constrained();
            $table->foreignId('department_id')->constrained();

            // 5. Domain columns — enums, strings, text, decimals
            $table->string('name', 200);
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->decimal('amount', 15, 2)->default(0);
            $table->json('metadata')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true);

            // 6. Audit/user FKs
            $table->foreignId('created_by')->constrained('users');

            // 7. Timestamps + soft deletes
            $table->timestamps();
            $table->softDeletes();

            // 8. Composite indexes
            $table->unique(['facility_id', 'code']);
            $table->index(['patient_id', 'created_at']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('table_name');
    }
};
```

**Migration Rules:**
- Always follow the column ordering above
- Use `DECIMAL(15,2)` for all Naira amounts
- Use `ENUM()` for bounded value sets (backed by PHP enum)
- Add composite unique indexes for tenant-scoped uniqueness: `(facility_id, code)`
- Add covering indexes for common query patterns
- Never rename columns — create new, migrate data, drop old
- Keep migrations idempotent — the `down()` method must reverse `up()` completely

### 3.8 Query Optimization

```php
// ✅ GOOD — Eager load with selected columns
$patients = Patient::query()
    ->with(['insurancePartner:id,uuid,name', 'encounters' => fn ($q) =>
        $q->latest()->limit(5)->select('id', 'uuid', 'patient_id', 'encounter_number', 'status', 'created_at')
    ])
    ->select('id', 'uuid', 'name', 'hospital_number', 'phone', 'gender', 'date_of_birth', 'balance')
    ->paginate(20);

// ❌ BAD — N+1 queries, selects everything
$patients = Patient::all();
foreach ($patients as $patient) {
    echo $patient->insurancePartner->name; // N+1!
}

// ✅ GOOD — Use DB::table for reporting queries (read replica)
$revenue = DB::connection('mysql::read')
    ->table('invoices')
    ->where('facility_id', app('tenant')->id())
    ->where('created_at', '>=', $startDate)
    ->selectRaw('DATE(created_at) as date, SUM(total_amount) as total')
    ->groupBy('date')
    ->get();

// ✅ GOOD — Chunked processing for large datasets
Patient::query()
    ->where('created_at', '<', $cutoff)
    ->chunkById(500, function ($patients) {
        // Process batch
    });
```

### 3.9 Route Standards

```php
<?php
// app/Modules/{Module}/routes.php

use Illuminate\Support\Facades\Route;

// All routes in modules are prefixed by the module autoloader.
// Facility-scoped routes are wrapped with facility.access middleware.

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('facilities/{facility}')
        ->middleware(['facility.access'])
        ->group(function () {
            // Resource routes — use minimum role middleware
            Route::middleware('role:receptionist')->group(function () {
                Route::resource('patients', PatientController::class);
            });

            Route::middleware('role:doctor')->group(function () {
                Route::resource('encounters', EncounterController::class);
            });

            Route::middleware('role:cashier')->group(function () {
                Route::resource('invoices', InvoiceController::class);
            });
        });
});
```

**Route Naming Convention:** `{module}.{action}` — e.g., `patients.index`, `encounters.show`, `invoices.store`

### 3.10 Event-Driven Patterns

Use events for side effects that should not block the main request:

```php
// Event
class LabResultCompleted
{
    public function __construct(public readonly LabOrder $labOrder) {}
}

// Listener — fires notification
class NotifyDoctorOfLabResult
{
    public function handle(LabResultCompleted $event): void
    {
        $doctor = $event->labOrder->encounter->attendingDoctor;
        $doctor->notify(new LabResultReady($event->labOrder));
    }
}

// Dispatch in the service/action
event(new LabResultCompleted($labOrder));
```

### 3.11 Money Handling

```php
// Always use DECIMAL(15,2) in DB
// Always cast to 'decimal:2' in model
// Always round to 2 decimal places in PHP

$invoice->update([
    'total_amount' => round($subtotal - $discount + $tax, 2),
    'balance' => round($totalAmount - $amountPaid, 2),
]);

// Never use float comparison for money
// ❌ BAD
if ($balance == 0.00) { ... }

// ✅ GOOD
if (bccomp($balance, '0.00', 2) === 0) { ... }
// Or simply:
if ($invoice->balance <= 0) { ... }
```

### 3.12 Billing & Payment Gate Patterns

The billing system supports three payment modes configured per-facility (and optionally per-department). Every
developer working on billing, queue, lab, radiology, or pharmacy modules MUST understand these patterns.

#### Payment Mode Resolution

```php
<?php
// app/Modules/Billing/Services/BillingSettingsResolver.php
// Resolves the effective payment mode using a priority chain:
//   1. Department-level billing_settings row  (most specific)
//   2. Facility-level billing_settings row    (facility_id set, department_id NULL)
//   3. Facility settings JSON                 (facilities.settings->payment_mode)
//   4. System default                         ('prepay')

use App\Modules\Billing\Models\BillingSetting;
use App\Modules\Facility\Models\Facility;

class BillingSettingsResolver
{
    public function resolve(int $facilityId, ?int $departmentId = null): BillingSettingsDTO
    {
        // Department-level override
        if ($departmentId) {
            $dept = BillingSetting::where('facility_id', $facilityId)
                ->where('department_id', $departmentId)
                ->first();
            if ($dept) return BillingSettingsDTO::from($dept);
        }

        // Facility-level billing_settings
        $facility = BillingSetting::where('facility_id', $facilityId)
            ->whereNull('department_id')
            ->first();
        if ($facility) return BillingSettingsDTO::from($facility);

        // Facility settings JSON fallback
        $settings = Facility::find($facilityId)?->settings ?? [];
        return new BillingSettingsDTO(
            payment_mode: $settings['payment_mode'] ?? 'prepay',
            enforce_payment_before_service: $settings['payment_mode'] !== 'postpay',
            allow_credit_override: $settings['allow_credit_override'] ?? false,
            credit_limit: $settings['max_credit_balance'] ?? 0,
        );
    }
}
```

#### Payment Gate Check

Service departments (Lab, Radiology, Pharmacy) MUST check payment status before accepting work orders:

```php
<?php
// app/Modules/Billing/Services/PaymentGateService.php

use App\Shared\Enums\ServiceStatus;

class PaymentGateService
{
    public function __construct(
        private BillingSettingsResolver $settingsResolver,
    ) {}

    /**
     * Check whether a service department can begin work on an invoice item.
     * Returns true if the item is cleared to proceed.
     */
    public function canProceed(InvoiceItem $item): bool
    {
        // Already cleared statuses
        if (in_array($item->service_status, ServiceStatus::serviceReady())) {
            return true;
        }

        // Insurance patients bypass payment gate (charges go to HMO claim)
        if ($item->invoice?->payment_mode === 'insurance') {
            return true;
        }

        // Emergency encounters bypass all gates — billed after stabilization
        if ($item->invoice?->encounter?->encounter_type === 'emergency') {
            return true;
        }

        // Postpay mode — always proceed (charges accumulate on patient balance)
        $settings = $this->settingsResolver->resolve(
            $item->invoice->facility_id,
            $item->service_department_id
        );
        if ($settings->payment_mode === 'postpay') {
            return true;
        }

        // Prepay mode — item must be paid before service
        return $item->service_status !== ServiceStatus::PENDING_PAYMENT;
    }
}
```

#### Service Invoice Auto-Generation

When a doctor orders lab tests, radiology scans, or prescriptions, the system auto-generates a service invoice:

```php
<?php
// app/Modules/Billing/Actions/CreateServiceInvoiceAction.php

use App\Shared\Enums\InvoiceType;
use App\Shared\Enums\ServiceStatus;

class CreateServiceInvoiceAction
{
    public function __construct(
        private BillingSettingsResolver $settingsResolver,
    ) {}

    /**
     * @param  array  $orderables  Array of ordered items (LabOrder, RadiologyOrder, Prescription)
     */
    public function execute(
        Patient $patient,
        Encounter $encounter,
        array $orderables,
        ?int $departmentId = null,
    ): Invoice {
        $settings = $this->settingsResolver->resolve(
            app('tenant')->id(),
            $departmentId,
        );

        return DB::transaction(function () use ($patient, $encounter, $orderables, $settings) {
            $paymentMode = $patient->insurance_partner_id
                ? 'insurance'
                : $settings->payment_mode;

            $invoice = Invoice::create([
                'invoice_type' => InvoiceType::SERVICE,
                'patient_id' => $patient->id,
                'encounter_id' => $encounter->id,
                'payment_mode' => $paymentMode,
                // ... other fields
            ]);

            foreach ($orderables as $orderable) {
                $serviceStatus = $paymentMode === 'prepay'
                    ? ServiceStatus::PENDING_PAYMENT
                    : ServiceStatus::SERVICE_IN_PROGRESS;

                $invoice->items()->create([
                    'product_id' => $orderable->product_id,
                    'service_status' => $serviceStatus,
                    'service_department_id' => $orderable->department_id,
                    'orderable_type' => get_class($orderable),
                    'orderable_id' => $orderable->id,
                    // ... pricing fields
                ]);
            }

            // Queue entry for service department (with payment gating)
            foreach ($orderables as $orderable) {
                QueueEntry::create([
                    'department_id' => $orderable->department_id,
                    'patient_id' => $patient->id,
                    'invoice_id' => $invoice->id,
                    'status' => $paymentMode === 'prepay' ? 'waiting_payment' : 'waiting',
                    'payment_status' => $paymentMode === 'prepay' ? 'pending' : 'not_required',
                ]);
            }

            return $invoice;
        });
    }
}
```

**Key Rules for Billing Code:**
- ALWAYS resolve payment mode via `BillingSettingsResolver` — never hard-code 'prepay' or 'postpay'
- ALWAYS check `PaymentGateService::canProceed()` before rendering "Accept" or "Start Work" buttons
- NEVER deduct stock in prepay mode until payment is confirmed and service begins
- Insurance and emergency encounters ALWAYS bypass payment gates
- Credit overrides MUST record `credit_authorized_by` and `credit_reason` for audit trail

---

## 4. Frontend Guidelines (React 19.2 + Inertia.js)

### 4.1 Directory Structure

```
resources/js/
├── Components/                    # Reusable UI components
│   ├── ui/                        # Base shadcn/ui primitives (Button, Input, etc.)
│   ├── common/                    # App-level reusable (DataTable, StatCard, etc.)
│   ├── forms/                     # Form field wrappers (FormInput, FormSelect, etc.)
│   ├── feedback/                  # Toast, Alert, ConfirmDialog, EmptyState
│   ├── layout/                    # Sidebar, Header, Breadcrumb, PageHeader
│   ├── domain/                    # Domain-specific reusables (PatientCard, VitalChart)
│   └── theme-provider.tsx         # ThemeProvider context (light/dark/system)
├── Hooks/                         # Custom React hooks
│   ├── useDebounce.ts
│   ├── useDebouncedCallback.ts    # Debounced callback for DataTable search
│   ├── useFilters.ts
│   ├── useExport.ts
│   ├── useVoiceInput.ts
│   ├── useKeyboardShortcut.ts
│   ├── usePermission.ts
│   └── use-theme.ts               # useTheme() hook — { theme, setTheme }
├── Layouts/                       # Page layouts
│   ├── AuthLayout.tsx             # Login/register pages
│   ├── DashboardLayout.tsx        # Main app layout (sidebar + header)
│   ├── PrintLayout.tsx            # Print-optimized layout (A4 reports)
│   └── ThermalPrintLayout.tsx     # 80mm thermal receipt/invoice layout
├── Pages/                         # Inertia page components (1:1 with routes)
│   ├── Auth/
│   │   ├── Login.tsx
│   │   └── ForgotPassword.tsx
│   ├── Dashboard/
│   │   └── Index.tsx
│   ├── Patient/
│   │   ├── Index.tsx
│   │   ├── Create.tsx
│   │   ├── Show.tsx
│   │   └── Edit.tsx
│   ├── Billing/
│   ├── Clinical/
│   ├── Laboratory/
│   ├── Pharmacy/
│   ├── Inpatient/
│   ├── Insurance/
│   ├── HR/
│   ├── Analytics/
│   └── Admin/
├── Types/                         # TypeScript type definitions
│   ├── index.d.ts                 # Global types + Inertia page props
│   ├── models.ts                  # Database model interfaces
│   ├── enums.ts                   # Enum value types matching PHP enums
│   └── api.ts                     # API response shapes
├── Utils/                         # Pure helper functions
│   ├── formatters.ts              # formatNaira, formatDate, formatAge
│   ├── validators.ts              # Client-side validation helpers
│   ├── constants.ts               # App-wide constants
│   └── permissions.ts             # Role/permission check helpers
└── app.tsx                        # Inertia app entry point
```

### 4.2 Component Architecture

#### The Component Pyramid

```
┌─────────────────────────────────────────────┐
│              PAGE COMPONENTS                │  ← 1 per route. Receives Inertia props.
│         (Pages/Patient/Index.tsx)            │     Composes layout + domain components.
├─────────────────────────────────────────────┤
│           DOMAIN COMPONENTS                 │  ← Module-specific composites.
│    (PatientCard, EncounterTimeline,          │     Built from common + ui components.
│     VitalSignsForm, PrescriptionBuilder)    │
├─────────────────────────────────────────────┤
│            COMMON COMPONENTS                │  ← App-wide reusable composites.
│     (DataTable, StatCard, PageHeader,       │     Built from ui primitives.
│      FormInput, ConfirmDialog, ExportMenu)  │
├─────────────────────────────────────────────┤
│            UI PRIMITIVES (shadcn/ui)        │  ← Lowest level. Raw building blocks.
│     (Button, Input, Dialog, Select,         │     Rarely modified directly.
│      Card, Badge, Tooltip, Tabs)            │
└─────────────────────────────────────────────┘
```

**Rules:**
- Page components ONLY compose; they never contain complex UI logic
- Domain components are module-specific but still reusable within that module
- Common components are module-agnostic — they work anywhere
- UI primitives come from shadcn/ui — modify only via the shadcn config

### 4.3 Component Writing Standards

Every component MUST follow this template:

```tsx
// resources/js/Components/common/StatCard.tsx

import { type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { cn } from '@/lib/utils';
import { type Icon as TablerIcon } from '@tabler/icons-react';

// ─── Types ──────────────────────────────────────────────────────────
interface StatCardProps {
    /** Card title/label */
    title: string;
    /** Primary value to display */
    value: string | number;
    /** Optional description or sub-text */
    description?: string;
    /** Optional icon component */
    icon?: TablerIcon;
    /** Trend indicator */
    trend?: {
        value: number;
        direction: 'up' | 'down' | 'neutral';
    };
    /** Variant styling */
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
    /** Additional CSS classes */
    className?: string;
    /** Click handler */
    onClick?: () => void;
    /** Loading state */
    isLoading?: boolean;
    /** Custom content slot */
    children?: ReactNode;
}

// ─── Variant Styles ────────────────────────────────────────────────
const variantStyles = {
    default: 'border-border',
    success: 'border-l-4 border-l-emerald-500',
    warning: 'border-l-4 border-l-amber-500',
    danger: 'border-l-4 border-l-red-500',
    info: 'border-l-4 border-l-blue-500',
} as const;

const trendColors = {
    up: 'text-emerald-600',
    down: 'text-red-600',
    neutral: 'text-muted-foreground',
} as const;

// ─── Component ─────────────────────────────────────────────────────
export function StatCard({
    title,
    value,
    description,
    icon: Icon,
    trend,
    variant = 'default',
    className,
    onClick,
    isLoading = false,
    children,
}: StatCardProps) {
    return (
        <Card
            className={cn(
                'transition-all duration-200',
                variantStyles[variant],
                onClick && 'cursor-pointer hover:shadow-md',
                className,
            )}
            onClick={onClick}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="h-8 w-24 animate-pulse rounded bg-muted" />
                ) : (
                    <>
                        <div className="text-2xl font-bold">{value}</div>
                        {trend && (
                            <p className={cn('text-xs', trendColors[trend.direction])}>
                                {trend.direction === 'up' ? '↑' : trend.direction === 'down' ? '↓' : '→'}
                                {' '}{Math.abs(trend.value)}% from last period
                            </p>
                        )}
                        {description && (
                            <p className="text-xs text-muted-foreground mt-1">{description}</p>
                        )}
                    </>
                )}
                {children}
            </CardContent>
        </Card>
    );
}
```

**Component Checklist:**

- [ ] Written in TypeScript with explicit prop interface
- [ ] Accepts `className` prop for style overrides
- [ ] Uses `cn()` utility for conditional class merging
- [ ] Has loading state (`isLoading` or skeleton)
- [ ] Has JSDoc comments on the interface
- [ ] Uses Tailwind classes — zero inline styles
- [ ] Destructures props in the function signature
- [ ] Named export (not default export) for better refactoring
- [ ] Uses semantic HTML elements
- [ ] Includes ARIA labels for interactive elements

### 4.4 Page Component Pattern

Every Inertia page follows this structure:

```tsx
// resources/js/Pages/Patient/Index.tsx

import { Head, router } from '@inertiajs/react';
import { DashboardLayout } from '@/Layouts/DashboardLayout';
import { PageHeader } from '@/Components/common/PageHeader';
import { DataTable } from '@/Components/common/DataTable';
import { useFilters } from '@/Hooks/useFilters';
import type { Patient, PaginatedResponse, PageFilters } from '@/Types/models';
import { formatDate, formatNaira } from '@/Utils/formatters';
import { IconPlus } from '@tabler/icons-react';

// ─── Types ──────────────────────────────────────────────────────────
interface Props {
    patients: PaginatedResponse<Patient>;
    filters: PageFilters;
}

// ─── Column Definitions ────────────────────────────────────────────
const columns = [
    { key: 'hospital_number', label: 'Hospital No.', sortable: true },
    { key: 'name', label: 'Patient Name', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'gender', label: 'Gender' },
    {
        key: 'date_of_birth',
        label: 'Age',
        render: (patient: Patient) => patient.date_of_birth
            ? formatDate(patient.date_of_birth, 'age')
            : '—',
    },
    {
        key: 'balance',
        label: 'Balance',
        render: (patient: Patient) => formatNaira(patient.balance),
        align: 'right' as const,
    },
];

// ─── Page Component ────────────────────────────────────────────────
export default function PatientIndex({ patients, filters }: Props) {
    const { search, setSearch, handleFilter } = useFilters(filters);

    return (
        <DashboardLayout>
            <Head title="Patients" />

            <PageHeader
                title="Patients"
                description="Manage patient records and registration"
                action={{
                    label: 'Register Patient',
                    icon: Plus,
                    href: route('patients.create'),
                }}
            />

            <DataTable
                data={patients}
                columns={columns}
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search by name, phone, or hospital number..."
                onRowClick={(patient) => router.visit(route('patients.show', patient.uuid))}
                exportOptions={{
                    filename: 'patients',
                    formats: ['csv', 'xlsx', 'pdf'],
                }}
                emptyState={{
                    title: 'No patients found',
                    description: 'Get started by registering your first patient.',
                    action: {
                        label: 'Register Patient',
                        href: route('patients.create'),
                    },
                }}
            />
        </DashboardLayout>
    );
}
```

### 4.5 Form Patterns

Use Inertia's `useForm` hook for ALL forms:

```tsx
// resources/js/Pages/Patient/Create.tsx

import { Head } from '@inertiajs/react';
import { useForm } from '@inertiajs/react';
import { DashboardLayout } from '@/Layouts/DashboardLayout';
import { PageHeader } from '@/Components/common/PageHeader';
import { FormCard } from '@/Components/forms/FormCard';
import { FormInput } from '@/Components/forms/FormInput';
import { FormSelect } from '@/Components/forms/FormSelect';
import { FormDatePicker } from '@/Components/forms/FormDatePicker';
import { Button } from '@/Components/ui/button';
import { GENDER_OPTIONS, BLOOD_GROUP_OPTIONS, GENOTYPE_OPTIONS } from '@/Utils/constants';

interface Props {
    insurancePartners: Array<{ id: number; name: string }>;
}

export default function PatientCreate({ insurancePartners }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        gender: '',
        date_of_birth: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        state: '',
        blood_group: '',
        genotype: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        insurance_partner_id: '',
        insurance_number: '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(route('patients.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <DashboardLayout>
            <Head title="Register Patient" />
            <PageHeader title="Register New Patient" backHref={route('patients.index')} />

            <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
                <FormCard title="Personal Information">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput
                            label="Full Name"
                            value={data.name}
                            onChange={(v) => setData('name', v)}
                            error={errors.name}
                            required
                            autoFocus
                        />
                        <FormSelect
                            label="Gender"
                            value={data.gender}
                            onChange={(v) => setData('gender', v)}
                            options={GENDER_OPTIONS}
                            error={errors.gender}
                            required
                        />
                        <FormDatePicker
                            label="Date of Birth"
                            value={data.date_of_birth}
                            onChange={(v) => setData('date_of_birth', v)}
                            error={errors.date_of_birth}
                            maxDate={new Date()}
                        />
                        <FormInput
                            label="Phone Number"
                            value={data.phone}
                            onChange={(v) => setData('phone', v)}
                            error={errors.phone}
                            placeholder="+234 XXX XXX XXXX"
                        />
                    </div>
                </FormCard>

                <FormCard title="Medical Information">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormSelect
                            label="Blood Group"
                            value={data.blood_group}
                            onChange={(v) => setData('blood_group', v)}
                            options={BLOOD_GROUP_OPTIONS}
                            error={errors.blood_group}
                        />
                        <FormSelect
                            label="Genotype"
                            value={data.genotype}
                            onChange={(v) => setData('genotype', v)}
                            options={GENOTYPE_OPTIONS}
                            error={errors.genotype}
                        />
                    </div>
                </FormCard>

                <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => history.back()}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Registering...' : 'Register Patient'}
                    </Button>
                </div>
            </form>
        </DashboardLayout>
    );
}
```

---

## 5. Reusable Component Library

Every one of these components MUST be built before any page components. Frontend Dev A owns the component library.

### 5.1 Base UI Components (shadcn/ui)

These are already provided by shadcn/ui. Install and configure once:

| Component | Source | Notes |
|-----------|--------|-------|
| `Button` | shadcn/ui | Add IHMS variants: `ghost-danger`, `loading` state |
| `Input` | shadcn/ui | Extend with `startIcon`, `endIcon` support |
| `Select` | shadcn/ui | Wrap Radix Select + searchable option |
| `Dialog` / `Sheet` | shadcn/ui | Standard modal/drawer |
| `Card` | shadcn/ui | Used as base for all card components |
| `Badge` | shadcn/ui | For status labels |
| `Tooltip` | shadcn/ui | Required on all icon-only buttons |
| `Tabs` | shadcn/ui | For section navigation |
| `Table` | shadcn/ui | Base for DataTable |
| `Skeleton` | shadcn/ui | Loading states for every component |
| `Toast` | shadcn/ui (Sonner) | Flash message handler |
| `DropdownMenu` | shadcn/ui | For action menus |
| `Command` | shadcn/ui | For command palette (Ctrl+K) |
| `Calendar` | shadcn/ui | Date picker base |
| `Separator` | shadcn/ui | Visual dividers |
| `Avatar` | shadcn/ui | User avatars |
| `Progress` | shadcn/ui | Progress bars |
| `Switch` | shadcn/ui | Toggle switches |
| `Checkbox` | shadcn/ui | Checkboxes |
| `RadioGroup` | shadcn/ui | Radio buttons |
| `Textarea` | shadcn/ui | Multi-line text |
| `Label` | shadcn/ui | Form labels |
| `Alert` | shadcn/ui | Alert banners |
| `Popover` | shadcn/ui | Popovers |

### 5.2 Common Components (IHMS Custom)

These MUST be built as the first development task:

#### `DataTable` — The Most Critical Component

> Built on `@tanstack/react-table` 8.x for headless table logic (sorting, filtering, pagination,
> column visibility, row selection) — rendered with shadcn/ui `Table` primitives and Tailwind tokens.
> **Search is enabled by default** — every DataTable renders a search input unless explicitly
> disabled with `searchable={false}`. The `dense` prop reduces row height for data-dense views.

```tsx
// resources/js/Components/common/DataTable.tsx

import { useState, useMemo, useCallback, type ReactNode } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    flexRender,
    type ColumnDef,
    type SortingState,
    type ColumnFiltersState,
    type VisibilityState,
    type RowSelectionState,
    type Row,
} from '@tanstack/react-table';
import { router } from '@inertiajs/react';
import {
    Table, TableBody, TableCell, TableHead,
    TableHeader, TableRow,
} from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Checkbox } from '@/Components/ui/checkbox';
import {
    DropdownMenu, DropdownMenuCheckboxItem,
    DropdownMenuContent, DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import {
    Select, SelectContent, SelectItem,
    SelectTrigger, SelectValue,
} from '@/Components/ui/select';
import {
    IconArrowsUpDown, IconArrowUp, IconArrowDown, IconSearch,
    IconDownload, IconAdjustmentsHorizontal, IconDots,
    IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight,
    IconLoader2, IconFileSpreadsheet, IconFileText, IconFileDownload,
} from '@tabler/icons-react';
import { type Icon as TablerIcon } from '@tabler/icons-react';
import { cn } from '@/Lib/utils';
import { useDebouncedCallback } from '@/Hooks/useDebouncedCallback';

// ─── Types ──────────────────────────────────────────────────────────

/** Extend @tanstack/react-table ColumnDef with IHMS extras */
export interface DataTableColumn<T> {
    /** Property key from the data object */
    key: string;
    /** Display header label */
    label: string;
    /** Enable server-side sorting on this column */
    sortable?: boolean;
    /** Cell text alignment */
    align?: 'left' | 'center' | 'right';
    /** Fixed column width (CSS value) */
    width?: string;
    /** Custom cell renderer */
    render?: (row: T) => ReactNode;
    /** Value extractor for CSV/XLSX export */
    exportValue?: (row: T) => string | number;
    /** Hide column by default (togglable via column visibility) */
    hidden?: boolean;
    /** Disable column from being hidden */
    pinned?: boolean;
}

export interface ExportOptions {
    filename: string;
    formats: ('csv' | 'xlsx' | 'pdf')[];
    /** Extra columns only included in exports */
    extraColumns?: DataTableColumn<any>[];
}

export interface EmptyState {
    title: string;
    description?: string;
    icon?: TablerIcon;
    action?: { label: string; href: string };
}

export interface DropdownAction {
    label: string;
    icon?: TablerIcon;
    onClick: () => void;
    variant?: 'default' | 'destructive';
    /** Separator before this item */
    separator?: boolean;
}

/** Laravel paginator shape from Inertia */
export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

export interface DataTableProps<T extends Record<string, unknown>> {
    /** Paginated data from Inertia (Laravel paginator) */
    data: PaginatedResponse<T>;

    /** Column definitions */
    columns: DataTableColumn<T>[];

    // ─── Search (enabled by default) ─────────────────────────────
    /** Enable/disable the search input. Defaults to `true`. */
    searchable?: boolean;
    /** Current search input value (controlled) */
    searchValue?: string;
    /** Search change handler (server-side — triggers Inertia reload) */
    onSearchChange?: (value: string) => void;
    /** Debounce delay in ms. Default: 300 */
    searchDebounce?: number;
    /** Search input placeholder */
    searchPlaceholder?: string;

    // ─── Interaction ────────────────────────────────────────────
    /** Row click handler */
    onRowClick?: (row: T) => void;
    /** Bulk selection support */
    selectable?: boolean;
    onSelectionChange?: (selected: T[]) => void;

    // ─── Features ───────────────────────────────────────────────
    /** Export configuration */
    exportOptions?: ExportOptions;
    /** Custom filter components rendered next to search */
    filters?: ReactNode;
    /** Custom toolbar actions rendered after filters */
    toolbarActions?: ReactNode;
    /** Empty state configuration */
    emptyState?: EmptyState;
    /** Per-row actions dropdown */
    rowActions?: (row: T) => DropdownAction[];
    /** Enable column visibility toggle dropdown. Default: true */
    columnToggle?: boolean;

    // ─── Appearance ─────────────────────────────────────────────
    /** Dense mode — smaller row padding, reduced font size */
    dense?: boolean;
    /** Additional CSS classes on the wrapper */
    className?: string;
    /** Loading skeleton */
    isLoading?: boolean;
    /** Sticky header on scroll */
    stickyHeader?: boolean;
    /** Striped rows */
    striped?: boolean;
    /** Bordered cells */
    bordered?: boolean;
    /** Hide pagination controls */
    hidePagination?: boolean;
    /** Page size options. Default: [10, 25, 50, 100] */
    pageSizeOptions?: number[];
    /** Custom row className generator */
    rowClassName?: (row: T) => string;
}

// ─── Component ──────────────────────────────────────────────────────

export function DataTable<T extends Record<string, unknown>>({
    data,
    columns: columnDefs,
    searchable = true,
    searchValue: controlledSearch,
    onSearchChange,
    searchDebounce = 300,
    searchPlaceholder = 'Search…',
    onRowClick,
    selectable = false,
    onSelectionChange,
    exportOptions,
    filters,
    toolbarActions,
    emptyState,
    rowActions,
    columnToggle = true,
    dense = false,
    className,
    isLoading = false,
    stickyHeader = false,
    striped = false,
    bordered = false,
    hidePagination = false,
    pageSizeOptions = [10, 25, 50, 100],
    rowClassName,
}: DataTableProps<T>) {
    // ─── State ──────────────────────────────────────────────────
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        () => Object.fromEntries(
            columnDefs.filter(c => c.hidden).map(c => [c.key, false])
        )
    );
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [internalSearch, setInternalSearch] = useState(controlledSearch ?? '');

    // Debounced server-side search
    const debouncedSearch = useDebouncedCallback((value: string) => {
        onSearchChange?.(value);
    }, searchDebounce);

    const handleSearchChange = useCallback((value: string) => {
        setInternalSearch(value);
        debouncedSearch(value);
    }, [debouncedSearch]);

    // ─── Build @tanstack/react-table columns ────────────────────
    const tanstackColumns = useMemo<ColumnDef<T>[]>(() => {
        const cols: ColumnDef<T>[] = [];

        // Selection checkbox column
        if (selectable) {
            cols.push({
                id: '_select',
                header: ({ table }) => (
                    <Checkbox
                        checked={table.getIsAllPageRowsSelected()}
                        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
                        aria-label="Select all"
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(v) => row.toggleSelected(!!v)}
                        aria-label="Select row"
                    />
                ),
                enableSorting: false,
                enableHiding: false,
                size: 40,
            });
        }

        // Data columns
        for (const col of columnDefs) {
            cols.push({
                id: col.key,
                accessorKey: col.key,
                header: ({ column }) => {
                    if (!col.sortable) {
                        return <span className={cn(
                            col.align === 'right' && 'text-right',
                            col.align === 'center' && 'text-center',
                        )}>{col.label}</span>;
                    }
                    return (
                        <Button
                            variant="ghost"
                            size="sm"
                            className={cn('-ml-3 h-8', col.align === 'right' && 'ml-auto')}
                            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                        >
                            {col.label}
                            {column.getIsSorted() === 'asc' ? (
                                <ArrowUp className="ml-1 h-3 w-3" />
                            ) : column.getIsSorted() === 'desc' ? (
                                <ArrowDown className="ml-1 h-3 w-3" />
                            ) : (
                                <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />
                            )}
                        </Button>
                    );
                },
                cell: ({ row }) => {
                    const value = row.getValue(col.key);
                    const content = col.render
                        ? col.render(row.original)
                        : (value as ReactNode) ?? '—';
                    return (
                        <div className={cn(
                            col.align === 'right' && 'text-right',
                            col.align === 'center' && 'text-center',
                        )}>
                            {content}
                        </div>
                    );
                },
                enableSorting: col.sortable ?? false,
                enableHiding: !col.pinned,
                size: col.width ? parseInt(col.width) : undefined,
            });
        }

        // Row actions column
        if (rowActions) {
            cols.push({
                id: '_actions',
                header: () => <span className="sr-only">Actions</span>,
                cell: ({ row }) => {
                    const actions = rowActions(row.original);
                    if (!actions.length) return null;
                    return (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {actions.map((action, i) => (
                                    <DropdownMenuItem
                                        key={i}
                                        onClick={action.onClick}
                                        className={cn(
                                            action.variant === 'destructive' && 'text-destructive'
                                        )}
                                    >
                                        {action.icon && <action.icon className="mr-2 h-4 w-4" />}
                                        {action.label}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    );
                },
                enableSorting: false,
                enableHiding: false,
                size: 48,
            });
        }

        return cols;
    }, [columnDefs, selectable, rowActions]);

    // ─── Table Instance ─────────────────────────────────────────
    const table = useReactTable({
        data: data.data,
        columns: tanstackColumns,
        state: { sorting, columnFilters, columnVisibility, rowSelection },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        manualPagination: true,         // Server-side via Inertia
        pageCount: data.last_page,
    });

    // Sync row selection to parent
    const selectedRows = table.getFilteredSelectedRowModel().rows.map(r => r.original);

    // ─── Pagination helpers ─────────────────────────────────────
    const goToPage = (page: number) => {
        router.reload({ data: { page }, only: ['data'], preserveState: true });
    };

    // ─── Export ─────────────────────────────────────────────────
    const handleExport = async (format: 'csv' | 'xlsx' | 'pdf') => {
        const exportCols = [...columnDefs, ...(exportOptions?.extraColumns ?? [])];
        const rows = data.data.map(row =>
            exportCols.reduce((acc, col) => {
                acc[col.label] = col.exportValue
                    ? col.exportValue(row)
                    : (row[col.key as keyof T] as string | number) ?? '';
                return acc;
            }, {} as Record<string, string | number>)
        );

        if (format === 'csv') {
            const { exportToCsv } = await import('@/Utils/exportToCsv');
            exportToCsv(rows, exportOptions!.filename);
        } else if (format === 'xlsx') {
            const { exportToXlsx } = await import('@/Utils/exportToXlsx');
            exportToXlsx(rows, exportOptions!.filename);
        } else if (format === 'pdf') {
            const { exportToPdf } = await import('@/Utils/exportToPdf');
            exportToPdf(rows, exportOptions!.filename);
        }
    };

    // ─── Render ─────────────────────────────────────────────────
    const cellPadding = dense ? 'px-3 py-1.5' : 'px-4 py-3';
    const fontSize = dense ? 'text-xs' : 'text-sm';

    return (
        <div className={cn('space-y-3', className)}>
            {/* ── Toolbar ──────────────────────────────────────── */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center gap-2">
                    {/* Search — enabled by default */}
                    {searchable && (
                        <div className="relative w-full max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder={searchPlaceholder}
                                value={internalSearch}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                className={cn('pl-8', dense && 'h-8 text-xs')}
                            />
                        </div>
                    )}
                    {filters}
                </div>

                <div className="flex items-center gap-2">
                    {/* Bulk action count */}
                    {selectable && selectedRows.length > 0 && (
                        <Badge variant="secondary" className="mr-2">
                            {selectedRows.length} selected
                        </Badge>
                    )}

                    {toolbarActions}

                    {/* Export */}
                    {exportOptions && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size={dense ? 'sm' : 'default'}>
                                    <Download className="mr-2 h-4 w-4" /> Export
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                {exportOptions.formats.includes('csv') && (
                                    <DropdownMenuItem onClick={() => handleExport('csv')}>
                                        <FileDown className="mr-2 h-4 w-4" /> CSV
                                    </DropdownMenuItem>
                                )}
                                {exportOptions.formats.includes('xlsx') && (
                                    <DropdownMenuItem onClick={() => handleExport('xlsx')}>
                                        <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel
                                    </DropdownMenuItem>
                                )}
                                {exportOptions.formats.includes('pdf') && (
                                    <DropdownMenuItem onClick={() => handleExport('pdf')}>
                                        <FileText className="mr-2 h-4 w-4" /> PDF
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    {/* Column Visibility Toggle */}
                    {columnToggle && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size={dense ? 'sm' : 'default'}>
                                    <SlidersHorizontal className="mr-2 h-4 w-4" /> Columns
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40">
                                {table.getAllColumns()
                                    .filter(col => col.getCanHide())
                                    .map(col => (
                                        <DropdownMenuCheckboxItem
                                            key={col.id}
                                            checked={col.getIsVisible()}
                                            onCheckedChange={(v) => col.toggleVisibility(!!v)}
                                        >
                                            {columnDefs.find(c => c.key === col.id)?.label ?? col.id}
                                        </DropdownMenuCheckboxItem>
                                    ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>

            {/* ── Table ────────────────────────────────────────── */}
            <div className={cn(
                'rounded-md border border-border bg-card',
                bordered && '[&_td]:border [&_th]:border',
            )}>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className={cn(stickyHeader && 'sticky top-0 z-10 bg-muted')}>
                            {table.getHeaderGroups().map(hg => (
                                <TableRow key={hg.id}>
                                    {hg.headers.map(header => (
                                        <TableHead
                                            key={header.id}
                                            className={cn(cellPadding, fontSize, 'font-medium text-muted-foreground')}
                                            style={header.getSize() !== 150 ? { width: header.getSize() } : undefined}
                                        >
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                // Skeleton rows
                                Array.from({ length: data.per_page }).map((_, i) => (
                                    <TableRow key={`skeleton-${i}`}>
                                        {tanstackColumns.map((_, ci) => (
                                            <TableCell key={ci} className={cellPadding}>
                                                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : table.getRowModel().rows.length === 0 ? (
                                // Empty state
                                <TableRow>
                                    <TableCell colSpan={tanstackColumns.length} className="h-32 text-center">
                                        {emptyState ? (
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                {emptyState.icon && <emptyState.icon className="h-8 w-8 opacity-50" />}
                                                <p className="font-medium">{emptyState.title}</p>
                                                {emptyState.description && (
                                                    <p className="text-sm">{emptyState.description}</p>
                                                )}
                                                {emptyState.action && (
                                                    <Button size="sm" className="mt-2" asChild>
                                                        <a href={emptyState.action.href}>{emptyState.action.label}</a>
                                                    </Button>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground">No results.</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                // Data rows
                                table.getRowModel().rows.map(row => (
                                    <TableRow
                                        key={row.id}
                                        data-state={row.getIsSelected() && 'selected'}
                                        className={cn(
                                            onRowClick && 'cursor-pointer',
                                            striped && 'even:bg-muted/40',
                                            rowClassName?.(row.original),
                                        )}
                                        onClick={() => onRowClick?.(row.original)}
                                    >
                                        {row.getVisibleCells().map(cell => (
                                            <TableCell key={cell.id} className={cn(cellPadding, fontSize)}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* ── Pagination ───────────────────────────────────── */}
            {!hidePagination && data.last_page > 1 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className={cn('text-muted-foreground', fontSize)}>
                        Showing {data.from ?? 0}–{data.to ?? 0} of {data.total}
                    </p>

                    <div className="flex items-center gap-2">
                        {/* Page size selector */}
                        <Select
                            value={String(data.per_page)}
                            onValueChange={(v) => router.reload({ data: { per_page: v, page: 1 }, preserveState: true })}
                        >
                            <SelectTrigger className={cn('w-[100px]', dense && 'h-8 text-xs')}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {pageSizeOptions.map(size => (
                                    <SelectItem key={size} value={String(size)}>
                                        {size} / page
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Navigation buttons */}
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline" size="icon"
                                className={cn(dense && 'h-8 w-8')}
                                disabled={data.current_page <= 1}
                                onClick={() => goToPage(1)}
                            >
                                <ChevronsLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline" size="icon"
                                className={cn(dense && 'h-8 w-8')}
                                disabled={data.current_page <= 1}
                                onClick={() => goToPage(data.current_page - 1)}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            <span className={cn('px-2 font-medium', fontSize)}>
                                {data.current_page} / {data.last_page}
                            </span>

                            <Button
                                variant="outline" size="icon"
                                className={cn(dense && 'h-8 w-8')}
                                disabled={data.current_page >= data.last_page}
                                onClick={() => goToPage(data.current_page + 1)}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline" size="icon"
                                className={cn(dense && 'h-8 w-8')}
                                disabled={data.current_page >= data.last_page}
                                onClick={() => goToPage(data.last_page)}
                            >
                                <ChevronsRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
```

**DataTable `dense` prop behavior:**

| Aspect | Default (`dense={false}`) | Dense (`dense={true}`) |
|---|---|---|
| Cell padding | `px-4 py-3` | `px-3 py-1.5` |
| Font size | `text-sm` (14px) | `text-xs` (12px) |
| Search input | Standard height | `h-8` |
| Buttons | Default size | `size="sm"` |
| Pagination controls | Default | `h-8 w-8` icons |
| **Best for** | Standard list pages | Dense dashboards, audit logs, comparison tables |

**DataTable MUST support:**
- Server-side pagination via Inertia (Laravel paginator integration)
- Server-side sorting (sends sort params back to controller via `@tanstack/react-table` `SortingState`)
- **Search enabled by default** — debounced input (configurable, default 300ms)
- Column visibility toggle dropdown
- Row selection (checkbox) with bulk actions and selection count badge
- CSV, XLSX, PDF export (lazy-loaded via dynamic `import()`)
- Loading skeleton (auto-sized to `per_page`)
- Empty state with icon, description, and action button
- Row click navigation
- Row action dropdown (edit, delete, view) with destructive variant
- Responsive: horizontal scroll on mobile
- Keyboard navigation (↑/↓ rows, Enter to click)
- `dense` prop for data-dense views (audit logs, comparisons, analytics)
- `striped` prop for alternating row backgrounds
- `bordered` prop for cell borders
- `stickyHeader` prop for long scrollable lists
- Custom `rowClassName` for conditional row styling (e.g., overdue = red tint)
- Custom `filters` and `toolbarActions` slots
- Column resize (optional drag)
- Sticky header on scroll

**Required Hook — `useDebouncedCallback`:**

```tsx
// resources/js/Hooks/useDebouncedCallback.ts

import { useCallback, useRef } from 'react';

export function useDebouncedCallback<T extends (...args: any[]) => void>(
    callback: T,
    delay: number,
): T {
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
    return useCallback(
        ((...args: Parameters<T>) => {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => callback(...args), delay);
        }) as T,
        [callback, delay],
    );
}
```

**`dense` DataTable usage example (Audit Log):**

```tsx
// resources/js/Pages/Settings/AuditLog.tsx

import { Head } from '@inertiajs/react';
import { DashboardLayout } from '@/Layouts/DashboardLayout';
import { PageHeader } from '@/Components/common/PageHeader';
import { DataTable } from '@/Components/common/DataTable';
import { useFilters } from '@/Hooks/useFilters';
import { Badge } from '@/Components/ui/badge';
import { formatDateTime } from '@/Utils/formatters';

const columns = [
    { key: 'created_at', label: 'Time', sortable: true,
      render: (row) => formatDateTime(row.created_at) },
    { key: 'user_name', label: 'User', sortable: true },
    { key: 'event', label: 'Action', sortable: true,
      render: (row) => <Badge variant="outline">{row.event}</Badge> },
    { key: 'auditable_type', label: 'Entity' },
    { key: 'old_values', label: 'Changed', render: (row) =>
        Object.keys(row.old_values ?? {}).join(', ') || '—' },
    { key: 'ip_address', label: 'IP' },
];

export default function AuditLog({ audits, filters }) {
    const { search, setSearch } = useFilters(filters);

    return (
        <DashboardLayout>
            <Head title="Audit Log" />
            <PageHeader title="Audit Log" description="Track all system changes" />

            <DataTable
                data={audits}
                columns={columns}
                dense                               {/* ← dense mode */}
                striped                               {/* ← alternating rows */}
                stickyHeader                          {/* ← sticky header */}
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search by user, action, or entity..."
                exportOptions={{ filename: 'audit-log', formats: ['csv', 'xlsx'] }}
            />
        </DashboardLayout>
    );
}
```

> **Rule:** Every page that renders a list of data **MUST** use the `DataTable` component.
> Never build one-off inline `<table>` elements. The only exception is Blade-only print
> templates (thermal receipts, A4 reports) where React is not rendered.

#### `PageHeader`

```tsx
interface PageHeaderProps {
    title: string;
    description?: string;
    backHref?: string;
    action?: {
        label: string;
        icon?: TablerIcon;
        href?: string;
        onClick?: () => void;
        variant?: 'default' | 'outline' | 'destructive';
    };
    /** Additional actions (dropdown or button group) */
    secondaryActions?: Array<{
        label: string;
        icon?: TablerIcon;
        onClick: () => void;
    }>;
    /** Breadcrumb trail */
    breadcrumbs?: Array<{ label: string; href?: string }>;
    className?: string;
}
```

#### `StatCard` (defined above in 4.3)

#### `FormInput`, `FormSelect`, `FormDatePicker`, `FormTextarea`

Form field wrappers that standardize label + input + error display:

```tsx
interface FormInputProps {
    label: string;
    value: string | number;
    onChange: (value: string) => void;
    error?: string;
    type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    autoFocus?: boolean;
    startIcon?: TablerIcon;
    endIcon?: TablerIcon;
    hint?: string;
    className?: string;
    /** Voice input support — shows microphone button */
    voiceEnabled?: boolean;
}
```

#### `FormCard`

Groups form fields with a title and optional description:

```tsx
interface FormCardProps {
    title: string;
    description?: string;
    children: ReactNode;
    collapsible?: boolean;
    defaultOpen?: boolean;
    className?: string;
}
```

#### `ConfirmDialog`

Modal confirmation for destructive actions:

```tsx
interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
    isLoading?: boolean;
}
```

#### `EmptyState`

Consistent empty/no-data display:

```tsx
interface EmptyStateProps {
    icon?: TablerIcon;
    title: string;
    description?: string;
    action?: { label: string; href?: string; onClick?: () => void };
    className?: string;
}
```

#### `StatusBadge`

Renders status with appropriate color:

```tsx
interface StatusBadgeProps {
    status: string;
    /** Map of status → variant */
    variants?: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'secondary'>;
    className?: string;
}

// Default variant mapping
const defaultVariants: Record<string, string> = {
    active: 'success',
    completed: 'success',
    paid: 'success',
    approved: 'success',
    pending: 'warning',
    waiting: 'warning',
    in_progress: 'info',
    processing: 'info',
    open: 'info',
    cancelled: 'secondary',
    inactive: 'secondary',
    rejected: 'danger',
    overdue: 'danger',
    critical: 'danger',
    expired: 'danger',
};
```

#### `AnalyticsCard`

Extended StatCard for dashboard analytics with chart:

```tsx
interface AnalyticsCardProps {
    title: string;
    value: string | number;
    previousValue?: string | number;
    icon?: TablerIcon;
    chart?: {
        type: 'line' | 'bar' | 'area';
        data: number[];
        labels?: string[];
        color?: string;
    };
    period?: string;        // "Today" | "This Week" | "This Month"
    className?: string;
    isLoading?: boolean;
}
```

#### `ExportMenu`

Dropdown for exporting data:

```tsx
interface ExportMenuProps {
    onExport: (format: 'csv' | 'xlsx' | 'pdf') => void;
    formats?: ('csv' | 'xlsx' | 'pdf')[];
    isExporting?: boolean;
    className?: string;
}
```

#### `SearchInput`

Debounced search with clear button:

```tsx
interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    debounceMs?: number;     // Default: 300
    className?: string;
    autoFocus?: boolean;
}
```

#### `VoiceInputButton`

Microphone button for voice-to-text:

```tsx
interface VoiceInputButtonProps {
    onTranscript: (text: string) => void;
    context?: string;        // e.g., 'soap_subjective'
    encounterId?: number;
    className?: string;
    disabled?: boolean;
}
```

### 5.3 Layout Components

#### `DashboardLayout`

```tsx
interface DashboardLayoutProps {
    children: ReactNode;
}

// Internal structure:
// ┌──────────────────────────────────────────────┐
// │ Sidebar (collapsible)  │  Header (top bar)   │
// │ ─ Logo                 │  ─ Breadcrumbs      │
// │ ─ Navigation           │  ─ Search (Ctrl+K)  │
// │ ─ Module links         │  ─ Notifications     │
// │ ─ User menu            │  ─ User avatar       │
// │                        ├─────────────────────│
// │                        │  Main content area  │
// │                        │  (children)         │
// │                        │                     │
// └────────────────────────┴─────────────────────┘
```

**DashboardLayout MUST include:**
- Collapsible sidebar navigation
- Top header with breadcrumbs + global search (Command palette)
- Notification bell with unread count (real-time via Echo)
- User avatar dropdown (profile, settings, logout)
- Flash message handler (auto-displays Inertia `flash.success` / `flash.error`)
- Responsive: sidebar becomes bottom nav or hamburger on mobile
- Facility branding (logo, primary color from facility settings)
- **Theme toggle button** (Sun/Moon icon in header, switches light/dark/system)
- Keyboard shortcut overlay (Ctrl+/)

### 5.4 Theming & Dark Mode

> **Design Decision:** IHMS supports three theme modes — **light**, **dark**, and **system** (respects OS preference).
> Theming is implemented using shadcn/ui's CSS variable convention with Tailwind CSS 4's `@custom-variant` directive
> for class-based dark mode toggling. Theme preference is stored in `localStorage` under the key `ihms-ui-theme`.

#### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        THEMING ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   1. app.blade.php <head>                                               │
│      └─ Inline <script> reads localStorage('ihms-ui-theme')            │
│         and applies .dark class to <html> BEFORE first paint            │
│         → Prevents FOUC (Flash of Unstyled Content)                     │
│                                                                         │
│   2. resources/css/app.css                                              │
│      ├─ @import "tailwindcss";                                          │
│      ├─ @custom-variant dark (&:where(.dark, .dark *));                 │
│      ├─ :root { ... }           ← Light mode CSS variables             │
│      ├─ .dark { ... }           ← Dark mode CSS variable overrides     │
│      └─ @theme inline { ... }   ← Maps CSS vars to Tailwind tokens     │
│                                                                         │
│   3. resources/js/Components/theme-provider.tsx                         │
│      └─ ThemeProvider context (React Context API)                       │
│         ├─ Wraps entire Inertia app in app.tsx                          │
│         ├─ Manages .dark class on <html> element                        │
│         ├─ Listens for OS prefers-color-scheme changes                  │
│         └─ Persists preference to localStorage                          │
│                                                                         │
│   4. resources/js/Components/common/ModeToggle.tsx                      │
│      └─ Sun/Moon dropdown in DashboardLayout header                     │
│         ├─ Light / Dark / System options                                │
│         └─ Uses useTheme() hook from ThemeProvider                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Tailwind CSS 4 Dark Mode Configuration

In Tailwind CSS 4, dark mode is configured using `@custom-variant` instead of the old `tailwind.config.js` `darkMode` option.
This enables class-based toggling where the `.dark` class on `<html>` activates all `dark:*` utilities:

```css
/* resources/css/app.css */

@import "tailwindcss";

/* ─── Dark Mode: class-based toggle via .dark on <html> ─────────── */
@custom-variant dark (&:where(.dark, .dark *));

/* ─── Light Mode (default) ──────────────────────────────────────── */
:root {
    --radius: 0.625rem;
    --background: oklch(1 0 0);
    --foreground: oklch(0.145 0 0);
    --card: oklch(1 0 0);
    --card-foreground: oklch(0.145 0 0);
    --popover: oklch(1 0 0);
    --popover-foreground: oklch(0.145 0 0);
    --primary: oklch(0.205 0 0);
    --primary-foreground: oklch(0.985 0 0);
    --secondary: oklch(0.97 0 0);
    --secondary-foreground: oklch(0.205 0 0);
    --muted: oklch(0.97 0 0);
    --muted-foreground: oklch(0.556 0 0);
    --accent: oklch(0.97 0 0);
    --accent-foreground: oklch(0.205 0 0);
    --destructive: oklch(0.577 0.245 27.325);
    --destructive-foreground: oklch(0.985 0 0);
    --border: oklch(0.922 0 0);
    --input: oklch(0.922 0 0);
    --ring: oklch(0.708 0 0);
    --chart-1: oklch(0.646 0.222 41.116);
    --chart-2: oklch(0.6 0.118 184.704);
    --chart-3: oklch(0.398 0.07 227.392);
    --chart-4: oklch(0.828 0.189 84.429);
    --chart-5: oklch(0.769 0.188 70.08);
    --sidebar: oklch(0.985 0 0);
    --sidebar-foreground: oklch(0.145 0 0);
    --sidebar-primary: oklch(0.205 0 0);
    --sidebar-primary-foreground: oklch(0.985 0 0);
    --sidebar-accent: oklch(0.97 0 0);
    --sidebar-accent-foreground: oklch(0.205 0 0);
    --sidebar-border: oklch(0.922 0 0);
    --sidebar-ring: oklch(0.708 0 0);
}

/* ─── Dark Mode Overrides ───────────────────────────────────────── */
.dark {
    --background: oklch(0.145 0 0);
    --foreground: oklch(0.985 0 0);
    --card: oklch(0.205 0 0);
    --card-foreground: oklch(0.985 0 0);
    --popover: oklch(0.269 0 0);
    --popover-foreground: oklch(0.985 0 0);
    --primary: oklch(0.922 0 0);
    --primary-foreground: oklch(0.205 0 0);
    --secondary: oklch(0.269 0 0);
    --secondary-foreground: oklch(0.985 0 0);
    --muted: oklch(0.269 0 0);
    --muted-foreground: oklch(0.708 0 0);
    --accent: oklch(0.371 0 0);
    --accent-foreground: oklch(0.985 0 0);
    --destructive: oklch(0.704 0.191 22.216);
    --destructive-foreground: oklch(0.985 0 0);
    --border: oklch(1 0 0 / 10%);
    --input: oklch(1 0 0 / 15%);
    --ring: oklch(0.556 0 0);
    --chart-1: oklch(0.488 0.243 264.376);
    --chart-2: oklch(0.696 0.17 162.48);
    --chart-3: oklch(0.769 0.188 70.08);
    --chart-4: oklch(0.627 0.265 303.9);
    --chart-5: oklch(0.645 0.246 16.439);
    --sidebar: oklch(0.205 0 0);
    --sidebar-foreground: oklch(0.985 0 0);
    --sidebar-primary: oklch(0.488 0.243 264.376);
    --sidebar-primary-foreground: oklch(0.985 0 0);
    --sidebar-accent: oklch(0.269 0 0);
    --sidebar-accent-foreground: oklch(0.985 0 0);
    --sidebar-border: oklch(1 0 0 / 10%);
    --sidebar-ring: oklch(0.439 0 0);
}

/* ─── Map CSS variables to Tailwind theme tokens ────────────────── */
@theme inline {
    --color-background: var(--background);
    --color-foreground: var(--foreground);
    --color-card: var(--card);
    --color-card-foreground: var(--card-foreground);
    --color-popover: var(--popover);
    --color-popover-foreground: var(--popover-foreground);
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
    --color-secondary: var(--secondary);
    --color-secondary-foreground: var(--secondary-foreground);
    --color-muted: var(--muted);
    --color-muted-foreground: var(--muted-foreground);
    --color-accent: var(--accent);
    --color-accent-foreground: var(--accent-foreground);
    --color-destructive: var(--destructive);
    --color-destructive-foreground: var(--destructive-foreground);
    --color-border: var(--border);
    --color-input: var(--input);
    --color-ring: var(--ring);
    --color-chart-1: var(--chart-1);
    --color-chart-2: var(--chart-2);
    --color-chart-3: var(--chart-3);
    --color-chart-4: var(--chart-4);
    --color-chart-5: var(--chart-5);
    --color-sidebar: var(--sidebar);
    --color-sidebar-foreground: var(--sidebar-foreground);
    --color-sidebar-primary: var(--sidebar-primary);
    --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
    --color-sidebar-accent: var(--sidebar-accent);
    --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
    --color-sidebar-border: var(--sidebar-border);
    --color-sidebar-ring: var(--sidebar-ring);
    --radius-sm: calc(var(--radius) - 4px);
    --radius-md: calc(var(--radius) - 2px);
    --radius-lg: var(--radius);
    --radius-xl: calc(var(--radius) + 4px);
}
```

> **Key Tailwind 4.1 change:** The `@custom-variant dark` directive replaces the old `darkMode: 'class'` config. Tailwind 4.x uses CSS-based configuration (`app.css` with `@import "tailwindcss"`) instead of `tailwind.config.js`. The `@theme inline` directive maps CSS variables to Tailwind color tokens so utilities like
> `bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground` work automatically and respond to the
> active theme. Tailwind 4.1 also adds support for text shadows (`text-shadow-*`), masks (`mask-*`), and other new utilities.

#### FOUC Prevention (Blade Template)

Add this inline script in the `<head>` of `app.blade.php` **before** any stylesheets to prevent a flash of the wrong theme:

```html
<!-- resources/views/app.blade.php -->
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    {{-- Prevent FOUC: apply dark mode class before first paint --}}
    <script>
        (function() {
            const theme = localStorage.getItem('ihms-ui-theme');
            if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
            }
        })();
    </script>

    <title inertia>{{ config('app.name', 'IHMS') }}</title>
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="font-sans antialiased">
    @inertia
</body>
</html>
```

#### ThemeProvider Context

The `ThemeProvider` manages theme state, syncs with `localStorage`, and toggles the `.dark` class on `<html>`:

```tsx
// resources/js/Components/theme-provider.tsx

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Theme = 'dark' | 'light' | 'system';

interface ThemeProviderProps {
    children: ReactNode;
    defaultTheme?: Theme;
    storageKey?: string;
}

interface ThemeProviderState {
    theme: Theme;
    setTheme: (theme: Theme) => void;
}

const initialState: ThemeProviderState = {
    theme: 'system',
    setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
    children,
    defaultTheme = 'system',
    storageKey = 'ihms-ui-theme',
    ...props
}: ThemeProviderProps) {
    const [theme, setTheme] = useState<Theme>(
        () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
    );

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');

        if (theme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
                .matches
                ? 'dark'
                : 'light';
            root.classList.add(systemTheme);
            return;
        }

        root.classList.add(theme);
    }, [theme]);

    // Listen for OS theme changes when in "system" mode
    useEffect(() => {
        if (theme !== 'system') return;

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = (e: MediaQueryListEvent) => {
            const root = window.document.documentElement;
            root.classList.remove('light', 'dark');
            root.classList.add(e.matches ? 'dark' : 'light');
        };

        mediaQuery.addEventListener('change', handler);
        return () => mediaQuery.removeEventListener('change', handler);
    }, [theme]);

    const value = {
        theme,
        setTheme: (theme: Theme) => {
            localStorage.setItem(storageKey, theme);
            setTheme(theme);
        },
    };

    return (
        <ThemeProviderContext.Provider {...props} value={value}>
            {children}
        </ThemeProviderContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext);

    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }

    return context;
};
```

#### Wrapping the Inertia App

The `ThemeProvider` must wrap the entire Inertia application in `app.tsx`:

```tsx
// resources/js/app.tsx

import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/Components/theme-provider';

createInertiaApp({
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.tsx', { eager: true });
        return pages[`./Pages/${name}.tsx`];
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <ThemeProvider defaultTheme="system" storageKey="ihms-ui-theme">
                <App {...props} />
            </ThemeProvider>
        );
    },
});
```

#### ModeToggle Component

Place this in the `DashboardLayout` header bar, next to the notification bell and user avatar:

```tsx
// resources/js/Components/common/ModeToggle.tsx

import { IconMoon, IconSun } from '@tabler/icons-react';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { useTheme } from '@/Components/theme-provider';

export function ModeToggle() {
    const { setTheme } = useTheme();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Toggle theme">
                    <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme('light')}>
                    Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('dark')}>
                    Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('system')}>
                    System
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
```

#### Color Usage Rules

| Do (Theme-Aware) | Don't (Hard-Coded) | Why |
|-------------------|---------------------|-----|
| `bg-background` | `bg-white` | Adapts to light/dark automatically |
| `text-foreground` | `text-gray-900` | Uses CSS variable, theme-aware |
| `bg-card` | `bg-gray-50` | Card surfaces adapt to theme |
| `text-muted-foreground` | `text-gray-500` | Muted text adjusts per theme |
| `border-border` | `border-gray-200` | Border color adapts |
| `bg-primary text-primary-foreground` | `bg-black text-white` | Primary action colors |
| `bg-destructive text-destructive-foreground` | `bg-red-600 text-white` | Destructive action colors |
| `bg-sidebar` | `bg-slate-100` | Sidebar adapts to theme |

```tsx
// ✅ GOOD — Theme-aware component
export function PatientCard({ patient }: { patient: Patient }) {
    return (
        <div className="rounded-lg border border-border bg-card p-4 text-card-foreground shadow-sm">
            <h3 className="text-foreground font-medium">{patient.name}</h3>
            <p className="text-muted-foreground text-sm">{patient.hospital_number}</p>
        </div>
    );
}

// ❌ BAD — Hard-coded colors break in dark mode
export function PatientCard({ patient }: { patient: Patient }) {
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 text-gray-900 shadow-sm">
            <h3 className="text-black font-medium">{patient.name}</h3>
            <p className="text-gray-500 text-sm">{patient.hospital_number}</p>
        </div>
    );
}
```

#### Adding Custom Theme Colors

When adding new semantic colors (e.g., `warning`, `success`, `info`), define them in both `:root` and `.dark`, then map with `@theme inline`:

```css
/* resources/css/app.css — append to existing variables */

:root {
    --warning: oklch(0.84 0.16 84);
    --warning-foreground: oklch(0.28 0.07 46);
    --success: oklch(0.72 0.19 149);
    --success-foreground: oklch(0.985 0 0);
    --info: oklch(0.68 0.17 237);
    --info-foreground: oklch(0.985 0 0);
}

.dark {
    --warning: oklch(0.41 0.11 46);
    --warning-foreground: oklch(0.99 0.02 95);
    --success: oklch(0.45 0.12 151);
    --success-foreground: oklch(0.985 0 0);
    --info: oklch(0.49 0.24 264);
    --info-foreground: oklch(0.985 0 0);
}

@theme inline {
    --color-warning: var(--warning);
    --color-warning-foreground: var(--warning-foreground);
    --color-success: var(--success);
    --color-success-foreground: var(--success-foreground);
    --color-info: var(--info);
    --color-info-foreground: var(--info-foreground);
}
```

Then use in components: `bg-warning text-warning-foreground`, `bg-success text-success-foreground`, etc.

#### Print Considerations

The `PrintLayout` should always force light mode for readability on paper:

```tsx
// resources/js/Layouts/PrintLayout.tsx

import { useEffect, type ReactNode } from 'react';

interface PrintLayoutProps {
    children: ReactNode;
}

export function PrintLayout({ children }: PrintLayoutProps) {
    // Force light mode for printing
    useEffect(() => {
        const root = document.documentElement;
        const wasDark = root.classList.contains('dark');
        root.classList.remove('dark');

        return () => {
            if (wasDark) root.classList.add('dark');
        };
    }, []);

    return (
        <div className="bg-background text-foreground print:bg-white print:text-black">
            {children}
        </div>
    );
}
```

#### Thermal Printing Standards (80mm)

All invoices and payment receipts MUST be formatted for **80mm thermal printers** (the standard in Nigerian hospitals).

**Rules:**
- Paper width: **80mm** (72mm printable area after 4mm margins each side)
- Font: monospace (`Courier New`) at 10px for thermal readability
- **Invoices**: Single copy, printable by `billing_officer` and above
- **Payment receipts**: ALWAYS print **two identical copies** (Patient Copy + Hospital Copy) in a single print job, separated by a dashed cut line
- Use DomPDF on backend for PDF generation; use `window.print()` for direct browser thermal printing
- Max line width: ~42 characters at 10px monospace

```tsx
// resources/js/Layouts/ThermalPrintLayout.tsx

import { useEffect, type ReactNode } from 'react';

interface ThermalPrintLayoutProps {
    children: ReactNode;
}

/**
 * Layout for 80mm thermal printer output (invoices, receipts).
 * Width constrained to 72mm printable area.
 * Forces light mode for printing.
 */
export function ThermalPrintLayout({ children }: ThermalPrintLayoutProps) {
    useEffect(() => {
        const root = document.documentElement;
        const wasDark = root.classList.contains('dark');
        root.classList.remove('dark');

        // Set thermal print styles
        const style = document.createElement('style');
        style.id = 'thermal-print-styles';
        style.textContent = `
            @media print {
                @page { size: 80mm auto; margin: 4mm; }
                body { width: 72mm; font-family: 'Courier New', monospace; font-size: 10px; }
            }
        `;
        document.head.appendChild(style);

        return () => {
            if (wasDark) root.classList.add('dark');
            document.getElementById('thermal-print-styles')?.remove();
        };
    }, []);

    return (
        <div className="mx-auto bg-white text-black" style={{ width: '72mm', fontFamily: 'Courier New, monospace', fontSize: '10px' }}>
            {children}
        </div>
    );
}
```

#### Receipt Component Pattern (Dual-Copy)

Payment receipt pages MUST render two copies. Use this pattern:

```tsx
// resources/js/Pages/Billing/PrintReceipt.tsx

import { ThermalPrintLayout } from '@/Layouts/ThermalPrintLayout';
import type { Payment, Invoice } from '@/Types/models';

interface PrintReceiptProps {
    payment: Payment;
}

const COPIES = ['PATIENT COPY', 'HOSPITAL COPY'] as const;

export default function PrintReceipt({ payment }: PrintReceiptProps) {
    return (
        <ThermalPrintLayout>
            {COPIES.map((copyLabel, idx) => (
                <div key={copyLabel}>
                    <ReceiptBody payment={payment} copyLabel={copyLabel} />
                    {idx < COPIES.length - 1 && (
                        <div className="text-center text-[8px] border-t-2 border-dashed border-black my-2 pt-1">
                            ✂ - - - CUT HERE - - - ✂
                        </div>
                    )}
                </div>
            ))}
        </ThermalPrintLayout>
    );
}

function ReceiptBody({ payment, copyLabel }: { payment: Payment; copyLabel: string }) {
    return (
        <div className="pb-4">
            {/* Header: Facility name, address, phone */}
            <div className="text-center font-bold text-xs">{payment.invoice?.facility_name}</div>
            <div className="border-t border-dashed border-black my-1" />

            {/* Copy label */}
            <div className="text-center font-bold">** {copyLabel} **</div>
            <div className="text-center">PAYMENT RECEIPT</div>
            <div className="border-t border-dashed border-black my-1" />

            {/* Receipt details, items, totals, footer */}
            {/* ... */}
        </div>
    );
}
```

**Permission Check for Print Buttons:**

```tsx
// In billing pages — only show print buttons to authorized roles
const { hasRole, isAtLeast } = useAuth();

// Invoice print: billing_officer (level 7) and above
{isAtLeast('billing_officer') && (
    <Button onClick={() => window.open(`/invoices/${invoice.uuid}/print`)}>
        Print Invoice
    </Button>
)}

// Receipt print: cashier (level 8) and above
{isAtLeast('cashier') && (
    <Button onClick={() => window.open(`/payments/${payment.uuid}/receipt`)}>
        Print Receipt
    </Button>
)}
```

---

## 6. TypeScript Standards

### 6.1 Model Types

Maintain a single source of truth for all model types:

```tsx
// resources/js/Types/models.ts

// ─── Pagination ────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PageFilters {
    search?: string;
    status?: string;
    department_id?: string;
    date_from?: string;
    date_to?: string;
    [key: string]: string | undefined;
}

// ─── Base Types ────────────────────────────────────────────────────
export interface BaseModel {
    uuid: string;
    created_at: string;
    updated_at: string;
}

export interface SoftDeletableModel extends BaseModel {
    deleted_at: string | null;
}

// ─── Domain Models ─────────────────────────────────────────────────
export interface Facility extends BaseModel {
    name: string;
    subdomain: string;
    facility_type: FacilityType;
    address: string | null;
    city: string | null;
    state: string | null;
    phone: string | null;
    email: string | null;
    logo_url: string | null;
    primary_color: string;
    bed_count: number;
    is_active: boolean;
    subscription_status: SubscriptionStatus;
}

export interface User extends BaseModel {
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    primary_role: string | null;
    roles: string[];
    department?: Pick<Department, 'uuid' | 'name'>;
}

export interface Patient extends SoftDeletableModel {
    hospital_number: string;
    name: string;
    gender: Gender;
    date_of_birth: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    blood_group: string | null;
    genotype: string | null;
    balance: number;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    insurance_partner?: Pick<InsurancePartner, 'uuid' | 'name'>;
    insurance_number: string | null;
    age?: number;
}

export interface Encounter extends SoftDeletableModel {
    encounter_number: string;
    encounter_type: EncounterType;
    chief_complaint: string | null;
    status: EncounterStatus;
    primary_diagnosis_code: string | null;
    primary_diagnosis_name: string | null;
    patient?: Pick<Patient, 'uuid' | 'name' | 'hospital_number'>;
    attending_doctor?: Pick<User, 'uuid' | 'name'>;
    department?: Pick<Department, 'uuid' | 'name'>;
}

export interface Invoice extends SoftDeletableModel {
    invoice_number: string;
    invoice_type: InvoiceType;
    patient_name: string;
    patient_phone: string | null;
    payment_mode: PaymentMode;
    subtotal: number;
    discount_amount: number;
    tax_amount: number;
    total_amount: number;
    amount_paid: number;
    balance: number;
    payment_status: PaymentStatus;
    credit_authorized_by: string | null;   // UUID of authorizer (postpay override)
    credit_reason: string | null;
    items?: InvoiceItem[];
    payments?: Payment[];
    patient?: Pick<Patient, 'uuid' | 'name' | 'hospital_number'>;
    encounter?: Pick<Encounter, 'uuid' | 'encounter_number'>;
    department?: Pick<Department, 'uuid' | 'name'>;
}

export interface InvoiceItem extends BaseModel {
    product_name: string;
    quantity: number;
    unit_price: number;
    discount: number;
    tax: number;
    total: number;
    service_status: ServiceStatus;
    service_department?: Pick<Department, 'uuid' | 'name'>;
    orderable_type: string | null;   // e.g., 'LabOrder', 'RadiologyOrder', 'Prescription'
    orderable_id: string | null;
}

export interface FeeSchedule extends SoftDeletableModel {
    fee_type: FeeType;
    product_name: string;
    amount: number;
    patient_type: PatientType | null;
    is_mandatory: boolean;
    effective_from: string | null;
    effective_to: string | null;
    department?: Pick<Department, 'uuid' | 'name'>;
    insurance_partner?: Pick<InsurancePartner, 'uuid' | 'name'>;
}

export interface BillingSetting extends BaseModel {
    payment_mode: PaymentMode;
    enforce_payment_before_service: boolean;
    allow_credit_override: boolean;
    credit_limit: number;
    require_deposit: boolean;
    deposit_percentage: number | null;
    deposit_amount: number | null;
    grace_period_hours: number | null;
    department?: Pick<Department, 'uuid' | 'name'>;
}

// Add more model types as modules are built...
```

### 6.2 Enum Types

```tsx
// resources/js/Types/enums.ts

export type Gender = 'male' | 'female' | 'other';
export type FacilityType = 'clinic' | 'diagnostic' | 'pharmacy' | 'hospital' | 'specialist' | 'teaching';
export type SubscriptionStatus = 'trial' | 'active' | 'expired' | 'suspended';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'waived' | 'refunded';
export type PaymentMethod = 'cash' | 'pos' | 'transfer' | 'insurance' | 'credit';
export type EncounterType = 'outpatient' | 'inpatient' | 'emergency' | 'day_case';
export type EncounterStatus = 'open' | 'in_progress' | 'completed' | 'discharged' | 'cancelled';
export type QueuePriority = 'normal' | 'urgent' | 'vip' | 'elderly' | 'disabled';
export type QueueStatus = 'waiting' | 'waiting_payment' | 'called' | 'in_service' | 'completed' | 'no_show';
export type LabOrderStatus = 'ordered' | 'sample_collected' | 'processing' | 'completed' | 'cancelled';
export type Priority = 'routine' | 'urgent' | 'stat';

// ─── Billing & Revenue Cycle Enums ─────────────────────────────────
export type InvoiceType = 'registration' | 'consultation' | 'service' | 'general' | 'walk_in';
export type PaymentMode = 'prepay' | 'postpay' | 'insurance';
export type ServiceStatus =
    | 'pending_payment'      // Awaiting payment (prepay mode)
    | 'paid'                 // Payment received, awaiting service
    | 'service_in_progress'
    | 'service_completed'
    | 'waived'               // Fee waived by authorized staff
    | 'cancelled';
export type QueuePaymentStatus = 'not_required' | 'pending' | 'paid' | 'waived' | 'insurance';
export type FeeType = 'registration' | 'consultation' | 'service';
export type PatientType = 'new' | 'returning' | 'insurance' | 'emergency' | 'vip';

// Theme type (used by ThemeProvider)
export type Theme = 'light' | 'dark' | 'system';

// Role type
export type Role =
    | 'super_admin' | 'network_admin' | 'network_analyst'
    | 'facility_admin' | 'medical_director' | 'finance_director' | 'hr_manager'
    | 'department_head' | 'head_nurse' | 'chief_pharmacist' | 'lab_manager' | 'radiology_manager'
    | 'consultant' | 'doctor' | 'resident' | 'nurse' | 'midwife'
    | 'pharmacist' | 'pharmacy_tech' | 'lab_scientist' | 'lab_technician' | 'radiographer'
    | 'cashier' | 'billing_officer' | 'records_officer' | 'receptionist'
    | 'store_keeper' | 'maintenance_officer' | 'security_officer' | 'ambulance_driver';
```

### 6.3 Inertia Page Props

```tsx
// resources/js/Types/index.d.ts

import type { User, Facility } from './models';
import type { Role } from './enums';

declare module '@inertiajs/react' {
    interface PageProps {
        auth: {
            user: User & {
                roles: Role[];
                primary_role: Role | null;
            };
        };
        facility: Facility;
        features: {
            ai_diagnostics: boolean;
            voice_to_text: boolean;
            hospital_federation: boolean;
        };
        flash: {
            success?: string;
            error?: string;
            warning?: string;
            info?: string;
        };
        notifications: {
            unread_count: number;
        };
    }
}
```

---

## 7. API & Data Flow Patterns

### 7.1 Inertia Data Flow

```
[Laravel Controller]                    [React Page Component]
       │                                        │
       │ Inertia::render('Page', [              │
       │   'items' => $paginated,    ──────────►│ function Page({ items, filters })
       │   'filters' => $filters,               │
       │ ])                                     │
       │                                        │
       │◄────────────────────────────────       │ router.visit(url, { data: filters })
       │  router.visit() sends full     │       │ router.post(url, formData)
       │  page revisit with params      │       │
       │                                        │
       │ return redirect()              ────────►│ flash.success displayed via Toast
       │   ->with('success', '...')             │
```

**Rules:**
- Use `router.visit()` for navigation (never `window.location`)
- Use `router.post/put/patch/delete()` for mutations (never raw `axios` for Inertia routes)
- Use `useForm()` hook for all form submissions
- Use `router.reload({ only: ['items'] })` for partial reloads (e.g., after filter change)
- Pass filters back to frontend so UI state persists on browser back

### 7.2 API Data Flow (for AJAX / Mobile)

For non-Inertia endpoints (search autocomplete, voice transcription, AI diagnostics):

```tsx
// Use axios for API-only endpoints
import axios from 'axios';

const { data } = await axios.get('/api/v1/icd11/search', {
    params: { q: 'malaria', limit: 10 },
});

// Standard API response shape:
interface ApiResponse<T> {
    status: 'success' | 'error';
    data: T;
    message?: string;
    errors?: Record<string, string[]>;
}
```

### 7.3 Real-Time Updates (Laravel Echo)

```tsx
// resources/js/Hooks/useChannel.ts

import { useEffect } from 'react';
import Echo from 'laravel-echo';

export function useChannel(
    channel: string,
    event: string,
    callback: (data: any) => void,
) {
    useEffect(() => {
        const listener = window.Echo
            .private(channel)
            .listen(event, callback);

        return () => {
            listener.stopListening(event);
        };
    }, [channel, event]);
}

// Usage in a component:
useChannel(
    `facility.${facility.uuid}`,
    'QueueUpdated',
    (data) => setQueueEntries(prev => [...prev, data.entry]),
);
```

### 7.4 Nigerian Revenue Cycle Data Flow

This section documents the end-to-end billing data flow that every module developer must follow. The flow varies
by payment mode (prepay vs postpay vs insurance), configured per-facility and optionally per-department.

#### Patient Journey — Data Flow Diagram

```
NEW PATIENT                              RETURNING PATIENT
    │                                          │
    ▼                                          ▼
┌──────────────┐                       ┌──────────────┐
│ Registration │                       │   Check-In   │
│  (records)   │                       │  (records)   │
└──────┬───────┘                       └──────┬───────┘
       │                                      │
       ▼                                      │
  [AUTO-INVOICE]                              │
  type: registration                          │
  💰 Folder Fee                               │
       │                                      │
       ▼                                      ▼
  [AUTO-INVOICE]◄─────────────────────[AUTO-INVOICE]
  type: consultation                   type: consultation
  💰 Consultation Fee                  💰 Consultation Fee
       │                                      │
       ├──────────────────────────────────────┘
       ▼
┌──────────────┐
│   Doctor     │ Orders lab/radiology/prescription
│   (consult)  │──────────────────────────────┐
└──────────────┘                              │
                                              ▼
                                        [AUTO-INVOICE]
                                        type: service
                                              │
                              ┌───────────────┴───────────────┐
                              │                               │
                         PREPAY MODE                     POSTPAY MODE
                              │                               │
                    ┌─────────▼──────────┐         ┌──────────▼─────────┐
                    │ items.service_status│         │ items.service_status│
                    │ = pending_payment   │         │ = service_in_progress
                    │                    │         │                    │
                    │ queue.status       │         │ queue.status       │
                    │ = waiting_payment   │         │ = waiting          │
                    └─────────┬──────────┘         └──────────┬─────────┘
                              │                               │
                       💰 Pay first                    Service proceeds
                              │                               │
                    ┌─────────▼──────────┐                    │
                    │ items.service_status│                    │
                    │ = paid             │                    │
                    │                    │                    │
                    │ queue.status       │                    │
                    │ = waiting          │                    │
                    └─────────┬──────────┘                    │
                              │                               │
                              ├───────────────────────────────┘
                              ▼
                     Service department
                     accepts & performs
                              │
                              ▼
                    items.service_status
                    = service_completed
```

#### Frontend Integration: Payment Gate UI Pattern

Service department pages (Lab, Radiology, Pharmacy) MUST render work orders differently based on payment status:

```tsx
// resources/js/Pages/Laboratory/WorkOrders.tsx

import type { InvoiceItem, QueuePaymentStatus } from '@/Types';

interface WorkOrderRowProps {
    item: InvoiceItem;
    queuePaymentStatus: QueuePaymentStatus;
}

function WorkOrderRow({ item, queuePaymentStatus }: WorkOrderRowProps) {
    const isPending = item.service_status === 'pending_payment';
    const canAccept = ['paid', 'service_in_progress', 'waived'].includes(item.service_status);

    return (
        <tr className={cn(isPending && 'opacity-60 bg-amber-50')}>
            <td>{item.product_name}</td>
            <td>
                <ServiceStatusBadge status={item.service_status} />
            </td>
            <td>
                {isPending && (
                    <Badge variant="warning">Awaiting Payment</Badge>
                )}
                {canAccept && (
                    <Button onClick={() => acceptWorkOrder(item)}>
                        Accept & Start
                    </Button>
                )}
            </td>
        </tr>
    );
}
```

#### Backend: Inertia Data Passed to Service Department Pages

```php
// app/Modules/Laboratory/Controllers/WorkOrderController.php

public function index(Request $request): Response
{
    $workOrders = InvoiceItem::query()
        ->where('service_department_id', auth()->user()->department_id)
        ->whereIn('orderable_type', [LabOrder::class])
        ->with([
            'invoice:id,uuid,invoice_number,payment_mode,patient_id',
            'invoice.patient:id,uuid,name,hospital_number',
            'orderable:id,uuid,test_name,priority',
        ])
        ->orderByRaw("FIELD(service_status, 'paid', 'service_in_progress', 'pending_payment', 'service_completed')")
        ->paginate(30);

    return Inertia::render('Laboratory/WorkOrders', [
        'workOrders' => $workOrders,
    ]);
}
```

#### Real-Time: Payment Confirmation Event

When billing confirms payment on a prepay invoice, broadcast an event so service departments see the update:

```php
// app/Modules/Billing/Events/InvoicePaymentConfirmed.php

class InvoicePaymentConfirmed implements ShouldBroadcast
{
    public function __construct(
        public readonly Invoice $invoice,
        public readonly array $paidItemIds,  // List of invoice_item IDs now cleared
    ) {}

    public function broadcastOn(): array
    {
        // Broadcast to all affected service departments
        return collect($this->invoice->items)
            ->whereIn('id', $this->paidItemIds)
            ->pluck('service_department_id')
            ->unique()
            ->map(fn ($deptId) => new PrivateChannel("department.{$deptId}.work-orders"))
            ->all();
    }
}
```

```tsx
// Frontend: Listen for payment confirmations in service department pages
useChannel(
    `department.${departmentUuid}.work-orders`,
    'InvoicePaymentConfirmed',
    (data) => {
        // Update service_status of affected items from 'pending_payment' to 'paid'
        router.reload({ only: ['workOrders'] });
    },
);
```

---

## 7.5 WAN Dependency & Graceful Degradation

> **Critical:** IHMS is deployed on-premise (LAN-first) in Nigerian hospitals where internet
> can be unreliable. All AI (OpenAI GPT-4o) and high-accuracy voice transcription (OpenAI Whisper API)
> require internet. The system MUST degrade gracefully when WAN is unavailable.

### Rules

1. **Core EMR is 100% offline** — Patient registration, billing, encounters, prescriptions, lab orders, inventory, queue management, and all CRUD operations work without internet.
2. **AI diagnostics require internet** — The "Run AI Diagnosis" button is disabled when offline. Never queue AI requests — doctors need real-time responses during consultations.
3. **Voice dictation has automatic fallback** — Use OpenAI Whisper API when online (high accuracy). Fall back to browser `webkitSpeechRecognition` when offline (basic accuracy, still usable).
4. **ICD-11 coding is fully offline** — The WHO ICD-API Docker container runs on-premise. The local Meilisearch cache provides fast search without any internet dependency.
5. **SMS, email, and offsite backup are queued** — These jobs use Laravel's queue system with automatic retry. They execute when WAN returns. Local backup runs independently.
6. **WAN status is detected automatically** — Use the `useWanStatus()` React hook to show/hide WAN-dependent features. The backend `/api/v1/health/wan` endpoint pings OpenAI and caches the result for 30 seconds.
7. **Never block the UI for WAN** — If a WAN-dependent request fails, show a clear toast message (via Sonner) explaining the feature requires internet. Never show a generic error.
8. **Use the `RequiresWan` middleware** — Apply to all AI and Voice API routes. Returns 503 with a clear JSON error when WAN is unavailable.

### Frontend Pattern

```tsx
// Always check WAN before showing AI/voice features:
import { useWanStatus } from '@/Hooks/useWanStatus';

function MyClinicalComponent() {
    const { isOnline } = useWanStatus();

    return (
        <>
            {/* Core EMR — always available */}
            <SOAPNoteEditor encounterId={id} />

            {/* AI — only when online */}
            <AIDiagnosticPanel encounterId={id} />
            {/* Panel internally checks isOnline and disables button */}

            {/* Voice — auto-fallback */}
            <VoiceInput
                value={text}
                onChange={setText}
                useWhisper={true}  // Will auto-fallback to Web Speech API when offline
            />
        </>
    );
}
```

### Backend Pattern

```php
// In route definitions — protect WAN-dependent routes:
Route::middleware(['auth:sanctum', 'requires-wan'])->prefix('api/v1/ai')->group(function () {
    Route::post('/diagnose/{encounter}', [DiagnosticController::class, 'diagnose']);
    Route::patch('/diagnostic-logs/{log}/decision', [DiagnosticController::class, 'recordDecision']);
});

Route::middleware(['auth:sanctum', 'requires-wan'])->prefix('api/v1/voice')->group(function () {
    Route::post('/transcribe', [TranscriptionController::class, 'transcribe']);
});

// For queued jobs (SMS, email, backup) — use standard retry:
// These automatically retry via Horizon when WAN returns.
```

### WAN Status Indicator (Global)

```tsx
// Add to DashboardLayout.tsx — show persistent indicator when offline:
const { isOnline } = useWanStatus();

{!isOnline && (
    <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-1.5 text-center text-xs text-yellow-700 dark:text-yellow-400">
        <span className="mr-1">⚠️</span>
        No internet connection — AI diagnostics and Whisper voice are unavailable.
        Core EMR functions normally.
    </div>
)}
```

---

## 8. Security Standards

### 8.1 Backend Security

| Concern | Implementation |
|---------|----------------|
| **Authentication** | Laravel Fortify (session), Sanctum (API tokens) |
| **Authorization** | Laravel Policies on every controller action |
| **CSRF** | Automatic via Inertia (no extra work) |
| **XSS** | React escapes by default; never use `dangerouslySetInnerHTML` |
| **SQL Injection** | Always use Eloquent/Query Builder; never raw user input in queries |
| **Mass Assignment** | Explicit `$fillable` on every model |
| **Rate Limiting** | 60/min for API, 10/min for sensitive actions (payments, prescriptions) |
| **Tenant Isolation** | `FacilityScope` global scope on every tenant model |
| **Password Storage** | Bcrypt (Laravel default) |
| **2FA** | TOTP via Fortify on admin/clinical accounts |
| **Session Fixation** | Laravel regenerates session ID on login |
| **File Uploads** | Validate MIME type + extension; store outside public directory |
| **Encryption** | `encrypt()`/`decrypt()` for sensitive stored data (bank accounts, license numbers) |
| **Sensitive Logs** | Never log passwords, tokens, or full patient data |

### 8.2 Frontend Security

| Concern | Implementation |
|---------|----------------|
| **Never store tokens in localStorage** | Session cookies only (httpOnly, secure, SameSite) |
| **Sanitize voice-to-text output** | Strip script tags before rendering |
| **Role-based UI** | Hide elements the user cannot access (but ALWAYS enforce on backend) |
| **No client-side auth logic** | All permission checks happen server-side; UI just reflects them |
| **CSP headers** | Set Content-Security-Policy to prevent XSS |
| **Sensitive data display** | Mask bank account numbers, insurance numbers in UI |

### 8.3 Permission Checking in React

```tsx
// resources/js/Utils/permissions.ts

import { usePage } from '@inertiajs/react';
import type { Role } from '@/Types/enums';

export function useAuth() {
    const { auth } = usePage().props;

    return {
        user: auth.user,
        hasRole: (role: Role) => auth.user.roles.includes(role),
        hasAnyRole: (roles: Role[]) => roles.some(r => auth.user.roles.includes(r)),
        isClinical: () => ['medical_director', 'consultant', 'doctor', 'resident', 'nurse', 'midwife']
            .some(r => auth.user.roles.includes(r as Role)),
        isAdmin: () => ['super_admin', 'facility_admin', 'medical_director']
            .some(r => auth.user.roles.includes(r as Role)),
    };
}

// Usage:
const { hasRole, isClinical } = useAuth();

{hasRole('doctor') && <PrescriptionPanel />}
{isClinical() && <ClinicalNotesTab />}
```

**WARNING:** Frontend permission checks are for UX only. Backend MUST always re-validate.

---

## 9. Performance Standards

### 9.1 Backend Performance Targets

| Metric | Target |
|--------|--------|
| Page load (Inertia) | < 200ms |
| API response | < 100ms |
| Search response | < 50ms (Meilisearch) |
| Database query count per request | < 10 (eager load!) |
| Queue job processing | < 5s per job |
| Report generation | < 3s (use read replica) |

### 9.2 Backend Performance Rules

```php
// ✅ Always eager load relationships
Patient::with(['insurancePartner:id,uuid,name'])->paginate(20);

// ✅ Select only needed columns
User::select('id', 'uuid', 'name', 'email')->get();

// ✅ Use database-level pagination
->paginate(20); // NEVER ->get() on unbounded queries

// ✅ Use chunking for batch operations
Patient::chunk(500, fn ($batch) => /* process */);

// ✅ Use jobs for expensive operations
dispatch(new GenerateMonthlyReport($facilityId, $month));

// ✅ Cache expensive computations
Cache::remember("facility:{$id}:stats", 300, fn () => /* compute */);

// ✅ Use read replica for reporting
DB::connection('mysql::read')->table('invoices')->...

// ❌ NEVER do these:
Patient::all();                    // Unbounded query
$patient->encounters;             // Lazy load in loop = N+1
DB::select("SELECT * FROM patients WHERE name LIKE '%$search%'");  // SQL injection + no index
```

### 9.3 Frontend Performance Rules

```tsx
// ✅ Lazy load heavy components
const Chart = lazy(() => import('@/Components/common/Chart'));
const DiagnosticPanel = lazy(() => import('@/Components/domain/DiagnosticPanel'));

// ✅ Debounce search inputs
const debouncedSearch = useDebounce(searchValue, 300);

// ✅ Memoize expensive computations
const sortedData = useMemo(() =>
    data.sort((a, b) => a.name.localeCompare(b.name)),
    [data]
);

// ✅ Virtualize long lists
import { useVirtualizer } from '@tanstack/react-virtual';

// ✅ Optimize images
<img loading="lazy" src={logoUrl} alt="Facility logo" />

// ❌ NEVER do these:
useEffect(() => { /* fetch on every render */ });  // Missing dependency
{items.map(item => <HeavyComponent key={Math.random()} />)}  // Random keys
```

### 9.4 Bundle Size Rules

- Maximum initial JS bundle: **250KB** gzipped
- Use dynamic imports for module-specific heavy components
- Never import an entire library — use tree-shaking: `import { Button } from '...'`
- Chart libraries are lazy-loaded (only loaded when dashboard/analytics pages are visited)
- The ICD-11 ECT widget is lazy-loaded (only loaded on clinical encounter pages)

---

## 10. Testing Standards

### 10.1 Backend Testing (Pest)

```php
// tests/Feature/Patient/PatientEndpointTest.php

use App\Modules\Patient\Models\Patient;
use App\Modules\Auth\Models\User;
use App\Modules\Facility\Models\Facility;

beforeEach(function () {
    $this->facility = Facility::factory()->create();
    $this->user = User::factory()->for($this->facility)->create();
    $this->user->assignRole('receptionist', $this->facility->id);

    $this->actingAs($this->user);
    app('tenant')->set($this->facility->id);
});

test('can list patients for current facility', function () {
    Patient::factory()->count(5)->for($this->facility)->create();
    // Create patients in another facility (should NOT appear)
    Patient::factory()->count(3)->create();

    $response = $this->get(route('patients.index', ['facility' => $this->facility->id]));

    $response->assertOk();
    $response->assertInertia(fn ($page) =>
        $page->component('Patient/Index')
            ->has('patients.data', 5) // Only 5, not 8
    );
});

test('cannot access patients from another facility', function () {
    $otherFacility = Facility::factory()->create();
    $patient = Patient::factory()->for($otherFacility)->create();

    $response = $this->get(route('patients.show', [
        'facility' => $otherFacility->id,
        'patient' => $patient,
    ]));

    $response->assertForbidden();
});

test('patient creation requires name and gender', function () {
    $response = $this->post(route('patients.store', ['facility' => $this->facility->id]), []);

    $response->assertSessionHasErrors(['name', 'gender']);
});
```

### 10.2 Architecture Tests (Critical)

```php
// tests/Arch/TenantIsolationTest.php

test('all models with facility_id use BelongsToFacility trait')
    ->expect('App\Modules')
    ->classes()
    ->toUseTraitWhenHasColumn('facility_id', 'App\Shared\Traits\BelongsToFacility');

test('no controller directly queries DB without tenant context')
    ->expect('App\Modules\*\Controllers')
    ->not->toUse(['DB::table', 'DB::select'])
    ->unless(/* reporting controllers allowed */);

test('all routes are protected by auth middleware')
    ->expect('app/Modules/*/routes.php')
    ->toHaveMiddleware('auth');
```

### 10.3 Frontend Testing (Vitest)

```tsx
// resources/js/Components/common/__tests__/StatCard.test.tsx

import { render, screen } from '@testing-library/react';
import { StatCard } from '../StatCard';

describe('StatCard', () => {
    it('renders title and value', () => {
        render(<StatCard title="Total Patients" value={1234} />);
        expect(screen.getByText('Total Patients')).toBeInTheDocument();
        expect(screen.getByText('1234')).toBeInTheDocument();
    });

    it('shows loading skeleton when isLoading', () => {
        render(<StatCard title="Revenue" value={0} isLoading />);
        expect(screen.queryByText('0')).not.toBeInTheDocument();
        expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
    });

    it('displays trend indicator', () => {
        render(
            <StatCard
                title="Revenue"
                value="₦1.2M"
                trend={{ value: 12, direction: 'up' }}
            />
        );
        expect(screen.getByText(/12%/)).toBeInTheDocument();
    });
});
```

### 10.4 Test Coverage Requirements

| Area | Minimum Coverage |
|------|-----------------|
| Models (traits, scopes, relationships) | 90% |
| Actions/Services (business logic) | 95% |
| Controllers (endpoints) | 80% |
| Policies (authorization) | 100% |
| Middleware (tenant isolation) | 100% |
| Frontend components (common library) | 80% |
| Frontend pages | 60% |

---

## 11. Git Workflow & Code Review

### 11.1 Branch Strategy

```
main                    ← Production-ready (protected, requires 1 approval)
├── develop             ← Integration branch (feature PRs merge here)
│   ├── feature/ph1-auth-system          ← Phase 1 feature branches
│   ├── feature/ph1-facility-management
│   ├── feature/ph2-patient-crud
│   ├── feature/ph2-billing-invoices
│   ├── feature/ph3-clinical-encounters
│   ├── feature/ui-component-library     ← Component library (Frontend Dev A)
│   ├── fix/patient-search-n+1
│   └── refactor/invoice-action-class
└── release/v1.0        ← Release candidates
```

### 11.2 Branch Naming

```
feature/{phase}-{module}-{description}    → feature/ph2-patient-registration
fix/{module}-{description}                → fix/billing-decimal-rounding
refactor/{module}-{description}           → refactor/inventory-stock-movement
```

### 11.3 Commit Messages

Follow Conventional Commits:

```
feat(patient): add patient registration form
fix(billing): correct decimal rounding on invoice totals
refactor(inventory): extract stock movement to action class
test(clinical): add encounter tenant isolation tests
docs(api): document v1 patient endpoints
chore(deps): upgrade shadcn/ui to 2.1
```

### 11.4 PR Requirements

Every Pull Request MUST:

- [ ] Pass all existing tests
- [ ] Include tests for new functionality
- [ ] Have no TypeScript errors (`npx tsc --noEmit`)
- [ ] Have no ESLint errors
- [ ] Have no PHPStan errors (level 6+)
- [ ] Follow naming conventions in this document
- [ ] Include screenshots for UI changes
- [ ] List affected modules and breaking changes
- [ ] Reference the PRD section it implements
- [ ] Be reviewed by at least 1 person

---

## 12. Naming Conventions

### 12.1 Backend (PHP/Laravel)

| Entity | Convention | Example |
|--------|------------|---------|
| **Model** | PascalCase, singular | `Patient`, `LabOrder`, `InsurancePartner` |
| **Controller** | PascalCase, singular + Controller | `PatientController`, `InvoiceController` |
| **Action** | PascalCase, verb + noun | `GenerateHospitalNumber`, `ProcessPayment` |
| **Service** | PascalCase, noun + Service | `AuditService`, `ICD11Service` |
| **FormRequest** | Store/Update + Model + Request | `StorePatientRequest`, `UpdateInvoiceRequest` |
| **Policy** | Model + Policy | `PatientPolicy`, `EncounterPolicy` |
| **Event** | Past tense, descriptive | `LabResultCompleted`, `PatientRegistered` |
| **Notification** | Descriptive, noun | `LabResultReady`, `LowStockAlert` |
| **Enum** | PascalCase, singular | `Gender`, `PaymentStatus`, `Role` |
| **Trait** | PascalCase, descriptive | `BelongsToFacility`, `HasUuid`, `Auditable` |
| **Migration** | snake_case, descriptive | `create_patients_table`, `add_uuid_to_facilities` |
| **Table** | snake_case, plural | `patients`, `lab_orders`, `insurance_partners` |
| **Column** | snake_case | `hospital_number`, `created_by`, `is_active` |
| **FK column** | singular_table + _id | `patient_id`, `facility_id`, `department_id` |
| **Route name** | dot-separated, plural | `patients.index`, `invoices.store` |
| **Config key** | snake_case, dot-separated | `ihms.ai.provider`, `ihms.icd11.api_url` |

### 12.2 Frontend (TypeScript/React)

| Entity | Convention | Example |
|--------|------------|---------|
| **Component** | PascalCase | `DataTable`, `StatCard`, `PatientForm` |
| **Page** | PascalCase, matches route | `Index`, `Create`, `Show`, `Edit` |
| **Hook** | camelCase, use- prefix | `useDebounce`, `useFilters`, `useAuth` |
| **Utility** | camelCase | `formatNaira`, `formatDate`, `cn` |
| **Type/Interface** | PascalCase | `Patient`, `PaginatedResponse`, `StatCardProps` |
| **Enum type** | PascalCase | `Gender`, `PaymentStatus` |
| **Constant** | UPPER_SNAKE_CASE | `GENDER_OPTIONS`, `BLOOD_GROUP_OPTIONS` |
| **CSS class** | Tailwind utility classes | `className="flex items-center gap-2"` |
| **File name (component)** | PascalCase.tsx | `DataTable.tsx`, `StatCard.tsx` |
| **File name (hook)** | camelCase.ts | `useDebounce.ts`, `useFilters.ts` |
| **File name (utility)** | camelCase.ts | `formatters.ts`, `validators.ts` |
| **File name (type)** | camelCase.ts | `models.ts`, `enums.ts` |

---

## 13. Error Handling

### 13.1 Backend Error Handling

```php
// Custom exception with HTTP status
class InsufficientStockException extends \RuntimeException
{
    public function __construct(
        public readonly string $productName,
        public readonly int $requested,
        public readonly int $available,
    ) {
        parent::__construct("Insufficient stock for {$productName}: requested {$requested}, available {$available}");
    }

    public function render(): \Illuminate\Http\JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => $this->getMessage(),
            'code' => 'INSUFFICIENT_STOCK',
        ], 422);
    }
}

// In Action:
if ($inventory->quantity < $requestedQty) {
    throw new InsufficientStockException($product->name, $requestedQty, $inventory->quantity);
}
```

### 13.2 Frontend Error Handling

```tsx
// Global flash message handler in DashboardLayout
import { usePage } from '@inertiajs/react';
import { toast } from 'sonner';
import { useEffect } from 'react';

export function FlashMessages() {
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);
        if (flash.warning) toast.warning(flash.warning);
        if (flash.info) toast.info(flash.info);
    }, [flash]);

    return null;
}

// Form error display — use FormInput wrapper
// Errors from Inertia are automatically mapped to field names
```

---

## 14. Accessibility (a11y)

### Required Standards

| Rule | Implementation |
|------|----------------|
| Keyboard navigation | All interactive elements reachable via Tab |
| Focus management | Trap focus in modals/dialogs; return focus on close |
| ARIA labels | All icon-only buttons have `aria-label` |
| Color contrast | 4.5:1 minimum contrast ratio (WCAG AA) |
| Screen reader | Semantic HTML; `role` attributes where needed |
| Skip links | "Skip to main content" link at top of page |
| Form labels | Every input has a visible `<label>` or `aria-label` |
| Error announcements | Form errors announced via `aria-live="polite"` |
| Loading states | `aria-busy="true"` on loading containers |
| Reduced motion | Respect `prefers-reduced-motion` media query |

### Implementation Example

```tsx
<Button
    variant="ghost"
    size="icon"
    aria-label="Delete patient record"
    onClick={handleDelete}
>
    <Trash2 className="h-4 w-4" />
</Button>

<div role="status" aria-live="polite">
    {isLoading && <span className="sr-only">Loading patients...</span>}
</div>
```

---

## 15. Documentation Standards

### 15.1 Code Comments

```php
// PHP: Document WHY, not WHAT
// ✅ GOOD
// Lock row to prevent duplicate hospital numbers under concurrent registration
$last = DB::table('patients')->lockForUpdate()->max('hospital_number');

// ❌ BAD
// Get the last hospital number
$last = DB::table('patients')->max('hospital_number');
```

```tsx
// TypeScript: JSDoc on all exported interfaces and complex functions
/**
 * Format a number as Nigerian Naira currency.
 * @param amount - Amount in Naira (e.g., 15000.50)
 * @param showKobo - Whether to show kobo (decimal) values. Default: true
 * @returns Formatted string (e.g., "₦15,000.50")
 */
export function formatNaira(amount: number, showKobo = true): string {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: showKobo ? 2 : 0,
    }).format(amount);
}
```

### 15.2 API Documentation

Every API endpoint MUST be documented in its module's routes file:

```php
/**
 * GET /api/v1/facilities/{facility}/patients
 *
 * List patients with search and pagination.
 *
 * Query Params:
 *   - search (string): Fuzzy search by name, phone, or hospital number
 *   - per_page (int): Items per page (default: 20, max: 100)
 *   - page (int): Page number
 *
 * Response: PaginatedResponse<Patient>
 *
 * Authorization: Any authenticated staff at this facility
 */
Route::get('/patients', [PatientController::class, 'index']);
```

### 15.3 Utilities Reference

```tsx
// resources/js/Utils/formatters.ts

/** Format as Nigerian Naira */
export function formatNaira(amount: number, showKobo = true): string { ... }

/** Format ISO date string to human-readable */
export function formatDate(date: string, format: 'short' | 'long' | 'relative' | 'age' = 'short'): string { ... }

/** Format phone number for display */
export function formatPhone(phone: string): string { ... }

/** Truncate text with ellipsis */
export function truncate(text: string, maxLength: number): string { ... }

/** Generate initials from a name */
export function initials(name: string): string { ... }

/** Format file size in bytes to human-readable */
export function formatFileSize(bytes: number): string { ... }

/** Calculate age from date of birth */
export function calculateAge(dob: string): number { ... }
```

---

## 16. Technology Version Matrix

> **Always use the latest stable version of each technology. This matrix defines current targets.**

### Core Stack Versions

| Technology | Minimum Version | Notes |
|-----------|----------------|-------|
| **PHP** | 8.4+ | Use property hooks, asymmetric visibility, `#[\Override]` attribute |
| **Laravel** | 12.x | UUIDv7 default, Carbon 3, Fortify auth (Breeze/Jetstream deprecated) |
| **React** | 19.2+ | React Compiler v1.0 compatible, `useEffectEvent`, `<Activity>` |
| **Inertia.js** | 2.x | Prefetching, deferred props, infinite scrolling, polling |
| **Tailwind CSS** | 4.1+ | CSS-based config, `@custom-variant`, text shadows, masks |
| **Vite** | 7.x | Fast HMR, ESM-first bundling |
| **Meilisearch** | 1.35+ | On-premise full-text search |
| **MariaDB** | 10.4+ | JSON support, reliability |
| **Redis** | 7+ | Cache, sessions, queues |
| **Node.js** | 20 LTS+ | Frontend build toolchain |

### Composer Package Versions

| Package | Minimum Version | Purpose |
|---------|----------------|---------|
| `laravel/octane` | 2.x | FrankenPHP application server |
| `laravel/pulse` | 1.5+ | Application performance monitoring |
| `laravel/scout` | 10.x | Full-text search abstraction |
| `meilisearch/meilisearch-php` | 1.16+ | Meilisearch PHP SDK |
| `sentry/sentry-laravel` | 4.x | Error tracking and monitoring |
| `spatie/laravel-backup` | 9.x | Automated backups |
| `laravel/pennant` | 1.x | Feature flags |
| `laravel/sanctum` | 4.x | SPA & API authentication |
| `laravel/horizon` | 5.x | Redis queue monitoring |
| `laravel/reverb` | 1.x | WebSocket server |
| `laravel/fortify` | 1.x | Authentication backend |
| `picqer/php-barcode-generator` | 3.x | Barcode generation |
| `openai-php/laravel` | 0.18+ | OpenAI SDK for PHP |
| `barryvdh/laravel-dompdf` | 3.x | PDF generation |
| `unicodeveloper/laravel-paystack` | 1.x | Paystack payment integration |
| `larastan/larastan` | 3.x | Static analysis (dev) |
| `laravel/pint` | 1.x | Code formatting (dev) |
| `laravel/boost` | 2.x | AI-assisted development (dev) |

### NPM Package Versions

| Package | Minimum Version | Purpose |
|---------|----------------|---------|
| `@inertiajs/react` | 2.x | Inertia.js React adapter |
| `chart.js` | 4.x | Chart rendering |
| `react-chartjs-2` | 5.x | React Chart.js wrapper |
| `@tabler/icons-react` | latest | Icon library (Tabler Icons for React) |
| `sonner` | 2.x | Toast notifications |
| `@tanstack/react-table` | 8.x | Headless table logic — powers the `DataTable` component |
| `@tanstack/react-virtual` | 3.x | Virtualized lists for large datasets |
| `@whoicd/icd11ect` | latest | WHO ICD-11 Embedded Coding Tool |
| `@playwright/test` | 1.x | E2E testing (dev) |

### React 19.2 Best Practices

- **React Compiler compatibility**: Write components that are compatible with React Compiler v1.0 — avoid mutating props, avoid stale closures, use stable references
- **`useEffectEvent`**: Use for event callbacks inside Effects to avoid stale closure bugs — replaces manual `useRef` workarounds
- **`<Activity>`**: Use for hiding/showing UI subtrees without unmounting — ideal for tab panels, cached views
- **Avoid `useMemo`/`useCallback` overuse**: React Compiler auto-memoizes; manual memos add noise and may conflict
- **Server Components**: Not applicable (Inertia SPA model) — do not use `'use server'` directives

### Inertia 2.x Features to Leverage

- **Prefetching**: Use `<Link prefetch>` for critical navigation links (patient list → patient detail)
- **Deferred Props**: Use `Inertia::defer()` for heavy data (charts, audit logs) — loads after initial page render
- **Infinite Scrolling**: Use `Inertia::merge()` for paginated lists (patient search results, invoice history)
- **Polling**: Use `useForm().poll()` or Inertia polling for real-time queue status updates
- **History encryption**: Sensitive clinical data pages should use `Inertia::encryptHistory()` to prevent back-button data leaks

---

## Quick Reference Card

### For AI Agents

When generating code for IHMS, always:

1. **Check which module** the code belongs to → place files in `app/Modules/{Module}/`
2. **Check if model has `facility_id`** → add `BelongsToFacility` trait
3. **Check if model is URL-exposed** → add `HasUuid` trait
4. **Check if clinical/financial data** → add `Auditable` trait
5. **Check if writing 2+ tables** → wrap in `DB::transaction()`
6. **Check if exposing data in API** → hide `id` and `facility_id`, use `uuid`
7. **Check if searching** → use Laravel Scout, never `LIKE`
8. **Check if feature-gated** → use Laravel Pennant, never boolean config
9. **Check if frontend component** → TypeScript only, accept `className`, include loading state
10. **Check if form** → use `useForm()` hook, `FormRequest` validation, `FormInput` wrappers

### File Lookup

| Need to create... | Put it in... |
|-------------------|-------------|
| New model | `app/Modules/{Module}/Models/{Model}.php` |
| New controller | `app/Modules/{Module}/Controllers/{Model}Controller.php` |
| New API controller | `app/Modules/{Module}/Controllers/Api/V1/{Model}Controller.php` |
| New action | `app/Modules/{Module}/Actions/{VerbNoun}.php` |
| New form request | `app/Modules/{Module}/Requests/{Store\|Update}{Model}Request.php` |
| New policy | `app/Modules/{Module}/Policies/{Model}Policy.php` |
| New enum | `app/Shared/Enums/{Name}.php` |
| New trait | `app/Shared/Traits/{Name}.php` |
| New page component | `resources/js/Pages/{Module}/{Action}.tsx` |
| New reusable component | `resources/js/Components/common/{Name}.tsx` |
| New domain component | `resources/js/Components/domain/{Name}.tsx` |
| New hook | `resources/js/Hooks/use{Name}.ts` |
| New type | `resources/js/Types/models.ts` (add to existing file) |
| New utility | `resources/js/Utils/{name}.ts` (add to existing file) |
| New migration | `database/migrations/{timestamp}_create_{table}_table.php` |
| New test | `tests/Feature/{Module}/{Test}Test.php` |

---

*This document is the single source of truth for all IHMS development standards. Every AI agent and developer MUST follow these guidelines. When in doubt, prefer simplicity, security, and consistency over cleverness.*

*Last updated: February 15, 2026 — v1.1 (Updated for React 19.2, Tailwind 4.1, Vite 7.x, Meilisearch 1.35+, PHP 8.4+)*
