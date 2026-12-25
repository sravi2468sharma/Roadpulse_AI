# RoadPulse AI - Technology Stack

## Languages actually present
- Python: FastAPI backend, data pipeline, SQLAlchemy models and ML.
- JavaScript/JSX: React/Vite frontend.
- TypeScript syntax: `frontend/src/services/api.ts` (plain TypeScript without a separate tsconfig observed).
- HTML/CSS: Vite entry and application styles.
- SQL: SQLAlchemy declarations and SQLite configuration concept; no SQL migration files observed.
- JSON/CSV/YAML-like: data and metadata/config formats.

## Active backend
- FastAPI 0.104.1+ declared; runtime version unverified.
- Uvicorn standard 0.24.0+.
- Pydantic 2.5+ and pydantic-settings 2.1+.
- pandas 2.1+, NumPy 1.26+, scikit-learn 1.3+, joblib 1.3.2+.
- SQLAlchemy 2.0.23+ declared, but SQL models/database modules are disconnected from active `main.py`.
- pytest 7.4+, HTTPX 0.25+ for tests.
- python-multipart for upload route.

## Frontend
- React (latest in manifest), React DOM latest.
- Vite latest.
- `@vitejs/plugin-react` latest; no standalone vite config observed.
- React Leaflet 5.0.0 and Leaflet 1.9.4.
- Recharts latest declared, but no Recharts import was found in `frontend/src/main.jsx`; Leaflet and custom CSS/SVG-like bars are used instead.
- No router package or explicit state library observed; React `useState`/`useEffect` and custom navigation.
- OpenStreetMap tile URL used for map tiles.

## Data/storage
- CSV/JSON files are the active application datastore.
- `data/processed/state_year_summary.csv` is the startup official source.
- SQLAlchemy/SQLite is present in source but not active: `DATABASE_URL` is only `.env.example` and database initialization is not called by `main.py`.
- No ORM CRUD is used by active CSV endpoints.

## AI/ML
- Official mode: no validated ML; deterministic historical trend forecast.
- Demo/user mode: rule/weighted risk formula plus RandomForest severity proxy trained on the fly in `mvp_service.train()`.
- Standalone `backend/ml/train.py`: RandomForestRegressor with 120 estimators, depth 6, min samples split 3.
- `backend/ml/model_service.py`: alternate/possibly disconnected model loader/predictor. `main.py` does not import it.
- `backend/ml/road_risk_rf.joblib`: persisted artifact, but active demo training overwrites the same path in `mvp_service.train()`.

## External integrations
- data.gov.in API download code; credentials/resource IDs via environment variables.
- OpenStreetMap tile service in the frontend.
- No confirmed email/SMS/cloud/auth/notification integration.

## Build/deployment indicators
- Frontend: `npm run dev`, `npm run build`, `npm run preview`.
- Backend: README's `uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000`.
- No Dockerfile, compose file, GitHub Actions workflow or deployment manifest observed.
