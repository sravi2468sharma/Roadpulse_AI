# RoadPulse AI - Complete Technical Documentation

## 1. Executive Summary
RoadPulse AI is a React/Vite frontend and FastAPI/pandas backend for exploring road-safety data. Its primary implemented path is official State/UT CSV analytics: startup loads `data/processed/state_year_summary.csv`, derives State/UT risk from accident totals, exposes annual trend forecasts, and presents State/UT tables rather than invented coordinates or road-level records. A separate demo/user-data path provides corridor-level synthetic/uploaded records, a weighted risk formula, RandomForest severity proxy and scenario simulator.

The repository contains substantial legacy/parallel SQLAlchemy incident/report modules and standalone ML code, but they are not mounted or used by the active FastAPI application. The SQL database is therefore not the active datastore. The repository is a local analytical prototype rather than a deployment-ready multi-service system.

## 2. Project Overview/Objectives
The README defines “Predict. Explain. Prevent. Prioritize.” and aims to analyze official Indian accident data without inventing unsupported geography/time/cause fields. Active source evidence supports official State/UT analytics and demo/user corridor planning. It does not support authentication or an implemented incident operations backend in the running app.

## 3. Complete Directory Structure
See `ROAD_PULSE_AI_PROJECT_STRUCTURE.md`. Important categories:
- backend active app, data pipeline, services, legacy routers/models
- frontend single-page React app
- data raw/processed/metadata/demo
- tests
- scripts
- generated `.venv`, `.pytest_cache`, `frontend/dist`

## 4. Technology Stack
See `ROAD_PULSE_AI_TECH_STACK.md` for full inventory.

## 5. Frontend Architecture
`frontend/src/main.jsx` contains the application shell, pages/components and state. It uses React `useState`, `useEffect`, custom event `roadpulse-select`, window scroll/print and `fetch` wrappers. Navigation is local state, not React Router.

Active pages:
- Overview
- Risk Map/Region Risk Ranking
- Road Intelligence
- Prediction
- Interventions
- What-if Simulator
- Priority Action Plan
- Data Upload
- Model Insights

`NationalContext` is defined but not referenced in the active page render block. `Overview` receives national props but the main app is not clearly rendering that nested national context code.

UI uses custom CSS; React Leaflet only renders a real map when source records have finite coordinates. Official mode uses State/UT table fallback because official records are not assigned coordinates.

## 6. Backend Architecture
`backend/main.py` is the only active application entry. It creates FastAPI, CORS middleware and routes directly. Services are imported at module load:
- `data_service`
- `mvp_service`
- `official_service`
- `national_service`

Startup data selection is in `DataService.__init__`.

There are no controllers/middleware folders beyond CORS and no service dependency injection framework. SQL routers are disconnected.

## 7. Application Architecture

```mermaid
flowchart LR
  CSV[Official/demo/upload CSV] --> DS[DataService]
  DS --> OFF[OfficialService]
  DS --> MVP[MVPService/RiskEngine]
  DS --> NAT[NationalService]
  OFF --> API[FastAPI main.py]
  MVP --> API
  NAT --> API
  API --> FETCH[api.ts]
  FETCH --> React[main.jsx]
  LEGACY[SQLAlchemy routers/models] -. not mounted .-> API
```

Official startup: DataService prioritizes processed `state_year_summary.csv`; raw exists but processed absent → `official_pending_processing`; demo only explicit; otherwise unavailable.

## 8. Database Architecture
Active: CSV/pandas/JSON. SQLAlchemy source: incidents, analytics and reports, but disconnected. See `ROAD_PULSE_AI_DATABASE_ANALYSIS.md`.

## 9. AI/ML Architecture
See `ROAD_PULSE_AI_AI_ML_ANALYSIS.md`. Official mode is deterministic forecast; demo/user mode has rule risk and MVP RF severity proxy; standalone corridor RF is disconnected.

## 10. API Documentation
See `ROAD_PULSE_AI_API_DOCUMENTATION.md` for routes and response behavior.

