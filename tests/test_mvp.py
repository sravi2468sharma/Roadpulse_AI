import pandas as pd
from fastapi.testclient import TestClient

from backend.data_pipeline.normalize import wide_state_year_to_long
from backend.data_pipeline.validate import validate_frame
from backend.config import Settings
from backend.main import app
from backend.services.risk_service import risk_engine

client = TestClient(app)


def test_health_and_data_status_are_explicit_when_official_data_is_missing():
    health = client.get('/health')
    status = client.get('/api/data/status')
    assert health.status_code == 200
    assert status.status_code == 200
    assert health.json()['status'] in {'ok', 'data_unavailable'}
    if status.json()['mode'] == 'unavailable':
        assert client.get('/api/dashboard/summary').status_code == 503


def test_risk_thresholds():
    assert risk_engine.classify_risk_level(0) == 'Low'
    assert risk_engine.classify_risk_level(25) == 'Medium'
    assert risk_engine.classify_risk_level(50) == 'High'
    assert risk_engine.classify_risk_level(75) == 'Critical'


def test_official_wide_state_table_normalizes_without_inventing_fields():
    source = pd.DataFrame({
        'States/UTs': ['State A', 'State B'],
        'State/UT-Wise Total Number of Road Accidents during 2018': [10, 20],
        'State/UT-Wise Total Number of Road Accidents during 2019': [12, 18],
    })
    normalized = wide_state_year_to_long(source)
    assert set(normalized.columns) == {'state', 'year', 'accidents'}
    assert 'latitude' not in normalized.columns
    assert validate_frame(normalized)['valid']


def test_risk_engine_handles_missing_and_invalid_numeric_values():
    frame = pd.DataFrame({
        'accidents': [-2, None],
        'fatalities': [None, -1],
        'injuries': [None, 'invalid'],
        'vehicle_type': ['Unknown', 'Unknown'],
        'road_user_type': ['Unknown', 'Unknown'],
        'cause': ['Unknown', 'Unknown'],
        'hour': [None, 99],
        'year': [2023, 2023],
    })
    result = risk_engine.calculate_corridor_risk('test-location', frame)
    assert 0 <= result['risk_score'] <= 100
    assert result['risk_level'] in {'Low', 'Medium', 'High', 'Critical'}


def test_official_scenario_returns_explanatory_risk_fields():
    status = client.get('/api/data/status').json()
    if status.get('mode') != 'official':
        return
    locations = client.get('/api/locations').json()
    assert locations
    location_id = locations[0]['id']
    response = client.post('/api/simulate', json={'location_id': location_id, 'intervention_ids': ['official_audit']})
    assert response.status_code == 200
    payload = response.json()
    assert payload['original_risk_score'] == payload['current_risk']
    assert payload['improved_risk_score'] <= payload['original_risk_score']
    assert payload['risk_score_difference'] >= 0
    assert payload['estimated_accident_impact'] is None
    assert 'No intervention outcome dataset' in payload['limitations']


def test_official_scenario_rejects_unknown_intervention():
    status = client.get('/api/data/status').json()
    if status.get('mode') != 'official':
        return
    locations = client.get('/api/locations').json()
    if not locations:
        return
    response = client.post('/api/simulate', json={'location_id': locations[0]['id'], 'intervention_ids': ['unknown']})
    assert response.status_code == 400


def test_demo_locations_expose_only_valid_coordinates():
    from backend.services.data_service import data_service
    from backend.services.mvp_service import mvp_service

    data_service.load_data('data/demo_accidents.csv', is_upload=False)
    locations = mvp_service.locations()
    mappable = [item for item in locations if item['latitude'] is not None and item['longitude'] is not None]
    assert mappable
    assert all(-90 <= item['latitude'] <= 90 for item in mappable)
    assert all(-180 <= item['longitude'] <= 180 for item in mappable)


def test_missing_coordinates_are_not_invented():
    from backend.services.data_service import data_service

    frame = pd.DataFrame({
        'road_name': ['Missing Coordinates'],
        'road_segment': ['Segment'],
        'accidents': [1],
    })
    cleaned = data_service._clean_and_enrich(frame)
    assert pd.isna(cleaned['latitude'].iloc[0])
    assert pd.isna(cleaned['longitude'].iloc[0])


def test_cors_allows_configured_frontend_and_rejects_other_origins():
    allowed = client.options(
        '/health',
        headers={
            'Origin': 'http://localhost:5173',
            'Access-Control-Request-Method': 'GET',
        },
    )
    denied = client.options(
        '/health',
        headers={
            'Origin': 'https://unapproved.example',
            'Access-Control-Request-Method': 'GET',
        },
    )

    assert allowed.status_code == 200
    assert allowed.headers['access-control-allow-origin'] == 'http://localhost:5173'
    assert denied.status_code == 400
    assert 'access-control-allow-origin' not in denied.headers


def test_production_frontend_origin_is_retained_when_allowed_origins_are_overridden():
    configured = Settings(ALLOWED_ORIGINS=['https://admin.example'])
    assert configured.cors_allowed_origins == [
        'https://admin.example',
        'https://roadpulse-ai-nine.vercel.app',
    ]

    allowed = client.options(
        '/health',
        headers={
            'Origin': 'https://roadpulse-ai-nine.vercel.app',
            'Access-Control-Request-Method': 'GET',
        },
    )
    assert allowed.status_code == 200
    assert allowed.headers['access-control-allow-origin'] == 'https://roadpulse-ai-nine.vercel.app'
