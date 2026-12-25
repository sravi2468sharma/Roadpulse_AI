# Road Pulse AI — Runtime Verification

## Environment observed
- Windows
- Python 3.14.7
- Node.js v24.20.0
- npm 11.19.0
- repository `.venv` present
- frontend `node_modules` present/lockfile present

## Commands executed

### Read-only workspace/Git
```text
git branch --show-current
git status --short
git log -5 ...
Get-ChildItem relevant files
```

Git: branch `main`; pre-existing status:
- modified `backend/ml/road_risk_rf.joblib`
- modified `frontend/package-lock.json`
- prior/this audit report files untracked as applicable

No staging, commit, reset or checkout performed.

### Serialized model
Read-only `.venv` Python and `joblib.load`:
- exists
- size 40,557,291 bytes
- top-level tuple length 3
- tuple types: `ColumnTransformer`, `RandomForestRegressor`, list
- RF 120 estimators
- 19 transformed model inputs
- random_state 42
- no standalone corridor 10-feature RF loaded

### Backend tests
```text
.venv\Scripts\python.exe -B -m pytest -p no:cacheprovider -q tests/test_mvp.py
```
Result: **3 passed, 3 warnings**.

Warnings:
- Starlette/FastAPI TestClient deprecation
- Pydantic deprecated Config class

No cache provider was enabled.

### Frontend packages
```text
npm ls --depth=0
```
Resolved versions recorded in dependency report.

### Not executed
- backend server startup
- frontend dev server
- frontend build
- production preview
- data pipeline
- standalone training
- live data.gov.in API
- live OpenStreetMap tile request
- browser UI
- database initialization
- SQL routes
- dependency vulnerability audit

Frontend build was skipped because it would rewrite generated `frontend/dist`, violating the audit “only new docs” constraint. Pipeline/training were skipped due unclear side effects or would rewrite data/models.

## Runtime assessment
- Test suite is demonstrably runnable in current `.venv`.
- Backend import/startup not proven beyond TestClient test collection.
- Frontend package resolution is proven but actual Vite build/dev behavior is not.
- Serialized model compatibility is only partially proven from tuple structure.
- External integrations and deployment are unverified.
