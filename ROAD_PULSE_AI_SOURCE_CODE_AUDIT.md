# Road Pulse AI — Source Code Audit

## Scope
68 relevant files were discovered excluding `.git`, `.venv`, `node_modules`, generated `.pytest_cache`, and `frontend/dist`. The 9 prior reports were read; central source/configuration and many data/artifacts were inspected. Dependency/build areas were identified but not deep inspected.

## Backend

| File | Purpose/status |
|---|---|
| `backend/main.py` | active FastAPI app/routes/CORS/upload/simulation |
| `backend/config.py` | Pydantic settings and paths |
| `backend/database.py` | inactive SQLAlchemy engine/session |
| `backend/models.py` | disconnected SQL models |
| `backend/requirements.txt` | backend declarations |
| `backend/services/data_service.py` | startup data mode and CSV normalization |
| `backend/services/official_service.py` | official State/UT analytics |
| `backend/services/mvp_service.py` | demo/user RF/risk/interventions |
| `backend/services/risk_service.py` | weighted demo corridor risk |
| `backend/services/national_service.py` | national processed CSV reads |
| `backend/data_pipeline/*.py` | download/profile/process/normalize/validate |
| `backend/ml/*.py`, json, joblib | standalone and MVP ML paths |
| `backend/routers/*.py` | disconnected legacy CRUD |
| `backend/schemas/__init__.py` | empty package |

## Frontend

| File | Purpose/status |
|---|---|
| `frontend/src/main.jsx` | monolithic React app/pages/state |
| `frontend/src/services/api.ts` | fetch API client |
| `frontend/src/styles.css` | styling |
| `frontend/index.html` | Vite root |
| `frontend/package.json` | scripts/declarations |
| `frontend/package-lock.json` | lockfile; pre-existing modified |

No router package, central state package or separate TypeScript config observed.

## Data
- `data/raw/*` official source CSVs.
- `data/processed/*` processed tables.
- `data/metadata/*` source/profile/retrieval outputs.
- `data/demo_accidents.csv`, upload CSV and intervention JSON.

## Tests/scripts
- `tests/test_mvp.py`: 3 tests, passed.
- `scripts/generate_demo_data.py`: demo generation.

## Key source findings
- Active application uses CSV/pandas, not SQLAlchemy.
- Legacy SQL modules are not mounted.
- Official mode deterministic and source-specific.
- Demo model and standalone model coexist.
- Serialized artifact is MVP tuple.
- CORS is wildcard-capable.
- no auth.

## Files not deeply inspected
- Every raw/processed CSV was identified but not all parsed/record-counted.
- `frontend/src/styles.css` not line-audited.
- generated `frontend/dist` assets not deep audited.
- `.venv`, `node_modules`, `.pytest_cache`, `.git` internals excluded.
- all pipeline scripts were identified; only core process/registry concepts were read sufficiently for this audit.

## Git
Branch main.
Pre-existing modified files:
- `backend/ml/road_risk_rf.joblib`
- `frontend/package-lock.json`

No attribution to current audit; no git mutation performed.
