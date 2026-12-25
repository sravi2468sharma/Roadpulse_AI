# RoadPulse AI - Deployment Analysis

## Confirmed local run
Backend:
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Frontend:
```powershell
cd frontend
npm install
npm run dev
```

Frontend default API base is `http://localhost:8000` or `VITE_API_URL`.

## Supported package scripts
- `npm run dev`
- `npm run build`
- `npm run preview`

## Pipeline commands from README
- `python -m backend.data_pipeline.process_data`
- `python -m backend.data_pipeline.inspect_data`
- `python -m backend.data_pipeline.download_data`

Standalone ML:
- No README command is given. Based on module structure, `python -m backend.ml.train` is supported source, not documented by README.

Tests:
- `pytest tests/test_mvp.py` is supported from dependencies/source, but no pytest configuration or coverage command observed.

## Official data
README expects `data/raw/morth_accidents.csv` manually or configured data.gov downloads. DataService also recognizes any raw CSV and pending processing.

## Deployment not configured
No Dockerfile, docker-compose, Kubernetes, Terraform, CI workflow, hosting manifest or production WSGI/process configuration observed.
`frontend/dist` exists and indicates at least one build has been made, but build/deployment provenance is not documented.

## Gaps
- No reverse proxy/static frontend serving configuration.
- No production environment template for backend beyond `.env.example`.
- No migrations/database setup in startup.
- No health/readiness deployment probe beyond application `/health`.
- No monitoring/APM/log aggregation configuration.
- No scaling/background-job configuration.
