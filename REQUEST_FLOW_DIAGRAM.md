# Request Flow with RLS Compliance

## Signup Request Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ User navigates to /signup                                        │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Signup Component (signup.ts)                                     │
│ - Email validation                                               │
│ - Password validation (min 8 chars)                             │
│ - Password match check                                           │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ AuthService.signup(SignupRequest)                               │
│ - email: string                                                  │
│ - password: string                                               │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ POST /auth/v1/signup                                            │
│ Body: { email, password }                                       │
│ Response: { user: {id, email}, session: {access_token} }       │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ AuthService.storeToken()                                        │
│ localStorage.setItem('access_token', token)                    │
│ localStorage.setItem('user_id', response.user.id) ← KEY FOR RLS│
│ localStorage.setItem('expires_in', expires_in)                │
│ localStorage.setItem('login_time', Date.now())                │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Redirect to /login page                                         │
│ Success message: "Signup successful!"                           │
└─────────────────────────────────────────────────────────────────┘
```

## Login Request Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ User navigates to /login                                        │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Login Component (login.ts)                                       │
│ - Email validation                                               │
│ - Password validation                                            │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ AuthService.login(email, password)                              │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ POST /auth/v1/token?grant_type=password                         │
│ Body: { email, password }                                       │
│ Response: { access_token, expires_in, user: {id} }            │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ AuthService.storeToken()                                        │
│ localStorage.setItem('user_id', user.id) ← Stored for RLS     │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Redirect to /dashboard                                          │
└─────────────────────────────────────────────────────────────────┘
```

## Add Job Request Flow (RLS Compliant)

```
┌─────────────────────────────────────────────────────────────────┐
│ User submits job form on /add                                   │
│ JobDto: {                                                        │
│   companyName, role, status,                                    │
│   dateOfApplied, jobUrl, notes, createdAt                      │
│ }                                                                │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ JobService.addJob(jobDto)                                       │
│                                                                  │
│ 1. Retrieve user_id: const userId =                             │
│    authService.getUserId() ← FROM localStorage                 │
│                                                                  │
│ 2. Map JobDto to ApiJobDto                                      │
│    user_id: '' ← Will be filled                                │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ POST /rest/v1/jobs                                              │
│                                                                  │
│ Headers:                                                         │
│ - Authorization: Bearer {access_token}                         │
│ - Content-Type: application/json                               │
│                                                                  │
│ Body: {                                                          │
│   company_name,                                                 │
│   role,                                                          │
│   status,                                                        │
│   date_of_applied,                                              │
│   job_url,                                                       │
│   notes,                                                         │
│   created_at,                                                   │
│   user_id: "{userId}" ← RLS requirement!                       │
│ }                                                                │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Supabase RLS Policy Evaluation                                  │
│                                                                  │
│ Policy: "Users can insert their own jobs"                       │
│ INSERT ON jobs WITH CHECK (auth.uid() = user_id)               │
│                                                                  │
│ Check:                                                           │
│ - Extract user_id from JWT token: {extracted_uid}              │
│ - Compare: {extracted_uid} = user_id (from request body)       │
│ - If match: ✅ Insert allowed                                   │
│ - If no match: ❌ 403 Forbidden                                 │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Job successfully created in database                            │
│ Response: { id, company_name, role, ..., user_id }            │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ AddJob component shows success message                          │
│ User redirected to dashboard                                    │
└─────────────────────────────────────────────────────────────────┘
```

## Get Jobs Request Flow (RLS Compliant)

