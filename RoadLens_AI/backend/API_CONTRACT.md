# RoadLens AI — FastAPI Backend Integration Contract (Phase 2 Blueprint)

> **Phase 1 Status:** Contract & Pydantic schemas defined. Actual FastAPI server execution begins in **Phase 2** once `best_pipeline.joblib` and the 11 JSON evaluation artifacts have been generated in Google Colab and placed under `RoadLens_AI/artifacts/`.

---

## 1. Design Principles & Training–Serving Parity

1. **Zero Training–Serving Skew:** The backend loads the exact serialized `best_pipeline.joblib` exported by `RoadLens_AI_Phase1_ML_Pipeline.ipynb` (`ColumnTransformer` + fitted champion classifier).
2. **Deterministic Feature Expansion:** Raw user inputs (26 intuitive fields from the React UI) are deterministically expanded into the exact **38 model features** (`33` numeric/binary + `5` categorical) expected by `feature_schema.json` using the shared `build_model_feature_frame()` helper in `backend/schemas.py`.
3. **Honest Score Labeling:** Unless calibrated and validated, model `predict_proba` outputs are explicitly returned under `confidence_scores` with `scores_calibrated: false` and `score_label: "Uncalibrated Model Confidence Score"`.
4. **No Fake Fallback Data:** If required `.joblib` or `.json` artifacts are missing, `/api/health` reports `status: "degraded"` and prediction/metrics endpoints return `HTTP 503 Service Unavailable` with clear diagnostic instructions.

---

## 2. Canonical Raw Input Payload (`AccidentPredictionInput`)

These 26 user-controllable fields map cleanly to the **Live Prediction Studio** (Part 17) and expand deterministically to the 38 model columns:

| Field | Type | Constraints / Allowed Values | Maps / Expands To |
|---|---|---|---|
| `start_time` | `datetime` (ISO 8601) | e.g. `"2022-11-14T17:30:00"` | `Month`, `Day`, `Hour`, `DayOfWeek`, `Is_Weekend`, `Is_Rush_Hour`, `Hour_Sin`, `Hour_Cos`, `Month_Sin`, `Month_Cos` |
| `start_lat` | `float` | `[24.0, 50.0]` | `Start_Lat` |
| `start_lng` | `float` | `[-126.0, -66.0]` | `Start_Lng` |
| `state` | `str` | 2-letter US state code (49 contiguous states) | `State` |
| `timezone` | `str` | `US/Eastern`, `US/Central`, `US/Mountain`, `US/Pacific` | `Timezone` |
| `temperature_f` | `float` | `[-60.0, 135.0]` | `Temperature(F)` |
| `humidity_pct` | `float` | `[0.0, 100.0]` | `Humidity(%)` |
| `pressure_in` | `float` | `[24.0, 32.0]` | `Pressure(in)` |
| `visibility_mi` | `float` | `[0.0, 100.0]` | `Visibility(mi)`, `Low_Visibility_Flag` |
| `wind_direction` | `str` | `Calm`, `Variable`, `N`, `NNE`, `NE`, `ENE`, `E`, `ESE`, `SE`, `SSE`, `S`, `SSW`, `SW`, `WSW`, `W`, `WNW`, `NW`, `NNW` | `Wind_Direction` |
| `wind_speed_mph` | `float` | `[0.0, 150.0]` | `Wind_Speed(mph)` |
| `precipitation_in` | `float` | `[0.0, 20.0]` | `Precipitation(in)`, `Has_Precipitation` |
| `weather_group` | `str` | `Clear`, `Cloudy`, `Rain`, `Heavy_Rain`, `Snow_Ice`, `Fog_Haze`, `Thunderstorm_Severe`, `Windy`, `Other`, `Unknown` | `Weather_Group` |
| `sunrise_sunset` | `str` | `Day`, `Night` | `Sunrise_Sunset` |
| `amenity` .. `traffic_signal` | `bool` (12 flags) | `false` / `true` | `Amenity`, `Bump`, `Crossing`, `Give_Way`, `Junction`, `No_Exit`, `Railway`, `Roundabout`, `Station`, `Stop`, `Traffic_Calming`, `Traffic_Signal`, `Road_Complexity_Count` |

---

## 3. REST Endpoint Specifications

### `GET /api/health`
Verifies backend liveness and presence of all 12 serialized Colab artifacts.
- **200 Response:**
```json
{
  "status": "ok",
  "model_loaded": true,
  "champion_model": "LightGBM_Tuned",
  "artifacts_verified": 12,
  "missing_artifacts": []
}
```

### `GET /api/model-info`
Returns contents of `best_model_metadata.json`, `target_class_mapping.json`, `feature_schema.json`, and `training_config.json`.

### `GET /api/metrics`
Returns contents of `final_evaluation_metrics.json`, `confusion_matrix_data.json`, and `dataset_statistics.json`.

### `GET /api/eda-summary`
Returns contents of `eda_summary.json` (severity distribution, yearly/monthly/hourly volumes, top states, weather groups, VIF table).

### `GET /api/model-comparison`
Returns contents of `model_comparison_metrics.json` (all 6 baseline/tuned validation runs, ablation results, and temporal CV logs).

### `POST /api/predict`
Runs real inference through `best_pipeline.joblib`. Supports debounced live updates from the React **Live Prediction Studio**.
- **Request Body:** `AccidentPredictionInput`
- **200 Response:**
```json
{
  "predicted_severity": 2,
  "severity_label": "Moderate Impact",
  "severity_description": "Standard localized traffic delay",
  "scores_calibrated": false,
  "score_label": "Uncalibrated Model Confidence Score",
  "confidence_scores": {
    "1": 0.0214,
    "2": 0.7842,
    "3": 0.1491,
    "4": 0.0453
  },
  "inference_latency_ms": 11.4,
  "model_name": "LightGBM_Tuned"
}
```

### `POST /api/explain`
Runs `POST /api/predict` + local SHAP attribution for the submitted `AccidentPredictionInput` alongside global SHAP rankings from `shap_results.json`.
- **Request Body:** `AccidentPredictionInput`
- **200 Response:** Includes `prediction`, `predicted_class_shap_contributions` (sorted top positive/negative feature contributions pushing the predicted class score up or down), `base_value`, and `human_readable_summary`.

### `POST /api/what-if`
Evaluates two hypothetical scenarios (`scenario_a`, `scenario_b`) side by side for the **AI What-If Scenario Simulator** (Part 19).
- **Request Body:**
```json
{
  "scenario_a": { "...AccidentPredictionInput..." },
  "scenario_b": { "...AccidentPredictionInput..." }
}
```
- **200 Response:**
  - `result_a`: Prediction + top local SHAP factors for Scenario A
  - `result_b`: Prediction + top local SHAP factors for Scenario B
  - `score_deltas`: Per-class score difference (`scenario_b - scenario_a`)
  - `predicted_class_changed`: `boolean`
  - `causal_disclaimer`: `"Model-based hypothetical association comparison only; does not establish causal relationships."`

---

## 4. Error Handling Standard
All 4xx/5xx errors return structured JSON:
```json
{
  "error": "validation_error",
  "message": "visibility_mi must be between 0.0 and 100.0",
  "status_code": 422
}
```
