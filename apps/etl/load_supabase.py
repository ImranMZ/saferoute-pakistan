import csv, os, json
from dotenv import load_dotenv
from supabase import create_client

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env.local"))

URL = os.environ.get("SUPABASE_URL")
KEY = os.environ.get("SUPABASE_SERVICE_KEY")
if not KEY:
    raise SystemExit("SERVICE_KEY required")
if not URL:
    raise SystemExit("SUPABASE_URL required")
sb = create_client(URL, KEY)

BASE = os.path.join(os.path.dirname(__file__), "..", "..", "data")

def load(name):
    with open(os.path.join(BASE, name), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

def upsert(table, rows, batch=500):
    for i in range(0, len(rows), batch):
        sb.table(table).upsert(rows[i:i+batch]).execute()

districts = load("districts_synthetic.csv")
neighborhoods = load("neighborhoods_synthetic.csv")
incidents = load("incidents_synthetic.csv")
schools = load("schools_synthetic.csv")

upsert("districts", districts)
upsert("neighborhoods", neighborhoods)
upsert("incidents", incidents)
upsert("schools", schools)

print("districts", len(districts))
print("neighborhoods", len(neighborhoods))
print("incidents", len(incidents))
print("schools", len(schools))
assert len(neighborhoods) == 540, "neighborhood count mismatch"
print("OK")