```
┌─────────────────────────────────────────────────────────────────┐
│ User views dashboard                                            │
│ Dashboard component calls jobsResolver                          │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ JobService.getAllJobs()                                         │
│                                                                  │
│ 1. Retrieve user_id: const userId =                             │
│    authService.getUserId() ← FROM localStorage                 │
│                                                                  │
│ 2. Build query with user_id filter                              │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ GET /rest/v1/jobs?user_id=eq.{userId}&select=*                │
│                                                                  │
│ Headers:                                                         │
│ - Authorization: Bearer {access_token}                         │
│ - apikey: {anon_key}                                            │
│                                                                  │
│ Query params:                                                    │
│ - user_id=eq.{userId} ← RLS filter requirement                 │
│ - select=* ← All columns                                        │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Supabase RLS Policy Evaluation                                  │
│                                                                  │
│ Policy: "Users can view their own jobs"                         │
│ SELECT ON jobs USING (auth.uid() = user_id)                   │
│                                                                  │
│ Check:                                                           │
│ - Extract user_id from JWT token: {extracted_uid}              │
│ - Filter results where: {extracted_uid} = user_id              │
│ - Return only matching rows ✅                                  │
│                                                                  │
│ Result: Only jobs where user_id = extracted_uid               │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Response: [                                                      │
│   { id, company_name, role, user_id: "{userId}", ... },       │
│   { id, company_name, role, user_id: "{userId}", ... },       │
│   ...                                                            │
│ ]                                                                │
│                                                                  │
│ Note: Only contains jobs where user_id matches JWT             │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ JobService maps ApiJob to Job                                   │
│ Dashboard displays jobs to user                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Update Job Request Flow (RLS Compliant)

```
┌─────────────────────────────────────────────────────────────────┐
│ User edits a job and submits                                    │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ JobService.updateJob(jobId, jobDto)                             │
│                                                                  │
│ 1. Retrieve user_id: const userId =                             │
│    authService.getUserId()                                      │
│                                                                  │
│ 2. Map JobDto to ApiJobDto                                      │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ PATCH /rest/v1/jobs?id=eq.{jobId}&user_id=eq.{userId}         │
│                                                                  │
│ Headers:                                                         │
│ - Authorization: Bearer {access_token}                         │
│ - Content-Type: application/json                               │
│                                                                  │
│ Query params:                                                    │
│ - id=eq.{jobId} ← Which job to update                          │
│ - user_id=eq.{userId} ← RLS filter                             │
│                                                                  │
│ Body: { company_name, role, status, ... }                      │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Supabase RLS Policy Evaluation                                  │
│                                                                  │
│ Policy: "Users can update their own jobs"                       │
│ UPDATE ON jobs                                                  │
│ USING (auth.uid() = user_id)                                  │
│ WITH CHECK (auth.uid() = user_id)                             │
│                                                                  │
│ Check:                                                           │
│ 1. USING: Extract user_id from JWT                              │
│    Does job match WHERE user_id = extracted_uid?               │
│    ✅ Yes: Allow update                                         │
│    ❌ No: 403 Forbidden                                         │
│                                                                  │
│ 2. WITH CHECK: Same check on updated row                        │
│    Must still satisfy: user_id = extracted_uid                 │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Job updated successfully                                        │
│ Only if user_id matches extracted_uid from JWT                │
└─────────────────────────────────────────────────────────────────┘
```

## Delete Job Request Flow (RLS Compliant)

```
┌─────────────────────────────────────────────────────────────────┐
│ User clicks delete on a job                                     │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ JobService.deleteJob(jobId)                                     │
│                                                                  │
│ 1. Retrieve user_id: const userId =                             │
│    authService.getUserId()                                      │
│                                                                  │
│ 2. Build DELETE request with filters                            │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ DELETE /rest/v1/jobs?id=eq.{jobId}&user_id=eq.{userId}        │
│                                                                  │
│ Headers:                                                         │
│ - Authorization: Bearer {access_token}                         │
│                                                                  │
│ Query params:                                                    │
│ - id=eq.{jobId} ← Which job to delete                          │
│ - user_id=eq.{userId} ← RLS filter                             │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Supabase RLS Policy Evaluation                                  │
│                                                                  │
│ Policy: "Users can delete their own jobs"                       │
│ DELETE ON jobs USING (auth.uid() = user_id)                   │
│                                                                  │
│ Check:                                                           │
│ - Extract user_id from JWT                                      │
│ - Does job match: user_id = extracted_uid?                      │
│ - ✅ Yes: Allow delete                                          │
│ - ❌ No: 403 Forbidden (can't delete others' jobs)             │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ Job deleted from database                                       │
│ User only sees "Job deleted" if it was theirs                  │
└─────────────────────────────────────────────────────────────────┘
```

## Key Points

1. **user_id is stored in localStorage after signup/login**
   - Retrieved via `AuthService.getUserId()`
   - Included in all job requests

2. **RLS policies check: auth.uid() = user_id**
   - auth.uid() extracted from JWT token
   - user_id from request body/query params
   - Must match for operation to succeed

3. **Database enforces - not the frontend**
   - Even if frontend doesn't check, RLS will block
   - Cannot bypass RLS from browser
   - Server-side security guaranteed

4. **Each user completely isolated**
   - Can only see their own jobs
   - Cannot modify others' jobs
   - RLS automatic filtering ensures data privacy
