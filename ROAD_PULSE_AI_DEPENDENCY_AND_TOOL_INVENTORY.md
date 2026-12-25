# Road Pulse AI — Dependency and Tool Inventory

## Backend declarations
`backend/requirements.txt`:

| Package | Declared constraint | Purpose/evidence |
|---|---|---|
| fastapi | >=0.104.1 | API framework |
| uvicorn[standard] | >=0.24.0 | ASGI server |
| pandas | >=2.1.0 | CSV/DataFrame analytics |
| numpy | >=1.26.0 | numeric calculations |
| scikit-learn | >=1.3.0 | RF, preprocessing, metrics |
| joblib | >=1.3.2 | model serialization |
| sqlalchemy | >=2.0.23 | disconnected SQL models/session |
| pydantic | >=2.5.0 | request/data schemas |
| pydantic-settings | >=2.1.0 | settings |
| python-dotenv | >=1.0.0 | env loading |
| python-multipart | >=0.0.6 | upload parsing |
| pytest | >=7.4.0 | tests |
| httpx | >=0.25.0 | TestClient dependency/tests |

## Installed backend versions in .venv
FastAPI 0.141.1; Uvicorn 0.52.4; pandas 3.0.5; NumPy 2.4.6; scikit-learn 1.9.1; joblib 1.6.0; SQLAlchemy 2.0.52; Pydantic 2.13.5; pydantic-settings 2.15.0; python-dotenv 1.2.3; python-multipart 0.0.32; pytest 9.1.1; HTTPX 0.28.1.

## Frontend declarations
`frontend/package.json`:
- `@vitejs/plugin-react`: latest
- `leaflet`: ^1.9.4
- `react`: latest
- `react-dom`: latest
- `react-leaflet`: ^5.0.0
- `recharts`: latest
- `vite`: latest

No separate TypeScript dependency/config or ESLint/Prettier config observed.

## Resolved installed frontend versions
`npm ls --depth=0`:
- React 19.3.0
- React DOM 19.3.0
- Vite 8.3.0
- plugin-react 6.1.1
- Leaflet 1.9.4
- React-Leaflet 5.0.0
- Recharts 3.10.1

## Package observations
- Backend constraints are lower bounds, not reproducible pins.
- Frontend manifest uses `latest` and semver for Leaflet/React-Leaflet; lockfile exists and must be used for reproducibility.
- Recharts is declared but no use is observed in `frontend/src/main.jsx`.
- SQLAlchemy is declared and source exists but is inactive in `main.py`.
- `@vitejs/plugin-react` is declared but no standalone `vite.config.*` was observed.
- No TypeScript compiler dependency/config observed although `api.ts` is TypeScript.

## Tools
- Git
- npm/package-lock
- pip/requirements
- Python venv
- pytest
- Uvicorn
- Vite
- no Docker/Compose
- no CI workflow
- no lint/format/test coverage configuration observed

## Vulnerability status
No external dependency audit was executed. npm/pip vulnerability status is unknown and must not be inferred from version ages or known advisories.
