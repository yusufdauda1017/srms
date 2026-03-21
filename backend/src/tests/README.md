# Sprint 3 Testing Guide

This directory contains comprehensive test suites for Sprint 3: Connection Pooling & Security.

## Test Suites

### 1. Integration Tests (`integration.test.ts`)
**Purpose**: Verify core functionality across the multi-tenant system

**Coverage**:
- Tenant detection from subdomain
- Tenant detection from custom domains
- Caching mechanism (Redis + In-Memory)
- Authentication flows
- Institution isolation

**Run Integration Tests**:
```bash
npm test -- integration.test.ts
```

### 2. Security Tests (`security.test.ts`)
**Purpose**: Verify cross-tenant isolation and access control

**Coverage**:
- Tenant context enforcement
- Cross-tenant access prevention
- Audit logging of security events
- Connection pool isolation
- Platform route protection
- Inactive institution blocking

**Key Test Cases**:
- ✅ Reject institutional routes without tenant context
- ✅ Block access to other tenant's institutions
- ✅ Prevent updates/deletes on other tenant's data
- ✅ Detect tenant_id injection attempts
- ✅ Log all security events to audit trail

**Run Security Tests**:
```bash
npm test -- security.test.ts
```

### 3. E2E Tests (`e2e.test.ts`)
**Purpose**: Full flow testing from login to institution isolation

**Coverage**:
- Login flow with credential validation
- Institution creation with validation
- Data isolation verification
- Audit trail verification
- Complete flow without data leakage

**Full Flow Tested**:
1. **Login** → Authenticate with credentials
2. **Create Institution** → Create new institution via API
3. **Verify Isolation** → Ensure other tenants can't access
4. **Audit Trail** → Verify all actions logged
5. **No Leakage** → Confirm data remains isolated

**Run E2E Tests**:
```bash
npm test -- e2e.test.ts
```

## Running All Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- security.test.ts

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch

# Run tests with verbose output
npm test -- --verbose
```

## Prerequisites

Before running tests, ensure:

1. **PostgreSQL is running**:
   ```bash
   # Docker Compose
   docker-compose up -d postgres
   ```

2. **Redis is running** (optional, falls back to in-memory):
   ```bash
   docker-compose up -d redis
   ```

3. **Database is initialized**:
   ```bash
   npm run migrate
   ```

4. **Backend server is running** (for security & E2E tests):
   ```bash
   npm run dev
   ```

5. **Environment variables are set**:
   ```bash
   # Copy .env.example to .env and update
   cp .env.example .env
   ```

## Exit Criteria Verification

### ✅ All Queries Use Tenant Isolation
- Integration tests verify tenant detection
- Security tests verify cross-tenant blocking

### ✅ SetTenantContext Runs on Every Request
- Security tests verify 401 on missing context
- E2E tests verify middleware enforcement

### ✅ Cross-Tenant API Call Returns 403
- Security: `should block access to other tenant's institution`
- Security: `should block update attempts on other tenant's institution`
- Security: `should block deletion attempts on other tenant's institution`

### ✅ Audit Logs Capture Institutional Operations
- E2E: `should log institution creation`
- E2E: `should capture changes in audit log`
- Security: `should log denied access attempts`

### ✅ Connection Pool Reusing Connections
- ConnectionPoolManager uses pg-pool with max=10
- Pool lifecycle managed per tenant
- Connections released after query execution

### ✅ All Security Tests Passing
- See `security.test.ts` for 8+ security test cases

### ✅ E2E Test: Isolation Verified from API
- See `e2e.test.ts` for full flow testing

## Test Database

Tests use the same PostgreSQL database as development. After tests complete:
- Created test institutions are marked `is_active: false`
- Test users are deactivated
- All resources automatically cleaned up in `afterAll()` hooks

## Debugging Tests

### View Test Output
```bash
npm test -- --verbose
```

### Run Single Test
```bash
npm test -- --testNamePattern="should block access to other tenant"
```

### Debug with Node Inspector
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

Then open `chrome://inspect` in Chrome DevTools.

## Test Configuration

**Jest Configuration** (`jest.config.js`):
- TypeScript support via ts-jest
- Module path aliases (@config, @services, etc.)
- 30-second test timeout
- Node test environment

**Setup File** (`setup.ts`):
- Loads environment variables
- Configures test mode
- Sets test secrets

## Adding New Tests

1. Create new file in `src/tests/`
2. Follow naming convention: `*.test.ts`
3. Use Jest describe/it structure
4. Clean up resources in `afterAll()`
5. Run: `npm test -- newfile.test.ts`

## Common Issues

### Tests Timeout
- Ensure PostgreSQL and Redis are running
- Check database connection string in .env
- Increase timeout in specific test: `test(..., async () => {...}, 60000)`

### Port Already in Use
- Backend server running on same port? Stop it or change PORT
- Tests expect API at `http://localhost:3000`

### Database Connection Failed
- Check PostgreSQL is running: `psql -U postgres`
- Verify DATABASE_URL in .env
- Run migrations: `npm run migrate`

### Tests Hanging
- Press Ctrl+C to stop
- Check for open connections in code
- Review `afterAll()` cleanup logic

## References

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [ts-jest Documentation](https://kulshekhar.github.io/ts-jest/)
- [Prisma Testing Guide](https://www.prisma.io/docs/guides/testing/unit-testing)
