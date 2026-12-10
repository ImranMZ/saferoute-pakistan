# SaferPath Pakistan
Synthetic Demo Data. Not real FIR data.

## Setup
npm install
cp .env.example .env.local
npm run dev

## Regenerate synthetic data
python apps/etl/generate_synthetic.py (seed 42)

## Env vars
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_MAPBOX_TOKEN
SUPABASE_URL, SUPABASE_SERVICE_KEY (ETL)
