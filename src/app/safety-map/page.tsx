"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import WorkspaceNavigation from "@/components/workspace-navigation";
import AccountStatus from "@/components/account-status";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Category = "road_hazard" | "street_lighting" | "flooding" | "blocked_route" | "open_drain" | "exposed_wiring" | "construction" | "accessibility" | "environmental" | "public_disturbance";
type CityCode = "FSD" | "LHR" | "RWP" | "MUX" | "GUJ" | "SKT" | "BWP" | "SGD";
type SafetyRecord = { id:string; category:Category; title:string; description:string; severity:"low"|"medium"|"high"; city_code:CityCode; city_label:string; fictional_zone:string; latitude:number; longitude:number; sample_date:string; time_window:"morning"|"day"|"evening"|"night"; synthetic:boolean; publication_status:string; verification_status:string; disclaimer:string };
type View = "map" | "journey" | "assistance" | "community";
type PlaceResult = { place_id: number; display_name: string; lat: string; lon: string };

function isSafetyRecord(value: unknown): value is SafetyRecord {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  const categories: Category[] = ["road_hazard", "street_lighting", "flooding", "blocked_route", "open_drain", "exposed_wiring", "construction", "accessibility", "environmental", "public_disturbance"];
  const cityCodes: CityCode[] = ["FSD", "LHR", "RWP", "MUX", "GUJ", "SKT", "BWP", "SGD"];
  const severities = ["low", "medium", "high"];
  const timeWindows = ["morning", "day", "evening", "night"];
  return typeof row.id === "string"
    && typeof row.title === "string"
    && typeof row.description === "string"
    && categories.includes(row.category as Category)
    && cityCodes.includes(row.city_code as CityCode)
    && severities.includes(row.severity as string)
    && timeWindows.includes(row.time_window as string)
    && typeof row.city_label === "string"
    && typeof row.fictional_zone === "string"
    && typeof row.sample_date === "string"
    && typeof row.latitude === "number" && Number.isFinite(row.latitude)
    && typeof row.longitude === "number" && Number.isFinite(row.longitude)
    && row.synthetic === true
    && row.publication_status === "synthetic_only"
    && row.verification_status === "not_applicable_synthetic"
    && row.disclaimer === "SYNTHETIC DATA — NOT A REAL HAZARD, REPORT, OR INCIDENT LOCATION";
}

const cities: {code:CityCode;label:string;center:[number,number]}[] = [
  {code:"FSD",label:"Faisalabad",center:[73.0748,31.4181]},{code:"LHR",label:"Lahore",center:[74.3587,31.5204]},
  {code:"RWP",label:"Rawalpindi",center:[73.0169,33.5651]},{code:"MUX",label:"Multan",center:[71.5249,30.1575]},
  {code:"GUJ",label:"Gujranwala",center:[74.1945,32.1877]},{code:"SKT",label:"Sialkot",center:[74.5229,32.4945]},
  {code:"BWP",label:"Bahawalpur",center:[71.6836,29.3956]},{code:"SGD",label:"Sargodha",center:[72.6711,32.0836]}
];
const categoryLabels:Record<Category,string> = {road_hazard:"Road hazards",street_lighting:"Street lighting",flooding:"Flooding",blocked_route:"Blocked routes",open_drain:"Open drains",exposed_wiring:"Exposed wiring",construction:"Construction",accessibility:"Accessibility",environmental:"Environmental",public_disturbance:"Public disturbance"};
const viewLabels:Record<View,string> = {map:"Safety map",journey:"Journey",assistance:"Assistance",community:"Community"};
const DEFAULT_CITY:CityCode="FSD";