Representative flows:
- dashboard calls official summary or MVP summary based on data mode.
- location calls official region or MVP location.
- prediction official trend or MVP RF/prototype.
- simulate official fixed assumptions or MVP selected intervention estimates.

## 11. Complete Frontend Component Inventory
Exact functions/components in `frontend/src/main.jsx`:
`Bars`, `RiskBadge`, `MapCenter`, `Overview`, `RiskMap`, `NationalContext`, `Intelligence`, `Prediction`, `Interventions`, `Simulator`, `ActionPlan`, `UploadPage`, `Model`, `Empty`, `App`.

The file is monolithic: components, navigation, state and most API orchestration are colocated. State variables include page/summary/locations/selected/detail/prediction/interventions/plan/national causes/national vulnerability/health/simulation/error/search and component-local filters/checks/file preview.

No route, prop framework or external state library observed.

## 12. Complete Backend File Inventory
- `main.py`: active routes.
- `config.py`: settings.
- `database.py`: SQLAlchemy session/engine.
- `models.py`: SQL models.
- `routers/*`: disconnected CRUD modules.
- `services/*`: active analytics/domain.
- `data_pipeline/*`: source/download/process/validate.
- `ml/*`: training/loading/prediction.

## 13. External Integrations
- data.gov.in API via `download_data.py`, configured API key/resources.
- OpenStreetMap tiles via React Leaflet.
- No confirmed weather/traffic/routing/cloud/SMS/email/LLM integration.

## 14. Authentication/Security
See `ROAD_PULSE_AI_SECURITY_AUDIT.md`. Active app has no auth. CORS includes wildcard. Upload and settings concerns remain.

## 15. Configuration and Environment
Root `.env.example` names:
- `APP_NAME` (matches Pydantic setting), `DATABASE_URL`, `SECRET_KEY`, `FRONTEND_ORIGIN`, `ALLOW_DEMO_DATA`, `DATA_GOV_API_KEY`, `DATA_GOV_RESOURCE_*`.
Backend `config.py` declares no `DATABASE_URL`, `SECRET_KEY`, or `FRONTEND_ORIGIN`; Pydantic extra allow may accept environment extras but database.py references `settings.DATABASE_URL` and could fail if absent/undeclared.
Frontend `VITE_API_URL`.
Pydantic settings read `.env`; no actual `.env` observed.

## 16. Dependency Inventory
Backend: FastAPI, Uvicorn, pandas, NumPy, scikit-learn, joblib, SQLAlchemy, Pydantic, pydantic-settings, dotenv, multipart, pytest, HTTPX.

Frontend: React, React DOM, Vite, plugin React, Leaflet, React Leaflet, Recharts (declared, not observed used). npm manifests use `latest` for several dependencies, reducing reproducibility despite lock file.

## 17. Feature-by-Feature Implementation
See `ROAD_PULSE_AI_FEATURE_INVENTORY.md`.

## 18. Data Flow

### Open app
App mount -> `load()` -> health/dashboard/locations/action plan/national calls -> set state -> first location selected -> detail/interventions/prediction calls.

### Select region/corridor
Map/table/search/action dispatch/`setSelected` -> effect -> three calls -> UI pages.

### Upload
File input -> browser preview -> POST multipart -> fixed upload CSV -> DataService normalizes/defaults -> frontend refresh calls.

### AI prediction
Official: region annual trend -> next count/trend -> normalized risk.
Demo: `MVPService.prediction` -> ensure train -> RF/proxy -> frontend.

### Scenario
Choose intervention IDs -> POST -> official fixed assumptions or MVP matched effectiveness -> backend returns estimate -> frontend result.

### Logout/register
Not implemented.

## 19. Business Logic
- Official risk: accident burden normalized by maximum State/UT; levels.
- Demo risk: weighted formula.
- Official trend: linear year-over-year change.
- MVP: severity proxy RF and component combination.
- Interventions: hard-coded official assumptions or MVP factor matching.
- Action plan: official rank by regions or MVP location list.

## 20. Testing and Quality
`tests/test_mvp.py` tests:
- health/status behavior
- risk thresholds
- wide official table normalization and validation

No frontend test, API integration suite, model evaluation test or coverage configuration observed. No claim of coverage should be made.

