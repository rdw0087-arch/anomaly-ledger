# Operations
Health: GET /api/health. Ingest: `npm run ingest` or POST /api/ingest (x-ingest-secret). Briefs: `npm run brief:daily|weekly`. Logs are structured JSON from scripts. Failures: adapters collect per-source errors without aborting the run; GitHub Actions notify on workflow failure by default.
