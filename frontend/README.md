# SecureVault Frontend

React + Tailwind CSS frontend foundation for the SecureVault password and credential management system.

## Current implementation

- React + Vite
- Tailwind CSS
- React Router
- Axios API client
- Redux Toolkit
- JWT request interceptor
- Protected routes
- Login / registration UI
- SecureVault application layout
- Responsive sidebar and topbar
- Vault listing integration
- Vault search/category filters
- Password generator integration
- Placeholder screens for sharing, security, audit and reports where exact response schemas/routes still need to be mapped

## Backend

The verified backend runs on:

```text
http://localhost:8081
```

Create `.env` from `.env.example`:

```text
VITE_API_BASE_URL=http://localhost:8081
```

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## Build

```bash
npm run build
```

## Important

This frontend intentionally does not invent analytics endpoints or response fields that were not verified from the current backend documentation. Once the exact controller mappings are available, those screens can be connected without changing the overall architecture.


## Step 4 – Security Dashboard
The Security page consumes the analytics dashboard API and presents credential statistics, password health, weak passwords, failed logins, recent activity, security alerts, login activity, suspicious activity, and audit-log access. Optional backend fields are handled defensively so the UI does not invent security data.


## Step 5 – Final authentication hardening

- Logout now clears the local JWT session without depending on an unverified `/api/auth/logout` endpoint.
- Settings reads the authenticated user's saved registration/login data without requiring an unverified `/api/auth/profile` endpoint.
- Local authentication state initialization safely handles malformed stored JSON.
- Password recovery UI remains available, but its exact backend mappings must be verified before production use.
- No `.env`, `node_modules`, or `dist` files are included in the submission archive.

## Backend-dependent gaps

The frontend must not fake features that the Spring Boot backend does not expose. Before final submission, verify:
- MFA/OTP endpoints and flow
- Favorites persistence/API
- User/team lookup APIs for sharing
- Password recovery endpoint mappings
- Exact analytics/security response fields


## Final Frontend Scope

### Implemented
- React + Vite application
- React Router protected routes
- JWT storage and Axios authorization interceptor
- Registration and login
- Logout/local session clearing
- Password recovery/reset UI
- Vault CRUD
- Search, category filtering, pagination and sorting
- Secure notes and credential detail handling
- Password generator and strength UI
- Sharing workflow UI
- Shared credentials / received shares UI
- Security dashboard
- Security alerts, login/activity, credential statistics and audit UI
- Loading, empty and error states
- Responsive layouts
- Production-safe `.gitignore` and `.env.example`

### Backend Contract Verification Required
The frontend cannot truthfully implement backend behavior that the Spring Boot application does not expose. Before submission, verify these exact backend contracts against the backend source:
- MFA/OTP flow
- Favorites persistence
- User/team lookup for sharing
- Password recovery/reset endpoints
- Password generator/strength endpoints
- Sharing endpoint names and request/response DTOs
- Analytics/dashboard response fields
- Audit endpoint and response fields

No mock persistence or fake success responses are used for these backend-dependent features.
