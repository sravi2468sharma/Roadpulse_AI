# Road Pulse AI — Complete Data Flow

## Architecture

```mermaid
flowchart LR
  Official[Official CSV/raw] --> Pipeline[Data pipeline]
  Pipeline --> Processed[state_year_summary.csv]
  Processed --> DS[DataService]
  Demo[Demo CSV/upload] --> DS
  DS --> OFF[OfficialService]
  DS --> MVP[MVPService]
  DS --> Risk[RiskEngine]
  DS --> National[NationalService]
  OFF --> API[FastAPI main.py]
  MVP --> API
  Risk --> MVP
  National --> API
  API --> Client[api.ts fetch]
  Client --> React[main.jsx]
  SQL[SQLAlchemy legacy] -. not mounted .-> API
```

## Application startup

```mermaid
sequenceDiagram
  participant App as React App
  participant C as api.ts
  participant F as FastAPI
  participant D as DataService
  participant S as Services
  App->>C: load()
  C->>F: GET /health, dashboard, locations, action-plan, national
  F->>D: mode/get_df/status
  D->>S: official or MVP/National
  S-->>F: data
  F-->>C: JSON
  C-->>App: setState
  App->>C: get selected detail/interventions/prediction
```

## Official startup
1. `DataService.__init__` checks processed data.
2. If `state_year_summary.csv` exists, mode official.
3. Else raw CSV existence → pending processing.
4. Else explicit demo allowed → demo.
5. Else unavailable.

## Official location flow
React selection → `/api/locations/{id}` → `OfficialService.region` → filter State/UT, latest records, risk/trend → JSON → detail state.

## Demo upload flow
File input → browser text preview → multipart POST `/api/data/upload` → fixed upload path → pandas read/column aliases/default/enrich → `upload` mode or demo → frontend refresh.

## Prediction flow

### Official
Annual trend → latest year-over-year change → next count → compare latest-year maximum → normalize 0-100.

### MVP
On first train call, `mvp_service.train` builds/one-hot data and RF or uses current tuple. `prediction` predicts mean for corridor rows and combines normalized severity proxy with risk components. This is not accident probability.

### Standalone disconnected
`train.py` builds 10 corridor/year features and trains standalone RF. `model_service.py` can load a 10-feature RF-style artifact and emit intervals, but `main.py` never imports it.

## Simulation
POST `/api/simulate` → official fixed assumptions or MVP selected interventions → multiplicative reduction formula → JSON label/disclaimer → UI.

## National context
`NationalContext` has API calls but no active page switch reference observed. National processed CSV source exists and `NationalService` is active.

## Disconnected modules
SQLAlchemy models/database and routers do not participate in active request flow.
