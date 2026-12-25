# Road Pulse AI — Documentation Discrepancies

All nine prior reports were read in full. The source code takes precedence. “Correct” means consistent with current source; “unsupported” means no source/runtime evidence; “not verified” means the claim may be true but was not established.

## Cross-report discrepancies

| Topic | Prior claim | Verification |
|---|---|---|
| Active datastore | CSV/pandas active; SQL disconnected | Correct |
| Official startup | processed `state_year_summary.csv` loads official | Correct |
| Demo activation | demo only when allowed | Correct |
| SQL routes | disconnected | Correct: `main.py` has no `include_router` |
| Serialized model | “persisted artifact may be stale/overwritten” | Correct as uncertainty, but the artifact was additionally inspected |
| Standalone model | standalone corridor RF and alternate predictor | Correct source; disconnected |
| Recharts | declared unused | Correct from observed source imports |
| NationalContext | disconnected/not referenced | Correct in active render block |
| Settings mismatch | DATABASE_URL/SECRET_KEY/FRONTEND_ORIGIN mismatch | Correct |
| Runtime tests | prior reports did not claim execution | Current pass: 3 tests passed |
| Frontend build | no prior runtime claim | Not run: may rewrite dist |

## Important corrections

1. **Model artifact shape is known.** `backend/ml/road_risk_rf.joblib` is a tuple:
   - `ColumnTransformer`
   - `RandomForestRegressor(n_estimators=120, random_state=42)`
   - feature list `year, month, hour, road_category, cause, vehicle_type, weather, road_condition, lighting_condition, traffic_level`.
   It is not the standalone 10-feature corridor model represented in `backend/ml/train.py`.
2. **RF input shape.** The inspected artifact's model reports 19 transformed inputs and 120 estimators. The MVP code's tuple shape is consistent with `mvp_service.py`.
3. **Metrics JSON likely belongs to standalone corridor RF.** `backend/ml/metrics.json` describes 10 corridor features and 75/25 samples. The `.joblib` tuple is MVP feature columns and cannot be used directly as the standalone one-vector corridor model.
4. **Frontend/installed versions differ from manifest “latest”.** Manifest declarations are latest/unpinned; `npm ls --depth=0` resolved React/DOM 19.3.0, Vite 8.3.0, plugin React 6.1.1, Recharts 3.10.1, Leaflet 1.9.4 and React-Leaflet 5.0.0.
5. **Backend runtime versions differ from declared lower bounds.** Installed .venv versions include FastAPI 0.141.1, pandas 3.0.5, NumPy 2.4.6, scikit-learn 1.9.1 and Pydantic 2.13.5.
6. **Python 3.14.7 is installed in the environment**, despite no `requires-python` or runtime constraint in project files.
7. **Official `NationalContext` may be disconnected.** The component is defined but not referenced in the active page switch.
8. **The prior report's 68 relevant-file count omitted the distinction of docs/reports and is now superseded by the workspace index.**

## Claims that remain unsupported

- External data.gov.in availability and live API response.
- Production deployment target.
- Test coverage percentage.
- Dependency vulnerability status.
- Historical model metrics reproducibility.
- Actual training provenance of serialized artifact.
- Whether existing `frontend/dist` corresponds to current source.

## Missing prior-report detail

- Exact serialized artifact inspection.
- Installed versus declared versions.
- Git recent commits and pre-existing modified file provenance.
- Runtime test execution evidence.
- Component-by-component source audit of `main.jsx`.
- Complete raw/processed CSV profile counts.
- Explicit distinction that some “National supporting context” frontend code is disconnected.

## Documentation quality assessment

The nine reports are generally consistent with major source boundaries and avoid many unsupported claims. Their largest weakness is breadth statements presented without exact runtime verification and lack of serialized-model inspection. They should remain supplementary to source.
