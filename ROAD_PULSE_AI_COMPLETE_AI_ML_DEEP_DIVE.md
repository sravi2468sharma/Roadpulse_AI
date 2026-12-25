# Road Pulse AI — Complete AI/ML Deep Dive

## Implementations

### Official Historical Trend Forecast
Source: `backend/services/official_service.py::prediction`.

- Not trained ML.
- Input: State/UT annual accident totals.
- If `len(trend)>=2`: `next_accidents = latest_accidents + (latest_accidents - previous_accidents)`.
- If insufficient: latest accidents.
- Predicted risk = next/latest accidents divided by latest-year all-State maximum × 100, clipped 0-100.
- Trend labels by latest versus previous.
- No metrics or confidence interval.

### Official deterministic risk
Source: `_risk`.
- Selected State/UT accident sum.
- Comparable latest-year State/UT totals.
- `100 * accidents / max(all State totals, 1)`, clipped.
- Fatality/injury fields are components/exposed but do not drive this score in `_risk`.

### Demo/user weighted risk
Source: `backend/services/risk_service.py::calculate_corridor_risk`.

- severity raw = accidents×1 + injuries×3 + fatalities×5.
- severity score formula = min(35, severity_raw/benchmark×35×1.5), benchmark=max(150, severity_raw×1.1).
- VRU ratio×20.
- hazardous cause ratio×20.
- night ratio×15, where hour≥21 or ≤4.
- trend score≤10 using first/last accident growth `(growth+0.3)*5`, clipped nonnegative and 10.
- final clipped 0-100.
- thresholds 25/50/75.

### Active MVP RF severity proxy
Source: `backend/services/mvp_service.py::train/prediction`.

- Target = accidents + 3×injuries + 5×fatalities.
- Features = year, month, hour, road_category, cause, vehicle_type, weather, road_condition, lighting_condition, traffic_level.
- categorical: road_category, cause, vehicle_type, weather, road_condition, lighting_condition, traffic_level.
- OneHotEncoder(handle_unknown="ignore"), numeric remainder passthrough.
- RF 120 estimators, random_state 42, no explicit depth/min split in this implementation.
- split 25%, random 42 if frame≥8; otherwise train/test arguments are the full dataset (degenerate).
- active artifact is tuple `(transformer, model, features)`.
- prediction mean is normalized by maximum location severity target ×35 then combined with selected risk component scores.

### Standalone corridor RF
Source: `backend/ml/features.py`, `train.py`, `model_service.py`.

- target: `RiskScoreEngine` score.
- 10 features:
  accident_count, fatality_rate, injury_rate, vru_ratio, night_ratio, speed_ratio, bad_surface_ratio, unlit_ratio, weather_hazard_ratio, road_category_code.
- RF 120, max_depth 6, min_samples_split 3, random_state 42.
- split 25 random 42.
- if fewer than 10 samples, numpy noise augmentation plus duplicated X/y.
- build_training_dataset only includes corridor/year slices with at least 3 records.
- metrics JSON describes R2 0.7317, MAE 5.31, RMSE 7.1, 75/25 samples.
- not active in `main.py`.
- `model_service.py` percentile interval uses 10th/90th tree predictions if loaded RF; fallback risk×1.03.

## Serialized model inspection

`backend/ml/road_risk_rf.joblib`:
- exists
- size 40,557,291 bytes
- joblib top-level tuple length 3
- `ColumnTransformer`
- `RandomForestRegressor`
- 10 MVP feature names
- RF n_estimators 120, random_state 42
- RF `n_features_in_=19`
- 120 estimators
- 19 observed transformed output names, consisting of 16 categoricals and year/month/hour in the inspected output
- not compatible by shape with standalone `features.py` 10-vector predictor
- training provenance not recoverable from artifact metadata
- version compatibility unknown; file was modified in Git status

## Model/metrics inconsistencies
- `metrics.json` describes the standalone 10-feature model, not the inspected MVP tuple.
- standalone script writes to the same `.joblib` path as MVP training, but current artifact is MVP tuple.
- standalone `model_service.py` calls `joblib.load` and may receive tuple rather than standalone estimator depending file provenance.
- no model registry or versioning.

## Datasets

Observed:
- official/processed State/UT CSVs
- processed NCRB cause and mode data
- demo CSV and upload CSV
- raw official CSVs

No dataset provenance/record counts for model training are conclusively established from source and artifact. `metrics.json` provides claimed sample counts for standalone model, but reproducibility and actual source dataset are not verified.

## Evaluation
- Standalone metrics JSON: R2 0.7317, MAE 5.31, RMSE 7.1.
- Runtime/actual reproducibility not verified.
- MVP `metrics` runtime may be calculated by `mvp_service.train`.
- No official chronological ML metrics.
- no precision/recall/AUC/confusion matrix relevant to these regression implementations.

## Limitations
- hardcoded/rule and deterministic components are not genuine ML.
- intervention effectiveness is assumed.
- duplicate/noisy augmentation can invalidate sample claims.
- degenerate MVP split for small datasets.
- no provenance/versioning.
- no held-out official chronology.
- no accident probability or causal claim.
