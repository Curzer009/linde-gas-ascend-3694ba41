# Project architecture

- Keep CineAnalyse isolated under `src/features/cine`, `src/components/cine` and `/cine/*` so AGRILINK financial and account flows remain unchanged.
- CineAnalyse is a simulated, session-only workspace; do not present preset recommendations as real video measurements.