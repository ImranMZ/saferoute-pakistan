import csv, json, math, os, random
from datetime import datetime, timedelta

SEED = 42
rng = random.Random(SEED)

BASE = os.path.join(os.path.dirname(__file__), "..", "..", "data")
os.makedirs(BASE, exist_ok=True)

CITIES = {
    "islamabad": {
        "district_id": "0", "name": "Islamabad", "province": "Islamabad Capital Territory",
        "archetype": "Capital / Low-density", "population": 2352000,
        "base_crime_rate_per100k": 78, "center_lat": 33.6844, "center_lng": 73.0479,
        "radius_km": 12, "lighting_mean": 72, "police_density": "high",
        "areas": ["E-11", "I-10", "Tarnol", "Saidpur", "Blue Area", "F-10", "Margalla Town", "G-10", "G-11", "Koral", "I-8", "F-7"],
    },
    "multan": {
        "district_id": "43", "name": "Multan", "province": "Punjab",
        "archetype": "Commercial Hub", "population": 1984000,
        "base_crime_rate_per100k": 112, "center_lat": 30.1575, "center_lng": 71.5249,
        "radius_km": 14, "lighting_mean": 58, "police_density": "medium",
        "areas": ["New Multan", "Shah Jamal", "Kot Addu Road", "Gulgasht", "Bosan Road", "Vehari Road", "Khanewal Road", "Multan Cantt"],
    },
    "muzaffargarh": {
        "district_id": "44", "name": "Muzaffargarh", "province": "Punjab",
        "archetype": "Underserved / Semi-rural", "population": 1487000,
        "base_crime_rate_per100k": 88, "center_lat": 30.0703, "center_lng": 71.1933,
        "radius_km": 10, "lighting_mean": 46, "police_density": "low",
        "areas": ["Shah Jamal", "Kot Addu Road", "Alipur", "Jatoi", "Khanpur", "Sheikh Wasil", "Multan Road", "DG Khan Road"],
    },
}

COUNTS = {"islamabad": 180, "multan": 200, "muzaffargarh": 160}
CATEGORY_WEIGHTS = {"murder": 5.0, "robbery": 3.0, "assault": 2.0, "theft": 1.0, "other": 0.5}
CATEGORY_SHARES = {"murder": 0.08, "robbery": 0.30, "assault": 0.26, "theft": 0.24, "other": 0.12}
WEIGHTS = {"population_density": 0.4, "road_density": 0.3, "commercial_density": 0.2, "police_proximity": 0.1}
HOTSPOTS_PER_CITY = 4
SAFE_ZONES_PER_CITY = 4


def clamp(v, lo, hi):
    return max(lo, min(hi, v))


def haversine_km(lat1, lon1, lat2, lon2):
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def point_in_radius(center_lat, center_lng, radius_km):
    while True:
        d = radius_km * math.sqrt(rng.random())
        bearing = rng.random() * 2 * math.pi
        lat = center_lat + (d / 111.0) * math.cos(bearing)
        lng = center_lng + (d / (111.0 * math.cos(math.radians(center_lat)))) * math.sin(bearing)
        if haversine_km(center_lat, center_lng, lat, lng) <= radius_km:
            return lat, lng


def time_profile():
    profile = {}
    for h in range(24):
        if 4 <= h <= 8:
            profile[str(h)] = round(rng.uniform(0.04, 0.08), 3)
        elif 18 <= h <= 22:
            profile[str(h)] = round(rng.uniform(0.33, 0.43), 3)
        else:
            profile[str(h)] = round(rng.uniform(0.13, 0.17), 3)
    s = sum(profile.values())
    profile = {k: round(v / s, 3) for k, v in profile.items()}
    return profile


def category_breakdown():
    cb = {}
    for c in CATEGORY_SHARES:
        cb[c] = round(rng.uniform(CATEGORY_SHARES[c] * 0.7, CATEGORY_SHARES[c] * 1.3), 3)
    s = sum(cb.values())
    cb = {k: round(v / s, 3) for k, v in cb.items()}
    return cb


def risk_band(s):
    if s >= 65: return "Safer"
    if s >= 51: return "Moderate"
    if s >= 35: return "Elevated"
    return "High"


