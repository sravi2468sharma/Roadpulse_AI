# RoadPulse AI - Database Analysis

## Active datastore
The active application is CSV/dataframe-based. Startup `DataService` selects:
1. `data/processed/state_year_summary.csv` → official.
2. raw official CSV existence → official pending processing.
3. demo only if `ALLOW_DEMO_DATA=true` and demo file exists.
4. unavailable.

Uploads are written to `data/demo_accidents.csv.upload.csv` and loaded in upload mode.

Official processed fields observed include `state`, `year`, `accidents`, `source_file`, `source_name`, `source_url`, `source_year`, `source_granularity`; `fatalities`/`injuries` may be absent depending on source processing.

DataService aliases and defaults cover accidents/fatalities/injuries, state/district/city/road fields, year/month/day/hour, road category/cause/vehicle/user/weather/road/lighting/traffic and coordinates.

## SQLAlchemy source
`backend/models.py` declares:

### `road_incidents`
- `id` integer PK/index
- `title` varchar255 required
- `description` text nullable
- `location` varchar500 required
- `latitude`, `longitude` float required
- `severity` enum low/medium/high/critical default medium
- `status` enum reported/investigating/resolved/closed default reported
- incident/report metadata and timestamps
- one-to-many `analytics`

### `incident_analytics`
- `id` PK/index
- required `incident_id` FK
- risk_score float default 0
- predicted severity enum
- weather/traffic/time/day/factors/recommendations text fields
- timestamps

### `safety_reports`
- report fields/dates/incidents/recommendations/generated metadata/timestamps

## Relationships and constraints
- `RoadIncident.analytics` is one-to-many with delete-orphan.
- Analytics incident FK has no explicit on-delete policy in SQLAlchemy/DB source.
- No migrations or seeds observed.
- No indexes except incident id PK and explicit `index=True` (also PK implied).

## Active database status
- `DATABASE_URL` is referenced by `backend/database.py` but not declared in `backend/config.py`; `.env.example` declares it.
- `database.py::init_db()` is not invoked.
- `backend/main.py` does not include SQL routers or database initialization.
- No database file was listed as active in root. Therefore SQL models should be classified as implemented source modules but disconnected/unverified at runtime.

```mermaid
erDiagram
  ROAD_INCIDENTS ||--o{ INCIDENT_ANALYTICS : has
  ROAD_INCIDENTS {
    int id PK
    string title
    string location
    float latitude
    float longitude
  }
  INCIDENT_ANALYTICS {
    int id PK
    int incident_id FK
    float risk_score
  }
  SAFETY_REPORTS {
    int id PK
    string title
  }
```
