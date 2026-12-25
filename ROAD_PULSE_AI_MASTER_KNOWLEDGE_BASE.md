# Road Pulse AI — Master Knowledge Base

This master is the navigation source for the audit. Supporting reports are listed below.

## What it is
Road Pulse AI is a React/Vite frontend and FastAPI/pandas backend for official State/UT road-safety analytics and a separate demo/upload corridor prototype. Its active datastore is CSV/pandas. SQLAlchemy models and legacy incident/report routers are present but disconnected.

## Verified architecture

```mermaid
flowchart LR
  CSV[Official/demo/upload CSV] --> DS[DataService]
  DS --> OFF[OfficialService]
  DS --> MVP[MVP/Risk]
  DS --> NAT[NationalService]
  OFF --> API[FastAPI]
  MVP --> API
  NAT --> API
  API --> Fetch[api.ts]
  Fetch --> UI[React monolith]
```

## Languages
- Python
- JavaScript/JSX
- TypeScript syntax in `api.ts`
- HTML
- CSS
- SQL declarations (SQLAlchemy)

## Frameworks/libraries
- FastAPI, Uvicorn, Pydantic/pydantic-settings
- pandas, NumPy, scikit-learn, joblib
- SQLAlchemy source (inactive)
- React 19.3.0, Vite 8.3.0, plugin-react 6.1.1
- Leaflet 1.9.4/React-Leaflet 5.0.0
- Recharts declared/resolved but not observed used

## Data/modes
- official processed `state_year_summary.csv`
- official pending raw
- explicit demo
- upload
- unavailable

## API
Active routes are in `backend/main.py`: health/status/source/national/dashboard/location/risk/cause/vulnerability/temporal/prediction/interventions/simulate/action-plan/model metrics/upload.

## AI/ML
- Official: deterministic annual trend/historical forecast.
- Official risk: accident maximum-ratio.
- Demo: weighted rule risk.
- Demo MVP: RF severity proxy.
- Standalone: 10-feature corridor RF, disconnected.
- Serialized `.joblib`: MVP `(ColumnTransformer, RandomForestRegressor, features)` tuple.

## External services
- data.gov.in download code
- OpenStreetMap tile URL
- no confirmed weather/routing/cloud/email/SMS/LLM active integration

## Security
No active auth/RBAC. CORS broad/wildcard-capable. Upload and settings weaknesses. SQL legacy disconnected.

## Runtime
Python 3.14.7, Node 24.20.0, npm 11.19.0. 3 tests passed. Frontend build skipped.

## Supporting reports
- [Source Audit](ROAD_PULSE_AI_SOURCE_CODE_AUDIT.md)
- [AI/ML Deep Dive](ROAD_PULSE_AI_COMPLETE_AI_ML_DEEP_DIVE.md)
- [Data Flow](ROAD_PULSE_AI_COMPLETE_DATA_FLOW.md)
- [Runtime Verification](ROAD_PULSE_AI_RUNTIME_VERIFICATION.md)
- [Documentation Discrepancies](ROAD_PULSE_AI_DOCUMENTATION_DISCREPANCIES.md)
- [Dependency Inventory](ROAD_PULSE_AI_DEPENDENCY_AND_TOOL_INVENTORY.md)
- [Implementation Status](ROAD_PULSE_AI_COMPLETE_IMPLEMENTATION_STATUS.md)
- [Final Audit and Gaps](ROAD_PULSE_AI_FINAL_AUDIT_AND_KNOWLEDGE_GAPS.md)
- [Project Index](ROAD_PULSE_AI_PROJECT_INDEX.md)

## Known unknowns
Live external availability, production deployment, database runtime, full CSV profiles, actual model provenance, frontend build/browser behavior and vulnerability status.
