# SecureVault Frontend ↔ Backend Integration Audit

Verified against the supplied Spring Boot source (`securevault(4).zip`).

## Confirmed and wired
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/forgot-password
- POST /api/auth/reset-password
- GET /api/auth/profile
- POST /api/auth/logout
- GET/POST/PUT/DELETE /api/vault
- GET /api/vault/{credentialId}
- GET /api/vault/search?keyword=
- GET /api/vault/categories
- PUT /api/vault/{credentialId}/restore
- GET /api/vault/recycle-bin
- DELETE /api/vault/{credentialId}/permanent
- POST /api/password/generate
- POST /api/password/strength
- POST/GET /api/share
- GET /api/share/received
- GET /api/share/sent
- PUT/DELETE /api/share/{shareId}
- GET /api/analytics/dashboard
- GET /api/reports/password-health
- GET /api/reports/security-summary
- GET /api/reports/login-activity
- GET /api/audit

## Backend capabilities NOT present in supplied source
- MFA/OTP/2FA endpoint or entity
- Favorite/unfavorite field or endpoint
- Team entity/team-sharing endpoint
- Registered-user lookup/list endpoint

Therefore the frontend does not fake these three/four capabilities. A real implementation requires backend support.
