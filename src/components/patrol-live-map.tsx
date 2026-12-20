"use client";

import {useEffect,useMemo,useRef,useState} from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

export type PatrolMapUnit={id:string;unit_code:string;call_sign:string;vehicle_type:string;status:string;on_duty:boolean;current_lat:number|null;current_lng:number|null;last_seen_at:string|null};
export default function PatrolLiveMap({units}:{units:PatrolMapUnit[]}){
 const host=useRef<HTMLDivElement>(null);const mapRef=useRef<mapboxgl.Map|null>(null);const markers=useRef<mapboxgl.Marker[]>([]);const [ready,setReady]=useState(false);
 const positioned=useMemo(()=>units.filter(u=>u.on_duty&&u.current_lat!==null&&u.current_lng!==null),[units]);
 useEffect(()=>{const token=process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;if(!token||!host.current)return;mapboxgl.accessToken=token;const map=new mapboxgl.Map({container:host.current,style:"mapbox://styles/mapbox/light-v11",center:[73.0748,31.4181],zoom:11,attributionControl:true});mapRef.current=map;map.on("load",()=>setReady(true));map.addControl(new mapboxgl.NavigationControl({showCompass:false}),"bottom-right");return()=>{markers.current.forEach(m=>m.remove());markers.current=[];mapRef.current=null;map.remove();};},[]);
 useEffect(()=>{const map=mapRef.current;if(!map||!ready)return;markers.current.forEach(m=>m.remove());markers.current=positioned.map(unit=>{const el=document.createElement("div");el.className="patrol-map-pin";el.textContent=unit.vehicle_type==="motorcycle"?"M":"P";el.setAttribute("aria-label",unit.call_sign+" "+unit.status);const freshness=unit.last_seen_at?Math.max(0,Math.round((Date.now()-new Date(unit.last_seen_at).getTime())/60000))+" min ago":"unknown";const popup=new mapboxgl.Popup({offset:18}).setText(unit.call_sign+" · "+unit.unit_code+" · "+unit.status+" · updated "+freshness);return new mapboxgl.Marker({element:el}).setLngLat([unit.current_lng as number,unit.current_lat as number]).setPopup(popup).addTo(map);});if(positioned.length){const bounds=new mapboxgl.LngLatBounds();positioned.forEach(u=>bounds.extend([u.current_lng as number,u.current_lat as number]));map.fitBounds(bounds,{padding:70,maxZoom:14,duration:500});}},[positioned,ready]);
 const token=Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN);
 return <div className="patrol-live-map"><div ref={host} className="patrol-live-map-canvas" aria-label="Restricted live patrol unit map"/>{!token?<div className="patrol-map-fallback">Mapbox public token is not configured. Use the restricted unit list and individual map links below.</div>:positioned.length===0?<div className="patrol-map-empty">No on-duty units have reported a location yet.</div>:null}</div>;
}
