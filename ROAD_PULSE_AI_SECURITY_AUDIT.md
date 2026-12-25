# RoadPulse AI - Security Audit

## Scope
Source audit only. No secrets were read or printed. Environment/example variable names are documented, not values.

## Authentication/authorization
- No registration, login, logout or session mechanism observed in active backend/frontend.
- Active API routes have no auth or RBAC.
- SQL incident/report routers are not mounted, so their security status should not be inferred as deployed.

## CORS/secrets
- CORS middleware uses settings origins and `allow_credentials=True`, methods/headers `*`.
- Configured origins include `*`, which weakens CORS intent; credentials plus wildcard combinations can be problematic depending browser/proxy behavior.
- `.env.example` contains placeholders for `SECRET_KEY`, `DATABASE_URL`, `FRONTEND_ORIGIN`, data.gov API key and resources.
- `SECRET_KEY` and `FRONTEND_ORIGIN` are not declared in `backend/config.py`; `DATABASE_URL` is needed by database.py but absent as a declared Settings field.
- Data.gov API key is read but download code should be reviewed for logging/redaction; no secret values should be committed.

## Input handling
- Upload checks CSV extension and Pydantic validates simulation fields.
- Uploaded CSV is written directly to a fixed file name and pandas processing can be expensive/DoS-prone.
- No file size limit, CSV schema allowlist for upload analytics, malware/content checks or asynchronous processing.
- SQLAlchemy router models would need mounted and hardened for XSS/authorization, but are disconnected.

## Error handling
- Active routes generally use FastAPI HTTPException.
- Data upload catch in frontend hides server detail in favor of generic message.
- SQL routes can expose generic 500 but log exceptions server-side.

## Dependency/configuration
- requirements use lower-bound/minimum constraints rather than fully pinned lock; npm package "latest" may make reproducibility unstable.
- No dependency vulnerability scan or lock-based audit result available.
- No rate limiting, security headers, HTTPS configuration or monitoring observed.

## Data integrity/privacy
- Official and demo CSV data are processed from local files.
- No row-level access control or PII classification.
- Uploaded content persists at a fixed upload path and can overwrite prior upload.

## Prioritized recommendations
1. Add authentication/authorization if incidents/reports or restricted actions are part of intended deployment.
2. Avoid CORS wildcard with credentials; restrict explicit origins.
3. Add upload limits, safe temp storage, schema validation, processing limits and overwrite protection.
4. Declare/validate all settings in Pydantic and avoid defaults for secrets.
5. Pin/lock dependencies and run vulnerability/dependency checks.
6. Add rate limiting, security headers and centralized sanitized logging.
7. Decide whether SQL modules should be mounted/migrated or removed; do not leave runtime-disconnected CRUD perceived as deployed.
