# HireTrack RLS Policy Implementation Guide

## Overview

This guide explains how the signup functionality and job services have been modified to work with Row Level Security (RLS) policies in Supabase.

## RLS Policies Implemented

Your Supabase database has the following RLS policies on the `jobs` table:

```sql
-- Users can only insert their own jobs
CREATE POLICY "Users can insert their own jobs"
ON jobs FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can only view their own jobs
CREATE POLICY "Users can view their own jobs"
ON jobs FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- Users can only update their own jobs
CREATE POLICY "Users can update their own jobs"
ON jobs FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

-- Users can only delete their own jobs
CREATE POLICY "Users can delete their own jobs"
ON jobs FOR DELETE TO authenticated
USING (auth.uid() = user_id);
```

## Implementation Changes

### 1. Auth Models (Auth.ts)

Added new interfaces:

```typescript
export interface SignupRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
}
```

### 2. Auth Service (auth-service.ts)

**New Methods:**

- `signup(signupData: SignupRequest)` - Registers a new user
- `getUserId(): string | null` - Returns the authenticated user's ID from localStorage
- `storeToken(token, expires_in, userId?)` - Enhanced to store user_id

**Key Features:**

- Signup calls Supabase Auth endpoint to create user
- Automatically stores user_id from auth response in localStorage
- getUserId() is used by JobService for RLS compliance

### 3. Job Service (job-service.ts)

**RLS Compliance Updates:**

All methods now include user_id validation and filtering:

```typescript
addJob(job: JobDto) {
  const userId = this.authService.getUserId();
  // Adds user_id to request for RLS policy: auth.uid() = user_id
  return this.http.post(`${this.baseUrl}`, { ...apiJob, user_id: userId });
}

getAllJobs() {
  const userId = this.authService.getUserId();
  // Filters by user_id - RLS will enforce this server-side
  return this.http.get(`${this.baseUrl}?user_id=eq.${userId}&select=*`);
}

getJobById(id: string) {
  const userId = this.authService.getUserId();
  // Filters by both id and user_id for RLS enforcement
  return this.http.get(`${this.baseUrl}?id=eq.${id}&user_id=eq.${userId}`);
}

updateJob(id: string, job: JobDto) {
  const userId = this.authService.getUserId();
  // PATCH with user_id filter for RLS policy: USING (auth.uid() = user_id)
  return this.http.patch(`${this.baseUrl}?id=eq.${id}&user_id=eq.${userId}`, apiJob);
}

deleteJob(id: string) {
  const userId = this.authService.getUserId();
  // DELETE with user_id filter for RLS policy: USING (auth.uid() = user_id)
  return this.http.delete(`${this.baseUrl}?id=eq.${id}&user_id=eq.${userId}`);
}
```

### 4. Job Models (Job.ts)

Added `user_id` field to both `ApiJob` and `ApiJobDto` interfaces:

```typescript
export interface ApiJob {
  id: string;
  company_name: string;
  role: string;
  status: string;
  date_of_applied?: string | null;
  job_url?: string;
  notes?: string;
  created_at: string;
  user_id: string; // NEW - Required for RLS
}

export interface ApiJobDto {
  company_name: string;
  role: string;
  status: string;
  date_of_applied?: string | null;
  job_url?: string;
  notes?: string;
  created_at: string;
  user_id: string; // NEW - Required for RLS
}
```

### 5. Signup Component (New)

Complete signup implementation with:

- Email validation
- Password validation (min 8 characters)
- Password confirmation check
- Error handling and user feedback
- Redirects to login on successful signup

**Routes Updated:**

- Added `/signup` route in app.routes.ts
- Added signup link in login page

## How RLS Works with This Implementation

### Signup Flow

1. User fills signup form (email, password)
2. AuthService.signup() creates user in Supabase Auth
3. JWT token and user_id stored in localStorage
4. User redirected to login page
5. On login, user_id is stored for future requests

### Adding a Job (Example)

1. User submits job form on /add route
2. AddJob component calls JobService.addJob()
3. JobService retrieves user_id via AuthService.getUserId()
4. Sends POST request: `POST /rest/v1/jobs` with `user_id` in body
5. RLS Policy checks: `auth.uid() = user_id`
6. If authorized, job is inserted; otherwise, 403 error

### Viewing Jobs

