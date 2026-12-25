# RoadPulse AI - API Documentation

The routes below are the active routes declared in `backend/main.py`.

| Method | Route | Purpose | Key parameters/auth |
|---|---|---|---|
| GET | `/` | App/data mode status | None |
| GET | `/health` | Backend/data readiness | None |
| GET | `/api/data/status` | Data status/source counts | None |
| GET | `/api/data/sources` | Source registry/profiles | None |
| GET | `/api/national/causes` | NCRB cause context | None |
| GET | `/api/national/vulnerability` | NCRB transport/vulnerability context | None |
| GET | `/api/dashboard/summary` | Official or demo/user dashboard | None; 503 if analytics data unavailable |
| GET | `/api/locations` | Regions/corridors + filters | Official: state,risk_level; demo: state,district,risk_level,road_category |
| GET | `/api/risk-map` | Map/table payload | None |
| GET | `/api/locations/{location_id}` | Region/corridor detail | Path ID |
| GET | `/api/locations/{location_id}/risk` | Nested risk object | Path ID |
| GET | `/api/locations/{location_id}/causes` | Cause data | Official or demo |
| GET | `/api/locations/{location_id}/vulnerability` | Vulnerable group data | Official or demo |
| GET | `/api/locations/{location_id}/temporal` | Annual/hourly/monthly temporal payload | Official returns annual only |
| GET | `/api/locations/{location_id}/prediction` | Official trend or MVP severity proxy | Path ID |
| GET | `/api/locations/{location_id}/interventions` | Ranked interventions | Path ID |
| POST | `/api/simulate` | Scenario estimate | JSON `{location_id, intervention_ids}`; IDs min 1 |
| GET | `/api/action-plan` | Prioritized plan | None |
| GET | `/api/model/metrics` | Official unavailable or demo MVP training metrics | None |
| POST | `/api/data/upload` | CSV upload | multipart `file`; `.csv` required |

## Response/error behavior
- Analytics requiring data call `require_analytics_data()` and can return 503 with detail containing status/message/required files/instructions.
- Missing locations generally raise 404 `"Location not found"`.
- Invalid upload content/extension raises 400.
- Pydantic validates simulation `location_id` non-empty and `intervention_ids` non-empty.
- No authentication or authorization is present on active routes.
- CORS allows configured origins plus `*`.

## Inactive/disconnected SQL routes
`backend/routers/incidents.py`, `analytics.py`, and `reports.py` declare CRUD endpoints, but `backend/main.py` does not `include_router()` them and no prefix is assigned. They should not be treated as deployed API. Their schemas would conceptually cover:
- incidents CRUD,
- analytics create/list/risk/delete,
- safety reports CRUD.

## Frontend calls
`frontend/src/services/api.ts` wraps these routes and throws a user-facing error based on HTTP status/detail. `getRiskMap`, `getCauses`, `getVulnerability`, `getTemporal`, `getModelMetrics` are exported but not all are necessarily used by `main.jsx`.
