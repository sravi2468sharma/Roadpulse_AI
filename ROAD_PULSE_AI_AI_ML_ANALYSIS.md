# RoadPulse AI - AI/ML Analysis

## 1. Official mode
Official State/UT mode is **not genuine trained ML**.

### Historical Trend Forecast
- Source: `backend/services/official_service.py::prediction`.
- Input: annual accident counts for a State/UT.
- If at least two years exist, predicts next count as latest count plus latest year-over-year change.
- Trend label: increasing/decreasing/stable.
- Predicted risk = predicted (or latest) accidents / latest-year maximum across States × 100, clipped to 0-100.
- Model type reported as `Historical Trend Forecast`.
- Metrics are explicitly unavailable. A single source annual count or insufficient history does not receive validated chronological ML.
- Limitations: no causal claims, no accident probability, no road coordinates/hour/month, and no validated accuracy.

## 2. Official risk
Official risk is a deterministic ratio:
- latest/selected State/UT accident burden divided by maximum comparable State/UT total × 100.
- Fatalities/injuries are exposed as components but the displayed score in `_risk` is accident-total-based.
- Level thresholds: Low 0-24.9, Medium 25-49.9, High 50-74.9, Critical 75-100.
- Source: `backend/services/official_service.py`.

## 3. Demo/user mode weighted risk
Source: `backend/services/risk_service.py::calculate_corridor_risk`.

Weights:
- severity/frequency: 35
- VRU exposure: 20
- hazardous causes/conditions: 20
- temporal night: 15
- trend trajectory: 10

Severity is accidents + 3×injuries + 5×fatalities. VRU records are identified from road-user text or vehicle set. Night is 21:00-04:00. Hazard causes are exact lower-case entries in `HIGH_HAZARD_CAUSES`; one should not assume fuzzy matching. Trend uses first/last available annual count.

## 4. Demo/user MVP RandomForest severity proxy
Source: `backend/services/mvp_service.py::train`, `prediction`.
- Target: `accidents + 3*injuries + 5*fatalities`.
- Features: year, month, hour, road_category, cause, vehicle_type, weather, road_condition, lighting_condition, traffic_level.
- ColumnTransformer/OneHotEncoder for categoricals; remainder passthrough.
- `RandomForestRegressor(n_estimators=120, random_state=42)` (no explicit depth/min samples).
- Train/test split 25%/random 42 if at least 8 rows; for fewer rows code uses a degenerate `(x, x, y, y)` split.
- Saves to `backend/ml/road_risk_rf.joblib` on training.
- Prediction mean is normalized against maximum location severity target and combined with a subset of risk component scores. The frontend labels this a prototype severity proxy, not accident probability.

## 5. Standalone corridor RF
Source: `backend/ml/train.py`, `features.py`, `model_service.py`.
- 10 features: accident_count, fatality_rate, injury_rate, VRU ratio, night ratio, speed ratio, bad surface ratio, unlit ratio, weather hazard ratio, road-category code.
- Target: risk engine score.
- Standalone training: 120 trees, max_depth 6, min_samples_split 3, random 42.
- Augments with duplicated/noisy samples if fewer than 10 training rows.
- `backend/ml/metrics.json` reports R² 0.7317, MAE 5.31, RMSE 7.1, 75 training / 25 test samples.
- `model_service.py` loads this artifact and creates 10th/90th percentile ensemble prediction intervals; it is not called by active `main.py`.
- Persisted `road_risk_rf.joblib` cannot be assumed to match standalone metrics because it may have been overwritten or the on-disk artifact may be stale. Git status indicated this binary was modified in the workspace.

## Processing pipeline
### Official
Raw official CSV → source/profile detection → process_data → `state_year_summary.csv` → DataService startup load → official region/risk/trend → API → React.

### Demo/user
CSV upload or demo → alias normalize/default columns → DataFrame → corridor/risk engine or MVP RF training/prediction → API → React.

## Findings and limitations
- No dataset provenance/size is verifiable for the standalone saved model versus demo data.
- No held-out chronological validation is claimed for active official mode.
- The active MVP RF’s smaller dataset handling and degenerate fallback can invalidate metrics.
- Intervention effects are planning assumptions, not validated causal estimates.
- The project contains multiple overlapping models/implementations; active behavior depends on data mode.