1. Dashboard calls JobService.getAllJobs()
2. JobService retrieves user_id
3. Sends GET request with filter: `?user_id=eq.{userId}`
4. Supabase RLS automatically filters results
5. User only sees their own jobs

### Updating/Deleting Jobs

1. Similar to viewing, but with PATCH/DELETE methods
2. Query includes user_id filter
3. RLS policy validates USING clause
4. Only owner can modify their jobs

## Security Benefits

✅ **Enforced at Database Level** - RLS policies cannot be bypassed from the frontend
✅ **User Isolation** - Each user's data is completely isolated
✅ **No Privilege Escalation** - Users cannot modify other users' jobs
✅ **Automatic Filtering** - Supabase applies policies automatically
✅ **JWT Token Validation** - Each request includes encrypted user identity

## Testing the Implementation

### Step 1: Test Signup

```bash
1. Navigate to http://localhost:4200/signup
2. Enter email: test@example.com
3. Enter password: TestPassword123
4. Confirm password: TestPassword123
5. Click Sign Up
6. Should redirect to login page
```

### Step 2: Test Login

```bash
1. On login page, enter:
   - Email: test@example.com
   - Password: TestPassword123
2. Should redirect to dashboard
3. Check browser console: localStorage should have 'user_id' key
```

### Step 3: Test Job Operations

```bash
1. On dashboard, click "Add Job"
2. Fill in job details and submit
3. Job should appear in dashboard
4. Only jobs for current user should be visible

5. Try these in browser console to verify RLS:
   - localStorage.getItem('user_id') // Should show UUID
   - localStorage.getItem('access_token') // Should show JWT
```

### Step 4: Verify in Supabase Dashboard

```sql
-- Check jobs table has user_id column
SELECT * FROM jobs LIMIT 1;

-- Verify jobs are created with correct user_id
SELECT user_id, company_name, role, status
FROM jobs
ORDER BY created_at DESC
LIMIT 5;

-- Check RLS policies are enabled
SELECT * FROM pg_policies WHERE tablename = 'jobs';
```

## Troubleshooting

### Issue: "User must be authenticated" error

**Cause:** user_id is not in localStorage
**Solution:**

1. Make sure you've logged in or signed up
2. Check localStorage in DevTools: Application → Local Storage
3. Verify 'user_id' key exists

### Issue: 403 Forbidden when adding jobs

**Cause:** RLS policy denying request
**Solution:**

1. Verify auth token is still valid
2. Check that user_id in request matches auth.uid()
3. Ensure RLS policy is correctly written

### Issue: Not seeing your jobs

**Cause:** RLS filtering is working (intended behavior)
**Solution:**

1. Verify jobs were created with your user_id
2. Check in Supabase Dashboard that jobs table has your jobs
3. Verify the query filter includes user_id

### Issue: Can see other users' jobs

**Cause:** RLS policy not applied correctly
**Solution:**

1. Check RLS is enabled on jobs table: `ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;`
2. Verify all 4 policies exist (INSERT, SELECT, UPDATE, DELETE)
3. Policies should check `auth.uid() = user_id`

## Code Architecture

```
src/app/
├── features/
│   ├── auth/
│   │   ├── models/Auth.ts (updated with SignupRequest)
│   │   ├── services/auth-service.ts (added signup method)
│   │   ├── components/
│   │   │   ├── login/
│   │   │   │   └── login.ts (added RouterLink)
│   │   │   └── signup/ (NEW)
│   │   │       ├── signup.ts
│   │   │       ├── signup.html
│   │   │       ├── signup.css
│   │   │       └── signup.spec.ts
│   └── jobs/
│       ├── models/Job.ts (added user_id fields)
│       └── services/job-service.ts (updated for RLS)
├── app.routes.ts (added /signup route)
```

## Key Points to Remember

1. **Always call `AuthService.getUserId()`** before accessing jobs
2. **Include `user_id` in all job request bodies** for INSERT/UPDATE
3. **Filter by `user_id` in query strings** for GET/PATCH/DELETE
4. **RLS policies are enforced server-side** - never trust frontend filtering alone
5. **JWT tokens contain encoded user_id** - Supabase verifies this for auth.uid()

## References

- Supabase RLS Docs: https://supabase.com/docs/guides/auth/row-level-security
- PostgREST Docs: https://postgrest.org/
- Your Jobs Table Structure: jobs(id, company_name, role, status, date_of_applied, job_url, notes, created_at, user_id)
