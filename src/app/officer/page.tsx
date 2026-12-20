"use client";

import Link from "next/link";
import { useCallback,useEffect,useRef,useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";

type Unit={id:string;unit_code:string;call_sign:string;vehicle_type:string;on_duty:boolean;status:string;last_seen_at:string|null};
type Assignment={id:string;status:string;request_id:string;unit_id:string;assistance_requests:{category:string;service_type:string;description:string;latitude:number;longitude:number;status:string}|null};

const sampleUnit: Unit = { id: "sample-officer-unit", unit_code: "SYN-O1", call_sign: "Training Unit One", vehicle_type: "car", on_duty: false, status: "available", last_seen_at: null };
const sampleAssignments: Assignment[] = [
 { id: "sample-assignment-1", status: "offered", request_id: "sample-request-1", unit_id: sampleUnit.id, assistance_requests: { category: "road_hazard", service_type: "general", description: "Illustrative road hazard report for officer workflow practice.", latitude: 31.5204, longitude: 74.3587, status: "pending" } },
 { id: "sample-assignment-2", status: "accepted", request_id: "sample-request-2", unit_id: sampleUnit.id, assistance_requests: { category: "wellbeing_check", service_type: "general", description: "Illustrative welfare check request for training.", latitude: 31.4504, longitude: 73.135, status: "assigned" } },
];

export default function OfficerPortalPage(){
 const { enabled: syntheticEnabled } = useSyntheticData();
 const [unit,setUnit]=useState<Unit|null>(null);const [assignments,setAssignments]=useState<Assignment[]>([]);
 const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [message,setMessage]=useState("");
 const watchId=useRef<number|null>(null);const lastSent=useRef(0);
 const load=useCallback(async()=>{
  if(syntheticEnabled){setUnit(current=>current??sampleUnit);setAssignments(current=>current.length?current:sampleAssignments);setLoading(false);setMessage("Sample data mode is on. Training shift and assignment actions are local simulations; no location is collected and no dispatcher is contacted.");return;}
  try{
   // Patrol tables are introduced by migrations newer than the generated Supabase client schema.
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const db=createSupabaseBrowserClient() as any;const {data:{user},error:ae}=await db.auth.getUser();if(ae)throw ae;if(!user)throw new Error("Sign in with your enrolled officer account.");
   const {data:u,error:ue}=await db.from("patrol_units").select("id,unit_code,call_sign,vehicle_type,on_duty,status,last_seen_at").eq("officer_user_id",user.id).maybeSingle();if(ue)throw ue;setUnit(u as Unit|null);
   if(u){const {data:a,error:qe}=await db.from("patrol_assignments").select("id,status,request_id,unit_id,assistance_requests(category,service_type,description,latitude,longitude,status)").eq("unit_id",u.id).in("status",["offered","accepted","responding"]).order("assigned_at",{ascending:false});if(qe)throw qe;setAssignments((a??[]) as unknown as Assignment[]);}
  }catch(e){setError(e instanceof Error?e.message:"Could not load officer workspace.");}finally{setLoading(false);}
 },[syntheticEnabled]);
 useEffect(()=>{void load();const id=window.setInterval(()=>void load(),12000);return()=>window.clearInterval(id);},[load]);
 useEffect(()=>{
  if(syntheticEnabled||!unit?.on_duty||!navigator.geolocation)return;
  watchId.current=navigator.geolocation.watchPosition(async p=>{
   if(Date.now()-lastSent.current<15000)return;lastSent.current=Date.now();
   try{const client=createSupabaseBrowserClient();const reportLocation=client.rpc as unknown as (name:string,args:{p_unit_id:string;p_latitude:number;p_longitude:number;p_accuracy_m:number})=>Promise<{error:Error|null}>;const {error:e}=await reportLocation("report_patrol_location",{p_unit_id:unit.id,p_latitude:p.coords.latitude,p_longitude:p.coords.longitude,p_accuracy_m:p.coords.accuracy});if(e)throw e;setMessage("On-duty location updated.");}
   catch(e){setError(e instanceof Error?e.message:"Location update failed.");}
  },()=>setError("Location access is required while on duty. Turn location permission on to share your unit position."),{enableHighAccuracy:true,maximumAge:5000,timeout:15000});
  return()=>{if(watchId.current!==null)navigator.geolocation.clearWatch(watchId.current);};
 },[syntheticEnabled,unit?.id,unit?.on_duty]);
 async function duty(next:boolean){if(syntheticEnabled){setUnit(current=>current?{...current,on_duty:next,status:next?"available":"off_duty",last_seen_at:null}:sampleUnit);setMessage(next?"Sample shift started. No device location is collected.":"Sample shift ended. No live unit status was changed.");return;}if(!unit)return;setBusy(true);setError("");try{const client=createSupabaseBrowserClient();const patrolRpc=client.rpc as unknown as (name:string,args:Record<string,string|boolean>)=>Promise<{error:Error|null}>;const {error:e}=await patrolRpc("set_patrol_duty",{p_unit_id:unit.id,p_on_duty:next});if(e)throw e;setMessage(next?"Shift started. Location sharing is active while this page is open.":"Shift ended. Location sharing has stopped.");await load();}catch(e){setError(e instanceof Error?e.message:"Could not update shift.");}finally{setBusy(false);}}
 async function act(id:string,action:string){if(syntheticEnabled){const next:Record<string,string>={accept:"accepted",decline:"declined",respond:"responding",resolve:"resolved"};setAssignments(current=>current.map(item=>item.id===id?{...item,status:next[action]??item.status}:item).filter(item=>item.status!=="declined"&&item.status!=="resolved"));setMessage(`Sample assignment ${action} recorded. No real request or unit was changed.`);return;}setBusy(true);setError("");try{const client=createSupabaseBrowserClient();const patrolRpc=client.rpc as unknown as (name:string,args:Record<string,string|boolean>)=>Promise<{error:Error|null}>;const {error:e}=await patrolRpc("update_patrol_assignment",{p_assignment_id:id,p_action:action});if(e)throw e;setMessage("Assignment updated.");await load();}catch(e){setError(e instanceof Error?e.message:"Could not update assignment.");}finally{setBusy(false);}}
 if(loading)return <main id="main-content" className="patrol-page"><p role="status">Loading officer workspace…</p></main>;
 return <main id="main-content" className="patrol-page"><header className="patrol-page-header"><Link href="/">← SafePath</Link><span>OFFICER PORTAL {syntheticEnabled ? "· SAMPLE MODE" : ""}</span><Link href={syntheticEnabled?"/settings":"/admin/patrol"}>{syntheticEnabled?"Settings ↗":"Operations ↗"}</Link></header>
 <section className="patrol-hero"><p className="patrol-eyebrow">{syntheticEnabled?"SAMPLE TRAINING UNIT":"ENROLLED FIELD UNIT"}</p><h1>Officer workspace</h1><p>Manage your shift, location sharing and assigned assistance requests.</p></section>
 {error&&<p className="patrol-error" role="alert">{error}</p>}{message&&<p className="patrol-notice" role="status">{message}</p>}
 {!unit?<section className="patrol-empty"><h2>No patrol unit linked</h2><p>This account is not currently enrolled as an officer for an authorized unit. Ask your operations administrator to link your account.</p></section>:
 <>
 <section className="patrol-unit-card"><div><span className="patrol-eyebrow">UNIT {unit.unit_code}</span><h2>{unit.call_sign}</h2><p>{unit.vehicle_type} · {unit.status.replace("_"," ")}</p></div><span className={unit.on_duty?"patrol-live":"patrol-offline"}>{unit.on_duty?"ON DUTY":"OFF DUTY"}</span>
 <button className={"patrol-button "+(unit.on_duty?"secondary":"primary")} onClick={()=>void duty(!unit.on_duty)} disabled={busy}>{unit.on_duty?"End shift":"Start shift"}</button></section>
 <section className="patrol-form-section"><h2>{syntheticEnabled?"Location simulation":"Location sharing"}</h2><p>{syntheticEnabled?"Sample mode never accesses device location or sends coordinates. Shift changes are local demonstrations only.":unit.on_duty?"Your device location is reported periodically while this portal is open. Keep the app active and location permission enabled.":"Location sharing is off. Start your shift to enable it."}</p><small>{syntheticEnabled?"No dispatcher can view a sample location.": "Only authorized dispatchers can view exact unit coordinates. End your shift to stop location reporting."}</small></section>
 <section className="patrol-form-section"><h2>Active assignments</h2>{assignments.length===0?<p className="patrol-muted">No active assignments.</p>:assignments.map(a=><article className="patrol-assignment" key={a.id}><div><strong>{a.assistance_requests?.category.replaceAll("_"," ")??"Assistance request"}</strong><span>{a.assistance_requests?.service_type} · {a.status}</span><p>{a.assistance_requests?.description||"No additional details provided."}</p><a target="_blank" rel="noreferrer" href={"https://www.google.com/maps?q="+a.assistance_requests?.latitude+","+a.assistance_requests?.longitude}>Open request location ↗</a></div><div className="patrol-assignment-actions">{a.status==="offered"&&<><button disabled={busy} onClick={()=>void act(a.id,"accept")}>Accept</button><button disabled={busy} onClick={()=>void act(a.id,"decline")}>Decline</button></>}{a.status==="accepted"&&<button disabled={busy} onClick={()=>void act(a.id,"respond")}>Mark responding</button>}{["accepted","responding"].includes(a.status)&&<button disabled={busy} onClick={()=>void act(a.id,"resolve")}>Resolve assistance</button>}</div></article>)}</section>
 </>}
 {syntheticEnabled&&<p className="patrol-notice" role="note">Fictional training records only. Actions are not transmitted to operations staff.</p>}<p className="patrol-disclaimer">Officer access is restricted to accounts explicitly linked to an authorized unit. Do not use a personal account for operational dispatch.</p></main>;
}