export default function SafetyMapPage(){
  const [city,setCity]=useState<CityCode>(DEFAULT_CITY);
  const [view,setView]=useState<View>("map");
  const [category,setCategory]=useState<Category|"all">("all");
  const [severity,setSeverity]=useState<"all"|"low"|"medium"|"high">("all");
  const [time,setTime]=useState<"all"|"morning"|"day"|"evening"|"night">("all");
  const [records,setRecords]=useState<SafetyRecord[]>([]);
  const [selected,setSelected]=useState<SafetyRecord|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [mapError,setMapError]=useState("");
  const [mapReady,setMapReady]=useState(false);
  const [placeQuery,setPlaceQuery]=useState("");
  const [placeKind,setPlaceKind]=useState<"all"|"police"|"university"|"hospital"|"fire_station"|"clinic"|"pharmacy"|"school"|"bus_station">("all");
  const [placeResults,setPlaceResults]=useState<PlaceResult[]>([]);
  const [placeSearchStatus,setPlaceSearchStatus]=useState("");
  const [placeSearching,setPlaceSearching]=useState(false);
  const [selectedPlace,setSelectedPlace]=useState<PlaceResult|null>(null);
  const mapContainer=useRef<HTMLDivElement>(null);
  const mapRef=useRef<mapboxgl.Map|null>(null);
  const markersRef=useRef<mapboxgl.Marker[]>([]);
  const selectedPlaceMarkerRef=useRef<mapboxgl.Marker|null>(null);
  const cityInfo=cities.find(item=>item.code===city)??cities[0];
  const initialMapCenter=useRef(cityInfo.center);

  const loadRecords=useCallback(async()=>{
    setLoading(true);setError("");setSelected(null);
    try{
      const db=createSupabaseBrowserClient();
      const {data,error:queryError}=await db.from("safety_synthetic_records")
        .select("id,category,title,description,severity,city_code,city_label,fictional_zone,latitude,longitude,sample_date,time_window,synthetic,publication_status,verification_status,disclaimer")
        .eq("city_code",city).eq("synthetic",true).eq("publication_status","synthetic_only")
        .order("sample_date",{ascending:false});
      if(queryError)throw queryError;
      const safe=(data??[]).filter(isSafetyRecord);
      setRecords(safe);
      if(safe.length===0)setError("No synthetic records were returned for this city. The dataset may not be installed.");
    }catch(cause){setRecords([]);setError(cause instanceof Error?cause.message:"Safety dataset could not be loaded.");}
    finally{setLoading(false);}
  },[city]);

  useEffect(()=>{void loadRecords();},[loadRecords]);

  useEffect(()=>{
    const token=process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if(!token||!mapContainer.current)return;
    mapboxgl.accessToken=token;
    const map=new mapboxgl.Map({container:mapContainer.current,style:"mapbox://styles/mapbox/light-v11",center:initialMapCenter.current,zoom:12,attributionControl:true});
    mapRef.current=map;
    map.on("load",()=>setMapReady(true));
    map.on("error",()=>setMapError("Map tiles could not be loaded. Check the Mapbox public token and network connection."));
    map.addControl(new mapboxgl.NavigationControl({showCompass:false}),"bottom-right");
    return()=>{markersRef.current.forEach(marker=>marker.remove());markersRef.current=[];selectedPlaceMarkerRef.current?.remove();selectedPlaceMarkerRef.current=null;mapRef.current=null;map.remove();};
  },[]);

  useEffect(()=>{const map=mapRef.current;if(!map||!mapReady)return;map.flyTo({center:cityInfo.center,zoom:12,essential:true});},[city,cityInfo.center,mapReady]);

  const visible=useMemo(()=>records.filter(record=>(category==="all"||record.category===category)&&(severity==="all"||record.severity===severity)&&(time==="all"||record.time_window===time)),[records,category,severity,time]);

  useEffect(()=>{
    markersRef.current.forEach(marker=>marker.remove());markersRef.current=[];
    const map=mapRef.current;if(!map||!mapReady)return;
    markersRef.current=visible.map(record=>{
      const el=document.createElement("button");el.type="button";el.className="safety-map-marker "+record.severity;
      el.setAttribute("aria-label",`Synthetic ${categoryLabels[record.category]} scenario, ${record.severity} sample severity. Not a real hazard.`);
      el.title=record.title;el.textContent="•";
      const popup=new mapboxgl.Popup({offset:18,closeButton:true,maxWidth:"290px"}).setText(`SYNTHETIC DATA ONLY · ${record.title} · ${record.city_label} · ${record.fictional_zone}. ${record.description} Not a real incident or actual hazard location.`);
      el.addEventListener("click",()=>setSelected(record));
      return new mapboxgl.Marker({element:el,anchor:"center"}).setLngLat([record.longitude,record.latitude]).setPopup(popup).addTo(map);
    });
    return()=>{markersRef.current.forEach(marker=>marker.remove());markersRef.current=[];};
  },[visible,mapReady]);

  async function searchPlaces(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const query=placeQuery.trim();
    if(query.length<2){setPlaceSearchStatus("Enter at least two characters to search.");setPlaceResults([]);return;}
    setPlaceSearching(true);setPlaceSearchStatus("");setPlaceResults([]);
    try{
      const params=new URLSearchParams({q:query,kind:placeKind});
      const response=await fetch("/api/places?"+params.toString(),{cache:"no-store"});
      const payload=(await response.json()) as {results?:PlaceResult[];error?:string};
      if(!response.ok)throw new Error(payload.error||"Place search is unavailable.");
      const results=payload.results??[];setPlaceResults(results);
      if(!results.length)setPlaceSearchStatus("No matching places found in Pakistan. Try a nearby city or another category.");
    }catch(cause){setPlaceSearchStatus(cause instanceof Error?cause.message:"Place search is unavailable right now.");}
    finally{setPlaceSearching(false);}
  }
  function choosePlace(place:PlaceResult){
    const coordinates:[number,number]=[Number(place.lon),Number(place.lat)];
    setSelectedPlace(place);setPlaceQuery(place.display_name);setPlaceResults([]);setPlaceSearchStatus("");
    mapRef.current?.flyTo({center:coordinates,zoom:16,essential:true});
    selectedPlaceMarkerRef.current?.remove();
    if(mapRef.current){
      const markerElement=document.createElement("div");
      markerElement.className="safety-place-marker";
      markerElement.setAttribute("aria-hidden","true");
      const popup=new mapboxgl.Popup({offset:18,closeButton:true,maxWidth:"280px"}).setText(place.display_name+" · OpenStreetMap place result. Check current details before travelling.");
      selectedPlaceMarkerRef.current=new mapboxgl.Marker({element:markerElement,anchor:"center"})
        .setLngLat(coordinates).setPopup(popup).addTo(mapRef.current);
      selectedPlaceMarkerRef.current.togglePopup();
    }
  }

  const hasToken=Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);
  const categories=Object.keys(categoryLabels) as Category[];

  return <main id="main-content" className="safety-map-workspace" data-theme="cream-teal">
    <WorkspaceNavigation/>
    <section className="safety-map-sidebar">
      <header className="safety-map-header"><span className="section-kicker">SAFEPATH · ILLUSTRATIVE SAMPLE DATA</span><h1>Safety Map</h1><p>Explore illustrative area scenarios. They are not verified incident reports or live hazard alerts.</p></header>
      <div className="safety-view-tabs" role="tablist" aria-label="Safety Map workspaces">
        {(Object.keys(viewLabels) as View[]).map(key=><button key={key} type="button" role="tab" aria-selected={view===key} className={view===key?"active":""} onClick={()=>setView(key)}>{viewLabels[key]}</button>)}
      </div>
      {view==="map"&&<>
        <form className="safety-place-search" onSubmit={searchPlaces}>
          <label htmlFor="safety-place-query">Find a place or address</label>
          <div><input id="safety-place-query" value={placeQuery} onChange={event=>setPlaceQuery(event.target.value)} placeholder="Enter a city, area or neighbourhood"/><button type="submit" disabled={placeSearching}>{placeSearching?"Searching…":"Search"}</button></div>
          <label htmlFor="safety-place-kind">Place category</label>
          <select id="safety-place-kind" value={placeKind} onChange={event=>setPlaceKind(event.target.value as typeof placeKind)}>
            <option value="all">All places</option><option value="police">Police stations</option><option value="university">Universities & colleges</option><option value="hospital">Hospitals</option><option value="fire_station">Fire stations</option><option value="clinic">Clinics</option><option value="pharmacy">Pharmacies</option><option value="school">Schools</option><option value="bus_station">Bus stations</option>
          </select>
          {placeSearchStatus&&<p role="status">{placeSearchStatus}</p>}
          {placeResults.length>0&&<div className="safety-place-results" role="listbox" aria-label="Place search results">{placeResults.map(place=><button type="button" role="option" aria-selected={selectedPlace?.place_id===place.place_id} key={place.place_id} onClick={()=>choosePlace(place)}><span>{place.display_name}</span><small>View on map ↗</small></button>)}<small>Search results © OpenStreetMap contributors</small></div>}
          {selectedPlace&&<div className="safety-place-selected"><strong>{selectedPlace.display_name}</strong><Link href={"/report?lat="+selectedPlace.lat+"&lng="+selectedPlace.lon}>Report an observation here →</Link></div>}
        </form>
        <label className="safety-field">City<select value={city} onChange={event=>setCity(event.target.value as CityCode)}>{cities.map(item=><option key={item.code} value={item.code}>{item.label}</option>)}</select></label>
        <label className="safety-field">Hazard category<select value={category} onChange={event=>setCategory(event.target.value as Category|"all")}><option value="all">All categories</option>{categories.map(key=><option key={key} value={key}>{categoryLabels[key]}</option>)}</select></label>
        <div className="safety-filter-row"><label className="safety-field">Sample severity<select value={severity} onChange={event=>setSeverity(event.target.value as typeof severity)}><option value="all">All levels</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label className="safety-field">Time window<select value={time} onChange={event=>setTime(event.target.value as typeof time)}><option value="all">All times</option><option value="morning">Morning</option><option value="day">Day</option><option value="evening">Evening</option><option value="night">Night</option></select></label></div>
        <div className="safety-map-count"><strong>{loading?"Loading…":visible.length}</strong><span>synthetic scenarios shown · {records.length} in {cityInfo.label}</span></div>
        {error&&<div className="safety-map-error" role="alert">{error}<button type="button" onClick={()=>void loadRecords()}>Retry</button></div>}
        <div className="safety-record-list">{visible.slice(0,18).map(record=><button type="button" key={record.id} className={selected?.id===record.id?"safety-record selected":"safety-record"} onClick={()=>{setSelected(record);mapRef.current?.flyTo({center:[record.longitude,record.latitude],zoom:15,essential:true});}}><span className={"safety-severity "+record.severity}>{record.severity}</span><strong>{record.title}</strong><small>{record.fictional_zone} · {record.time_window} · {new Date(record.sample_date+"T12:00:00").toLocaleDateString()}</small></button>)}</div>
        <p className="safety-empty-note">No safety score or area ranking is calculated. These points are generated examples, not actual hazard reports.</p>
      </>}
      {view==="journey"&&<section className="safety-feature-card"><span>01 · JOURNEY PLANNING</span><h2>Plan with context</h2><p>Open the journey planner to compare available routes. Synthetic hazard markers are not route closures and must not be treated as live navigation warnings.</p><Link href="/routes" className="safety-feature-link">Open journey planner →</Link></section>}
      {view==="assistance"&&<section className="safety-feature-card"><span>02 · NEARBY ASSISTANCE</span><h2>Find help nearby</h2><p>Browse mapped emergency facilities or submit a consent-based assistance request. Patrol fleet locations remain private to authorized dispatchers.</p><Link href="/nearby" className="safety-feature-link">Find nearby facilities →</Link><Link href="/request-assistance" className="safety-feature-link secondary">Request assistance →</Link></section>}
      {view==="community"&&<section className="safety-feature-card"><span>03 · COMMUNITY REPORTS</span><h2>Share an observation</h2><p>Submit a real observation through the reporting workflow. It remains separate from the synthetic dataset and requires human moderation before publication.</p><Link href="/report" className="safety-feature-link">Submit a report →</Link><Link href="/my-reports" className="safety-feature-link secondary">View my reports →</Link></section>}
      <footer className="safety-map-footer"><span>Dataset: safety-punjab-1.0.0</span><AccountStatus/></footer>
    </section>
    <section className="safety-map-canvas-panel" aria-label={cityInfo.label+" synthetic safety map"}>
      <div className="safety-map-topbar"><div><strong>{cityInfo.label}, Pakistan</strong><span>{loading?"Loading generated data":visible.length+" synthetic map points"}</span></div><span className="safety-synthetic-pill">SYNTHETIC DATA · NOT LIVE</span></div>
      <div ref={mapContainer} className="safety-map-canvas"/>
      {!hasToken&&<div className="safety-map-fallback"><strong>Mapbox is not configured</strong><p>Add NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN to display the geographic map. Dataset filters and records remain available.</p></div>}
      {mapError&&<div className="safety-map-map-error" role="alert">{mapError}</div>}
      {selected&&<aside className="safety-selected-card"><button type="button" onClick={()=>setSelected(null)} aria-label="Close selected scenario">×</button><span>SYNTHETIC SCENARIO</span><h2>{selected.title}</h2><p>{selected.description}</p><small>{selected.city_label} · {selected.fictional_zone} · Sample severity: {selected.severity}</small></aside>}
      <div className="safety-map-legend"><strong>Map legend</strong><span><i className="low"/> Low sample severity</span><span><i className="medium"/> Medium sample severity</span><span><i className="high"/> High sample severity</span><small>Severity is generated for UI examples, not a real-world risk assessment.</small></div>
    </section>
  </main>;
}
