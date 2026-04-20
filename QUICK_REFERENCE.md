# RLS & Signup - Quick Reference Card

## New Routes

- `/signup` - Register new account
- `/login` - Login (now has signup link)

## Service Methods

### AuthService

```typescript
// Signup a new user
signup(signupData: SignupRequest): Observable<any>

// Get authenticated user's ID for RLS
getUserId(): string | null

// Store JWT + user_id after login/signup
storeToken(token: string, expires_in: number, userId?: string): void

// Existing methods (unchanged)
login(email, password): Observable<any>
logout(): void
isTokenExpired(): boolean
```

## JobService RLS-Compliant Methods

```typescript
// All methods now include user_id for RLS
addJob(job: JobDto)           // Includes user_id in POST body
getAllJobs()                  // Filters: ?user_id=eq.{userId}
getJobById(id: string)        // Filters: ?id=eq.{id}&user_id=eq.{userId}
filterJob(search: string)     // Filters: ?user_id=eq.{userId}&or=(...)
updateJob(id: string, job)    // PATCH with user_id filter
deleteJob(id: string)         // DELETE with user_id filter
```

## Data Stored in localStorage

```javascript
localStorage.getItem('access_token'); // JWT token
localStorage.getItem('user_id'); // User UUID (required for RLS)
localStorage.getItem('expires_in'); // Token expiration
localStorage.getItem('login_time'); // When token was received
```

## RLS Policies (Your Database)

```sql
INSERT: CREATE POLICY "Users can insert their own jobs"
        ON jobs FOR INSERT TO authenticated
        WITH CHECK (auth.uid() = user_id);

SELECT: CREATE POLICY "Users can view their own jobs"
        ON jobs FOR SELECT TO authenticated
        USING (auth.uid() = user_id);

UPDATE: CREATE POLICY "Users can update their own jobs"
        ON jobs FOR UPDATE TO authenticated
        USING (auth.uid() = user_id);

DELETE: CREATE POLICY "Users can delete their own jobs"
        ON jobs FOR DELETE TO authenticated
        USING (auth.uid() = user_id);
```

## Signup Form Fields

```typescript
{
  email: string; // Required: valid email pattern
  password: string; // Required: min 8 characters
  // Confirm password checked in component, not sent
}
```

## Job Table Structure

```sql
jobs (
  id uuid PK,
  company_name text NOT NULL,
  role text NOT NULL,
  status text CHECK ('wishlist'|'applied'|'interview'|'offer'),
  date_of_applied timestamp,
  job_url text,
  notes text,
  created_at timestamp,
  user_id uuid FK NOT NULL (references auth.users.id)
)
```

## API Endpoints Used

```
POST   /auth/v1/signup                        - Register new user
POST   /auth/v1/token?grant_type=password     - Login
GET    /rest/v1/jobs?user_id=eq.{userId}     - Get user's jobs
GET    /rest/v1/jobs?id=eq.{id}&user_id=...  - Get specific job
GET    /rest/v1/jobs?user_id=eq.{userId}&... - Search jobs
POST   /rest/v1/jobs                          - Create job
PATCH  /rest/v1/jobs?id=eq.{id}&user_id=...  - Update job
DELETE /rest/v1/jobs?id=eq.{id}&user_id=...  - Delete job
```

## Error Handling

### 403 Forbidden

**Cause:** RLS policy check failed
**Solution:** Verify user_id in request matches auth.uid()

### 401 Unauthorized

**Cause:** Invalid or expired JWT token
**Solution:** User needs to login again

### 404 Not Found

**Cause:** Job doesn't exist or belongs to different user
**Solution:** RLS filtered out results (intended behavior)

## Testing Commands

### In Browser Console

```javascript
// Check user_id is stored
localStorage.getItem('user_id');

// Check token is valid
localStorage.getItem('access_token');

// Decode JWT to see user info (external tool needed)
// Use: https://jwt.io (careful with tokens!)
```

### In Supabase Dashboard SQL Editor

```sql
-- View your jobs
SELECT * FROM jobs WHERE user_id = auth.uid();

-- View all jobs in table (admin view)
SELECT id, company_name, user_id FROM jobs;

-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename = 'jobs';

-- View auth users
SELECT id, email, created_at FROM auth.users;
```

## Common Workflows

### Signup Workflow

1. User goes to /signup
2. Enters email & password
3. AuthService.signup() called
4. Supabase creates auth user
5. user_id stored in localStorage
6. Redirected to /login
7. User logs in

### Add Job Workflow

1. User on /add page
2. Fills job form
3. AddJob component calls JobService.addJob()
4. Service retrieves user_id from localStorage
5. Includes user_id in POST body
6. RLS checks: auth.uid() = user_id
7. Job created if authorized

### View Jobs Workflow

1. User on dashboard (/dashboard)
2. jobsResolver calls JobService.getAllJobs()
3. Service retrieves user_id
4. Query: GET /jobs?user_id=eq.{userId}
5. RLS filters results
6. User sees only their jobs

## File Locations

### Signup Component

```
src/app/features/auth/components/signup/
├── signup.ts
├── signup.html
├── signup.css
└── signup.spec.ts
```

### Auth Service

```
src/app/features/auth/services/auth-service.ts
```

### Job Service

```
src/app/features/jobs/services/job-service.ts
```

### Routes

```
src/app/app.routes.ts (added /signup)
```

## Documentation Files

- **IMPLEMENTATION_SUMMARY.md** - What was implemented (this file)
- **RLS_IMPLEMENTATION.md** - Detailed guide with troubleshooting
- **REQUEST_FLOW_DIAGRAM.md** - Visual flow of RLS requests
- **This file** - Quick reference

## Key Reminders

✅ Always call `AuthService.getUserId()` before accessing jobs
✅ Include `user_id` in POST/PATCH request bodies
✅ Filter queries with `user_id=eq.{userId}` parameter
✅ RLS policies enforced server-side - cannot be bypassed
✅ Each user completely isolated by default
✅ Check browser console errors for debugging
✅ Use Supabase Dashboard to verify data

## Examples

### Add Job (Service)

```typescript
addJob(job: JobDto) {
  const apiJob = this.apiMapper(job);
  const userId = this.authService.getUserId();

  return this.http.post(`${this.baseUrl}`, {
    ...apiJob,
    user_id: userId  // REQUIRED for RLS
  });
}
```

### Get Jobs (Service)

```typescript
getAllJobs() {
  const userId = this.authService.getUserId();

  // Filter by user_id in query
  return this.http.get(
    `${this.baseUrl}?user_id=eq.${userId}&select=*`
  ).pipe(
    map(res => res.map(this.jobMapper))
  );
}
```

### Component Usage (Example)

```typescript
// In a component
onAddJob() {
  this.jobService.addJob(jobFormData).subscribe(
    (response) => {
      // Job created successfully
      console.log('Job added:', response);
    },
    (error) => {
      // Could be: auth error, validation error, or RLS block
      console.error('Failed to add job:', error);
    }
  );
}
```

## Next Steps (Optional Enhancements)

- [ ] Email verification during signup
- [ ] Password reset functionality
- [ ] User profile page
- [ ] Social authentication (Google, GitHub)
- [ ] Job application history
- [ ] Job recommendations
- [ ] Email notifications
- [ ] Two-factor authentication
