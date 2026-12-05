"""RoadLens AI — Pydantic Request/Response Schemas & Deterministic Feature Builder.

Shared contract between the Phase 1 Colab artifact exports and the Phase 2 FastAPI service.
Zero training-serving skew: feature transformations match Section 9.1 of
`notebooks/RoadLens_AI_Phase1_ML_Pipeline.ipynb` identically.
"""

from datetime import datetime
from typing import Dict, List, Literal, Optional
import math

from pydantic import BaseModel, Field


WeatherGroupType = Literal[
    "Clear",
    "Cloudy",
    "Rain",
    "Heavy_Rain",
    "Snow_Ice",
    "Fog_Haze",
    "Thunderstorm_Severe",
    "Windy",
    "Other",
    "Unknown",
]

TimezoneType = Literal[
    "US/Eastern",
    "US/Central",
    "US/Mountain",
    "US/Pacific",
]

SunriseSunsetType = Literal["Day", "Night"]


class AccidentPredictionInput(BaseModel):
    start_time: datetime = Field(
        ...,
        description="Incident report timestamp (ISO 8601). Used strictly for pre-event temporal features.",
    )
    start_lat: float = Field(..., ge=24.0, le=50.0, description="Latitude in contiguous US")
    start_lng: float = Field(..., ge=-126.0, le=-66.0, description="Longitude in contiguous US")
    state: str = Field(..., min_length=2, max_length=2, description="Two-letter US state code")
    timezone: TimezoneType = Field(default="US/Eastern")

    temperature_f: float = Field(..., ge=-60.0, le=135.0)
    humidity_pct: float = Field(..., ge=0.0, le=100.0)
    pressure_in: float = Field(..., ge=24.0, le=32.0)
    visibility_mi: float = Field(..., ge=0.0, le=100.0)
    wind_direction: str = Field(default="Calm", max_length=16)
    wind_speed_mph: float = Field(..., ge=0.0, le=150.0)
    precipitation_in: float = Field(..., ge=0.0, le=20.0)
    weather_group: WeatherGroupType = Field(default="Clear")
    sunrise_sunset: SunriseSunsetType = Field(default="Day")

    # Roadway / POI infrastructure boolean flags
    amenity: bool = False
    bump: bool = False
    crossing: bool = False
    give_way: bool = False
    junction: bool = False
    no_exit: bool = False
    railway: bool = False
    roundabout: bool = False
    station: bool = False
    stop: bool = False
    traffic_calming: bool = False
    traffic_signal: bool = False


class PredictionResponse(BaseModel):
    predicted_severity: int = Field(..., ge=1, le=4)
    severity_label: str
    severity_description: str
    scores_calibrated: bool = False
    score_label: str = "Uncalibrated Model Confidence Score"
    confidence_scores: Dict[str, float]
    inference_latency_ms: float
    model_name: str


class FeatureContribution(BaseModel):
    feature: str
    feature_value: Optional[str] = None
    shap_value: float
    direction: Literal["increases_score", "decreases_score"]


class ExplainResponse(BaseModel):
    prediction: PredictionResponse
    base_value: float
    contributions: List[FeatureContribution]
    human_readable_summary: str


class WhatIfRequest(BaseModel):
    scenario_a: AccidentPredictionInput
    scenario_b: AccidentPredictionInput


class WhatIfResponse(BaseModel):
    scenario_a_result: ExplainResponse
    scenario_b_result: ExplainResponse
    score_deltas: Dict[str, float]
    predicted_class_changed: bool
    causal_disclaimer: str = (
        "These outputs are model-based hypothetical scenario comparisons and do not "
        "constitute proof of causal relationships."
    )


def build_model_feature_dict(payload: AccidentPredictionInput) -> Dict[str, object]:
    """Expand 26 raw API inputs into the exact 38-feature schema used by best_pipeline.joblib."""
    dt = payload.start_time
    month = dt.month
    day = dt.day
    hour = dt.hour
    dow = dt.weekday()  # Monday=0 .. Sunday=6
    is_weekend = 1 if dow >= 5 else 0
    is_rush_hour = 1 if (is_weekend == 0 and hour in (7, 8, 9, 16, 17, 18)) else 0

    hour_sin = math.sin(2.0 * math.pi * hour / 24.0)
    hour_cos = math.cos(2.0 * math.pi * hour / 24.0)
    month_sin = math.sin(2.0 * math.pi * month / 12.0)
    month_cos = math.cos(2.0 * math.pi * month / 12.0)

    low_vis_flag = 1 if payload.visibility_mi < 2.0 else 0
    has_precip = 1 if payload.precipitation_in > 0.0 else 0

    road_complexity = (
        int(payload.junction)
        + int(payload.crossing)
        + int(payload.traffic_signal)
        + int(payload.stop)
        + int(payload.railway)
        + int(payload.roundabout)
        + int(payload.bump)
    )

    return {
        "Start_Lat": payload.start_lat,
        "Start_Lng": payload.start_lng,
        "Temperature(F)": payload.temperature_f,
        "Humidity(%)": payload.humidity_pct,
        "Pressure(in)": payload.pressure_in,
        "Visibility(mi)": payload.visibility_mi,
        "Wind_Speed(mph)": payload.wind_speed_mph,
        "Precipitation(in)": payload.precipitation_in,
        "Month": month,
        "Day": day,
        "Hour": hour,
        "DayOfWeek": dow,
        "Is_Weekend": is_weekend,
        "Is_Rush_Hour": is_rush_hour,
        "Hour_Sin": hour_sin,
        "Hour_Cos": hour_cos,
        "Month_Sin": month_sin,
        "Month_Cos": month_cos,
        "Low_Visibility_Flag": low_vis_flag,
        "Has_Precipitation": has_precip,
        "Road_Complexity_Count": road_complexity,
        "Amenity": int(payload.amenity),
        "Bump": int(payload.bump),
        "Crossing": int(payload.crossing),
        "Give_Way": int(payload.give_way),
        "Junction": int(payload.junction),
        "No_Exit": int(payload.no_exit),
        "Railway": int(payload.railway),
        "Roundabout": int(payload.roundabout),
        "Station": int(payload.station),
        "Stop": int(payload.stop),
        "Traffic_Calming": int(payload.traffic_calming),
        "Traffic_Signal": int(payload.traffic_signal),
        "State": payload.state.upper(),
        "Timezone": payload.timezone,
        "Wind_Direction": payload.wind_direction,
        "Weather_Group": payload.weather_group,
        "Sunrise_Sunset": payload.sunrise_sunset,
    }
