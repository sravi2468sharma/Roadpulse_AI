# RoadPulse AI - Feature Inventory

| Feature | Status | Evidence |
|---|---|---|
| Official CSV startup | Partially/fully implemented depending files | `data_service.py`, `process_data.py`, processed data |
| Health/data status | Implemented | `backend/main.py` |
| State/UT official overview | Implemented | `official_service.py`, React overview |
| State/UT risk ranking | Implemented | `official_service.summary/regions` |
| Coordinates map | Demo/user only/source-dependent | frontend falls back to table if no coordinates |
| Annual trend | Implemented official | `official_service.prediction/region`; frontend annual charts |
| Hourly/monthly official detail | Not available by source | temporal returns empty and explanatory message |
| Cause official detail | Source-dependent/unavailable | processor supports cause analysis; State official cause may be absent |
| Vulnerability official detail | Source-dependent/NCRB national supporting context | national/national processed files |
| Demo/user corridor risk | Implemented | `risk_service.py` |
| Demo/user RF severity proxy | Implemented but prototype/fragile | `mvp_service.py` |
| Standalone corridor RF | Implemented source; disconnected active app | `backend/ml/train.py`, `model_service.py` |
| Intervention recommendation | Implemented differently by mode | official hard-coded three; MVP factor matching |
| What-if simulator | Implemented scenario estimates | `main.py::simulate`, frontend |
| Action plan | Implemented | official/MVP plan generation |
| CSV upload | Implemented | upload route/data service |
| National causes/vulnerability | Implemented if processed files exist | `national_service.py` |
| SQL incident/reports API | Source implemented, route disconnected | `backend/routers/*`, `main.py` |
| Authentication/authorization | Not implemented in active app | no auth dependencies/routes/models |
| Tests | Limited | `tests/test_mvp.py` |
| CI/CD/deployment | Not configured observed | no workflows/Docker/deployment manifests |

## Disconnected/incomplete areas
- Recharts declared but not used in observed source.
- `getRiskMap`, cause/vulnerability/temporal and model-metrics frontend API exports are not necessarily exercised.
- SQLAlchemy and old router modules are not mounted.
- `frontend/src/main.jsx::Overview` contains national context code? It receives props and NationalContext separately—actual national context in app is separate component not in page mapping. `NationalContext` is defined but not rendered in active JSX.
- `schemas` is empty package.
- No explicit routes for register/login/logout.
