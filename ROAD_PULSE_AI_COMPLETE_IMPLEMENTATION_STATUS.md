# Road Pulse AI — Complete Implementation Status

Status scale:
1. Fully implemented and verified
2. Implemented but not runtime-verified
3. Partially implemented
4. Frontend/UI only
5. Backend only
6. Mock/demo
7. Hardcoded
8. Planned
9. Broken/disconnected
10. Unverified

| Feature | Status | Evidence/reason |
|---|---|---|
| FastAPI entry and health | 2/verified source, health test executed | `main.py`; TestClient test passed |
| Official processed CSV startup | 2/3 | source/data files exist; runtime test did not independently assert official mode |
| Official State/UT risk/ranking | 2 | `official_service.py` |
| Official summary | 2 | `official_service.py::summary` |
| Official annual forecast | 7/partially 2 | deterministic formula, not trained ML |
| Demo/user corridor risk | 2 | `risk_service.py` |
| MVP RF tuple | 2 | `.joblib` tuple inspected; active source is MVP |
| Standalone 10-feature RF | 9/2 source | `train.py/features/model_service.py`, not active app |
| Official interventions | 7 | three hardcoded scenarios in `main.py` |
| MVP intervention ranking | 6/2 | rule/factor matching and prototype assumptions |
| What-if simulator | 6/2 | scenario formula, not validated impact |
| CSV upload | 2/3 | route/source exists; fixed output/schema risks |
| National causes/vulnerability | 2/3 | processed files/source exist; frontend display connection uncertain |
| React Overview/Map/Intelligence/Prediction/etc. | 2 | source present; no browser runtime verification |
| Leaflet map | 2/3 | real map when coordinates; official fallback table |
| Action-plan download/print | 2 | source handlers |
| SQL incident CRUD | 9 | source modules but not mounted |
| SQL analytics/reports CRUD | 9 | source modules but not mounted |
| SQL database startup | 9/5 | source modules; `init_db` not active |
| Authentication | 8 | no active implementation |
| Authorization/RBAC | 8 | no active implementation |
| Docker/deployment | 8 | none observed |
| CI/CD | 8 | none observed |
| Frontend tests | 8 | none observed |
| Backend tests | 1? only limited test | 3 test functions passed |
| External data.gov download | 3/10 runtime | code/source, live API unverified |
| OpenStreetMap tiles | 4/2 source | frontend integration, live network unverified |
| Recharts UI | 4/9 unused | declared, no import observed |

## Notable disconnected features
- `NationalContext` component is defined and can make national API calls but is not in active page switch.
- Legacy SQL routers are not included.
- Standalone `model_service.py` and `train.py` are not imported in active `main.py`.
- Several api.ts exports (risk-map, causes, vulnerability, temporal, metrics) are not demonstrably called in monolith.
- `ROAD_PULSE_AI_FEATURE_INVENTORY.md` prior report should not be read as runtime verification.
