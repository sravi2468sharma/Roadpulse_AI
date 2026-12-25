# RoadPulse AI - Project Structure

## Repository root
`C:\Users\Ravi Sharma\Desktop\Projects\IBM_project\SAFEROAD\Roadpulse_AI`

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── config.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── requirements.txt
│   ├── data_pipeline/
│   │   ├── __init__.py
│   │   ├── download_data.py
│   │   ├── inspect_data.py
│   │   ├── normalization.py
│   │   ├── normalize.py
│   │   ├── process_data.py
│   │   ├── source_registry.py
│   │   └── validate.py
│   ├── ml/
│   │   ├── features.py
│   │   ├── metrics.json
│   │   ├── model_service.py
│   │   ├── road_risk_rf.joblib
│   │   └── train.py
│   ├── routers/
│   │   ├── analytics.py
│   │   ├── incidents.py
│   │   └── reports.py
│   ├── schemas/
│   │   └── __init__.py
│   └── services/
│       ├── data_service.py
│       ├── mvp_service.py
│       ├── national_service.py
│       ├── official_service.py
│       └── risk_service.py
├── data/
│   ├── demo_accidents.csv
│   ├── demo_accidents.csv.upload.csv
│   ├── intervention_library.json
│   ├── metadata/
│   ├── processed/
│   └── raw/
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── dist/
│   └── src/
│       ├── main.jsx
│       ├── styles.css
│       └── services/api.ts
├── scripts/generate_demo_data.py
└── tests/test_mvp.py
```

## Important file roles

### Backend entry and configuration
- `backend/main.py`: active FastAPI application, CORS middleware, Pydantic request model, health/data endpoints, analytics routes, upload route, and 404/503 behavior. Routers in `backend/routers/` are not included.
- `backend/config.py`: Pydantic settings, application identity, CORS origins, paths, demo flag and data.gov.in fields. `DATABASE_URL`, `SECRET_KEY`, and `FRONTEND_ORIGIN` appear in `.env.example` but are not declared fields in this settings class.
- `backend/database.py`: SQLAlchemy engine/session helpers for a configured `DATABASE_URL`; not invoked by `backend/main.py`.
- `backend/models.py`: SQLAlchemy models `RoadIncident`, `IncidentAnalytics`, and `SafetyReport`.
- `backend/requirements.txt`: Python runtime dependencies.

### Active data and analytics
- `backend/services/data_service.py`: startup data selection; loads processed official data, raw pending state, or explicitly enabled demo/upload data; normalizes and defaults CSV columns.
- `backend/services/official_service.py`: State/UT official-data regions, risk, summary, cause/vulnerability availability, annual forecast and trend.
- `backend/services/mvp_service.py`: demo/user-data locations, rule-based risk, intervention ranking/simulation and on-demand RF severity-proxy training.
- `backend/services/risk_service.py`: demo/user-data weighted corridor risk formula.
- `backend/services/national_service.py`: reads processed NCRB cause/vulnerability tables.

### Data pipeline
- `source_registry.py`: discovers source files and applies source profiles.
- `process_data.py`: processes compatible official accident totals and supporting NCRB/cause/transport files into `data/processed`.
- `normalize.py` / `normalization.py`: header normalization and wide-table helpers.
- `validate.py`: basic negative/year/state/duplicate checks.
- `inspect_data.py`: writes data-profile metadata.
- `download_data.py`: data.gov.in API download/retrieval caching.

### ML
- `backend/ml/features.py`: 10 demo/user feature extraction and training dataset construction.
- `backend/ml/train.py`: standalone random-forest training pipeline.
- `backend/ml/model_service.py`: model/metrics loader and separate corridor prediction implementation; not imported by `backend/main.py`.
- `backend/ml/road_risk_rf.joblib`: serialized model artifact.
- `backend/ml/metrics.json`: saved metrics/importances.

### Frontend
- `frontend/src/main.jsx`: all pages/components/state/API integration in one file.
- `frontend/src/services/api.ts`: fetch wrapper and API functions.
- `frontend/src/styles.css`: application styling.
- `frontend/index.html`: Vite root.
- `frontend/package.json` / lock: npm dependencies and scripts.
- `frontend/dist`: generated build output observed in workspace.

### Tests/data
- `tests/test_mvp.py`: health/status, risk thresholds and official wide-table normalization tests.
- `data/raw`: source CSVs observed; one or more are not guaranteed to match the configured processor.
- `data/processed`: processed official outputs observed.
- `scripts/generate_demo_data.py`: synthetic demo CSV generator.

## Coverage notes
Generated `frontend/dist`, `.venv`, `.pytest_cache`, and dependency/build caches were identified but not deeply audited. No project-level `.env` was identified in the root listing; only `.env.example` and `frontend/.env.example` are present.