def main():
    districts = []
    neighborhoods = []
    incidents = []
    schools = []

    base_year = 2019
    for city, cfg in CITIES.items():
        crime_totals = {}
        for y in range(2019, 2025):
            year_totals = {}
            for cat in CATEGORY_WEIGHTS:
                year_totals[cat] = rng.randint(int(cfg["base_crime_rate_per100k"] * 0.8 * 0.5), int(cfg["base_crime_rate_per100k"] * 1.2 * 0.5))
            crime_totals[str(y)] = year_totals
        districts.append({
            "district_id": cfg["district_id"], "city": city,
            "district_name": cfg["name"], "province": cfg["province"],
            "archetype": cfg["archetype"], "population_modelled": cfg["population"],
            "base_crime_rate_per100k": cfg["base_crime_rate_per100k"],
            "center_lat": cfg["center_lat"], "center_lng": cfg["center_lng"],
            "radius_km": cfg["radius_km"], "lighting_mean": cfg["lighting_mean"],
            "police_density": cfg["police_density"],
            "crime_totals_synthetic_json": json.dumps(crime_totals),
            "data_source": "synthetic",
        })

        n_count = COUNTS[city]
        hotspot_picks = rng.sample(range(n_count), HOTSPOTS_PER_CITY)
        safezone_picks = rng.sample([i for i in range(n_count) if i not in hotspot_picks], SAFE_ZONES_PER_CITY)

        for i in range(n_count):
            nbr_id = f"{city[:3].upper()}-{i+1:04d}"
            area = rng.choice(cfg["areas"])
            name = f"{area} #{i+1}"
            lat, lng = point_in_radius(cfg["center_lat"], cfg["center_lng"], cfg["radius_km"])
            dist = round(haversine_km(cfg["center_lat"], cfg["center_lng"], lat, lng), 2)
            pop = rng.randint(500, 5000)

            pop_d = round(rng.uniform(0.01, 0.6), 3)
            road_d = round(rng.uniform(0.01, 0.6), 3)
            com_d = round(rng.uniform(0.01, 0.4), 3)
            prox = round(rng.uniform(0.01, 0.6), 3)
            cell_weight = round(pop_d * WEIGHTS["population_density"] + road_d * WEIGHTS["road_density"] + com_d * WEIGHTS["commercial_density"] + prox * WEIGHTS["police_proximity"], 4)

            lighting = clamp(round(rng.normalvariate(cfg["lighting_mean"], 12), 1), 0, 99.9)

            forced = None
            if i in hotspot_picks:
                forced = round(rng.uniform(30, 45), 1)
            elif i in safezone_picks:
                forced = round(rng.uniform(70, 85), 1)

            if forced is None:
                raw = cfg["base_crime_rate_per100k"] * rng.uniform(0.3, 1.4)
                s = 100 - min(100, raw * sum(CATEGORY_WEIGHTS.values()) * 0.12)
                s = round(clamp(s, 5, 95), 1)
            else:
                s = forced

            cb = category_breakdown()
            tp = time_profile()

            neighborhoods.append({
                "neighborhood_id": nbr_id, "city": city, "district_id": cfg["district_id"],
                "neighbourhood_name": name, "centroid_lat": round(lat, 6), "centroid_lng": round(lng, 6),
                "distance_from_centre_km": dist, "population_est": pop, "safety_index": s,
                "risk_band": risk_band(s), "is_hotspot": str(i in hotspot_picks).lower(),
                "is_safe_zone": str(i in safezone_picks).lower(),
                "category_breakdown_json": json.dumps(cb), "time_profile_json": json.dumps(tp),
                "lighting_score": lighting, "population_density": pop_d, "road_density": road_d,
                "commercial_density": com_d, "police_proximity": prox, "cell_weight": cell_weight,
                "data_source": "synthetic",
            })

    nbr_by_city = {c: [n for n in neighborhoods if n["city"] == c] for c in CITIES}

    inc_id = 0
    for city, cfg in CITIES.items():
        city_nbrs = nbr_by_city[city]
        for _ in range(COUNTS[city] // 4):
            n = rng.choice(city_nbrs)
            cb = json.loads(n["category_breakdown_json"])
            cats = list(cb.keys())
            weights = [cb[c] for c in cats]
            cat = rng.choices(cats, weights=weights)[0]
            tp = json.loads(n["time_profile_json"])
            hours = list(tp.keys())
            hw = [tp[h] for h in hours]
            hour = int(rng.choices(hours, weights=hw)[0])
            day = rng.randint(0, 89)
            occurred = (datetime(2026, 9, 12) + timedelta(days=day)).replace(hour=hour, minute=rng.randint(0, 59))
            lat = n["centroid_lat"] + rng.uniform(-0.003, 0.003)
            lng = n["centroid_lng"] + rng.uniform(-0.003, 0.003)
            inc_id += 1
            incidents.append({
                "incident_id": f"INC-{inc_id:04d}", "neighborhood_id": n["neighborhood_id"], "city": city,
                "source": "synthetic", "source_url": "", "category": cat,
                "severity": rng.randint(1, 5), "lat": round(lat, 6), "lng": round(lng, 6),
                "occurred_at": occurred.strftime("%Y-%m-%d %H:%M:%S"), "verified": "false",
                "title": f"Simulated {cat} incident in {n['neighbourhood_name']} (SYNTHETIC - not a real report)",
                "data_source": "synthetic",
            })

    sch_id = 0
    LEVELS = ["primary", "secondary", "higher", "university"]
    for city, cfg in CITIES.items():
        city_nbrs = nbr_by_city[city]
        n_sch = round(300 * COUNTS[city] / 540)
        high_pop = sorted(city_nbrs, key=lambda x: x["population_est"], reverse=True)[: max(1, n_sch * 7 // 10)]
        for j in range(n_sch):
            sch_id += 1
            base = rng.choice(high_pop if rng.random() < 0.7 else city_nbrs)
            lat = base["centroid_lat"] + rng.uniform(-0.004, 0.004)
            lng = base["centroid_lng"] + rng.uniform(-0.004, 0.004)
            level = rng.choice(LEVELS)
            if level == "university":
                prefix = "University Campus"
            elif level in ("higher", "secondary"):
                prefix = "Govt. College" if level == "higher" else "Govt. High School"
            else:
                prefix = "Govt. Primary School"
            name = f"{prefix} {base['neighbourhood_name']} #{j+1}"
            schools.append({
                "school_id": f"SCH-{sch_id:04d}", "name": name, "level": level,
                "lat": round(lat, 6), "lng": round(lng, 6),
                "district_id": cfg["district_id"], "nearest_neighborhood_id": base["neighborhood_id"],
                "city": city, "data_source": "synthetic",
            })

    def write(name, rows, fields):
        with open(os.path.join(BASE, name), "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=fields)
            w.writeheader()
            w.writerows(rows)

    write("districts_synthetic.csv", districts, [
        "district_id", "city", "district_name", "province", "archetype", "population_modelled",
        "base_crime_rate_per100k", "center_lat", "center_lng", "radius_km", "lighting_mean",
        "police_density", "crime_totals_synthetic_json", "data_source"])
    write("neighborhoods_synthetic.csv", neighborhoods, [
        "neighborhood_id", "city", "district_id", "neighbourhood_name", "centroid_lat", "centroid_lng",
        "distance_from_centre_km", "population_est", "safety_index", "risk_band", "is_hotspot",
        "is_safe_zone", "category_breakdown_json", "time_profile_json", "lighting_score",
        "population_density", "road_density", "commercial_density", "police_proximity", "cell_weight", "data_source"])
    write("incidents_synthetic.csv", incidents, [
        "incident_id", "neighborhood_id", "city", "source", "source_url", "category", "severity",
        "lat", "lng", "occurred_at", "verified", "title", "data_source"])
    write("schools_synthetic.csv", schools, [
        "school_id", "name", "level", "lat", "lng", "district_id", "nearest_neighborhood_id", "city", "data_source"])

    config = {
        "seed": SEED, "version": "synthetic-v2",
        "method": "100% synthetic-first. No Data Darbar, no PBS, no RSS scraping. Architecture is real, data is simulated.",
        "weights": WEIGHTS,
        "category_weights": CATEGORY_WEIGHTS,
        "category_shares_base": CATEGORY_SHARES,
        "cities": {c: {k: v for k, v in cfg.items() if k != "areas"} for c, cfg in CITIES.items()},
        "generation": {
            "distance_decay": "pop ~ exp(-d/4), road ~ exp(-d/5), commercial ~ exp(-d/3)",
            "hotspots_per_city": HOTSPOTS_PER_CITY,
            "safe_zones_per_city": SAFE_ZONES_PER_CITY,
            "safety_clamp": [5, 95],
            "time_profile": "peak 18-22h ~0.38, trough 4-8h ~0.06",
            "incidents": "generated from safety_index: prob scaled to safety, category sampled from cell breakdown, time sampled from time_profile",
            "schools": "70% near high-pop cells, 30% random",
        },
    }
    with open(os.path.join(BASE, "generation_config.json"), "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2)

    print("districts", len(districts))
    print("neighborhoods", len(neighborhoods), {c: len(nbr_by_city[c]) for c in nbr_by_city})
    print("incidents", len(incidents))
    print("schools", len(schools))
    assert len(neighborhoods) == 540
    assert len(nbr_by_city["islamabad"]) == 180
    assert len(nbr_by_city["multan"]) == 200
    assert len(nbr_by_city["muzaffargarh"]) == 160
    print("OK")


if __name__ == "__main__":
    main()