Potential bugs/risks:
- Settings/database mismatch.
- DataService official path only checks `state_year_summary.csv`, while README/manual expected may differ.
- `mvp_service.train()` writes relative `backend/ml/road_risk_rf.joblib`, possibly working-directory dependent.
- `mvp_service.prediction` uses `R^2`/metrics and group max; can fail on edge datasets.
- `NationalContext` appears disconnected.
- legacy routers/models not mounted.
- `main.py` uses nested route `/api/locations/{location_id}` and `/api/locations/{location_id}/risk`; FastAPI route matching should remain generally okay.

## 21. Deployment and DevOps
See `ROAD_PULSE_AI_DEPLOYMENT_ANALYSIS.md`. No Docker/CI/deployment manifests observed.

## 22. Execution Instructions
Backend:
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
python -m backend.data_pipeline.process_data
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```
Frontend:
```powershell
cd frontend
npm install
npm run dev
npm run build
npm run preview
```
Tests:
```powershell
pytest tests\test_mvp.py
```
Official/manual pipeline commands are README-supported. Standalone training source module is `python -m backend.ml.train`, although not README-documented.

## 23. Known Issues/Limitations
- Official source granularity can omit causes, user types, coordinates and temporal resolution.
- Demo synthetic data must not be presented as official.
- SQL modules disconnected.
- No deployment or auth.
- Limited tests.
- Model artifacts/metrics may not correspond because multiple implementations/paths exist.
- No migration or persistent SQL database in active flow.

## 24. Improvement Recommendations
Critical:
1. Resolve settings/database startup mismatch.
2. Define/secure authentication if restricted actions or incident APIs are intended.
3. Enforce upload limits and persistence safety.

High:
1. Mount and migrate SQL modules or remove legacy code.
2. Add route/API tests and model validation tests.
3. Pin dependencies and perform security audit.
4. Add explicit official/demo provenance and artifact provenance.

Medium:
1. Split monolithic frontend.
2. Align standalone and active ML implementations.
3. Add data schema contracts and migrations.
4. Add CI/build/deployment configuration.

Low:
1. Remove unused Recharts/dead exports or adopt them.
2. Improve loading/error/national-context UX.
3. Expand docs/glossary.

## 25. Important File Reference Index
- `backend/main.py`: active API
- `backend/config.py`: settings
- `backend/services/data_service.py`: data modes/CSV
- `backend/services/official_service.py`: official analytics
- `backend/services/mvp_service.py`: demo ML/risk
- `backend/services/risk_service.py`: demo risk
- `backend/ml/train.py`: standalone RF
- `backend/ml/model_service.py`: alternate predictor
- `frontend/src/main.jsx`: UI
- `frontend/src/services/api.ts`: API client
- `tests/test_mvp.py`: tests

## 26. Technical Glossary
- **Data mode**: official/demo/upload/unavailable/pending.
- **Official mode**: processed government source as State/UT records.
- **Demo mode**: explicit synthetic data.
- **Upload mode**: user CSV loaded as active dataframe.
- **VRU**: vulnerable road user.
- **Severity proxy**: synthetic ML target, not accident probability.
- **Scenario estimate**: assumed intervention impact, not causal guarantee.

## 27. Coverage/Verification Checklist
- [x] Repository structure and relevant source folders
- [x] Active FastAPI entry and routes
- [x] Frontend entry/components/API client
- [x] Data pipeline and source registry
- [x] Official/demo data services
- [x] AI/ML source and artifacts
- [x] SQLAlchemy models/database source
- [x] Disconnected legacy routers
- [x] Tests
- [x] package/config/data metadata
- [x] deployment indicators
- [ ] Runtime package versions (not executed)
- [ ] Live external data.gov API (not queried)
- [ ] Database runtime (not active)
- [ ] Dependency vulnerability status (no audit executed)

Generated dependencies/build artifacts and `.venv` were identified but not deep-inspected, per the audit scope.

## 28. Source Citation Notes
Major findings cite paths/functions above. Because this report was generated without source changes and no runtime test was requested, exact executed behavior and external availability remain unverified where noted.
