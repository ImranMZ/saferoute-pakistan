"use client";

import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import PatrolLiveMap from "@/components/patrol-live-map";
import {useCallback,useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";

type Unit={id:string;unit_code:string;call_sign:string;vehicle_type:string;agency_label:string;officer_user_id:string|null;on_duty:boolean;status:string;current_lat:number|null;current_lng:number|null;last_seen_at:string|null};
type Request={id:string;service_type:string;category:string;description:string;latitude:number;longitude:number;status:string;created_at:string;assigned_unit_id:string|null};
export default function AdminPatrolPage(){
 const [allowed,setAllowed]=useState<boolean|null>(null);const [units,setUnits]=useState<Unit[]>([]);const [requests,setRequests]=useState<Request[]>([]);
 const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [message,setMessage]=useState("");const [,setAssigning]=useState("");
 const [unitCode,setUnitCode]=useState("");const [callSign,setCallSign]=useState("");const [vehicle,setVehicle]=useState("car");const [officerId,setOfficerId]=useState("");
 const load=useCallback(async()=>{
  try{
   // Patrol tables and dispatcher RPCs are newer than the generated client schema.
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const db=createSupabaseBrowserClient() as any;
   const {data:{user},error:ae}=await db.auth.getUser();if(ae||!user){setAllowed(false);return;}
   const {data:gate,error:ge}=await db.rpc("has_permission",{p_permission:"patrol.manage"});if(ge)throw ge;if(!gate){setAllowed(false);return;}setAllowed(true);
   const [u,r]=await Promise.all([db.from("patrol_units").select("id,unit_code,call_sign,vehicle_type,agency_label,officer_user_id,on_duty,status,current_lat,current_lng,last_seen_at").order("unit_code"),db.from("assistance_requests").select("id,service_type,category,description,latitude,longitude,status,created_at,assigned_unit_id").order("created_at",{ascending:false}).limit(100)]);
   if(u.error)throw u.error;if(r.error)throw r.error;setUnits((u.data??[]) as Unit[]);setRequests((r.data??[]) as Request[]);
  }catch(e){setError(e instanceof Error?e.message:"Patrol operations could not be loaded.");}finally{setLoading(false);}
 },[]);
 useEffect(()=>{void load();const id=window.setInterval(()=>void load(),15000);return()=>window.clearInterval(id);},[load]);
 async function addUnit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setError("");setMessage("");try{const {data:{user}}=await createSupabaseBrowserClient().auth.getUser();if(!user)throw new Error("Sign in required.");
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const {error:e}=await (createSupabaseBrowserClient() as any).from("patrol_units").insert({unit_code:unitCode.trim(),call_sign:callSign.trim(),vehicle_type:vehicle,officer_user_id:officerId.trim()||null,created_by:user.id,agency_label:"Police — authorization required"});if(e)throw e;setUnitCode("");setCallSign("");setOfficerId("");setMessage("Unit registered. Confirm formal agency authorization before operational use.");await load();}catch(e){setError(e instanceof Error?e.message:"Could not register unit.");}}
 async function assign(requestId:string,unitId:string){setAssigning(requestId);setError("");try{
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const {error:e}=await (createSupabaseBrowserClient() as any).rpc("assign_patrol_request",{p_request_id:requestId,p_unit_id:unitId});if(e)throw e;setMessage("Unit assigned. Officer acceptance is still required.");await load();}catch(e){setError(e instanceof Error?e.message:"Assignment failed.");}finally{setAssigning("");}}
 async function markReview(id:string){try{
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const {error:e}=await (createSupabaseBrowserClient() as any).from("assistance_requests").update({status:"reviewing",updated_at:new Date().toISOString()}).eq("id",id).eq("status","pending");if(e)throw e;await load();}catch(e){setError(e instanceof Error?e.message:"Could not update request.");}}
 if(loading||allowed===null)return <main className="admin-shell"><p className="admin-state">Checking patrol operations access…</p></main>;
 if(!allowed)return <main className="admin-shell"><section className="admin-denied"><h1>Patrol dispatcher access required</h1><p>Exact fleet positions and assistance requests are restricted to authorized patrol operations staff.</p><Link href="/admin">Return to admin</Link></section></main>;
 const pending=requests.filter(r=>["pending","reviewing"].includes(r.status));const fresh=(u:Unit)=>!!u.last_seen_at&&Date.now()-new Date(u.last_seen_at).getTime()<180000;
 return <main className="admin-shell"><AdminNavigation/><section className="admin-main">
      <aside className="admin-review-boundary" role="note"><strong>SYNTHETIC MODE AVAILABLE · PATROL OPERATIONS</strong><span>Use the isolated training workspace to operate fictional patrol operations data, test workflows and view simulated outcomes. These actions never modify real records or operational systems. <a href="/admin/demo?tab=patrol">Open synthetic patrol operations workspace →</a></span></aside>
      
 <header className="admin-heading"><div><p className="admin-kicker">RESTRICTED OPERATIONS</p><h1>Patrol Operations</h1><p>Authorized fleet visibility, human-reviewed assistance requests and dispatcher-approved assignments.</p></div><button className="admin-button secondary" onClick={()=>void load()} disabled={loading}>Refresh</button></header>
 <aside className="admin-review-boundary"><strong>Police partnership required</strong><span>Only formally authorized and enrolled police units may be represented as police patrol. Do not register real officers or vehicles until written agency approval and operational protocols are in place. No response-time guarantee is made.</span></aside>
 {error&&<p className="patrol-error" role="alert">{error}</p>}{message&&<p className="patrol-notice" role="status">{message}</p>}
 <div className="admin-verification-metrics"><article><span>Enrolled units</span><strong>{units.length}</strong><small>Fleet registry</small></article><article><span>On duty</span><strong>{units.filter(u=>u.on_duty).length}</strong><small>Officer shift state</small></article><article><span>Fresh locations</span><strong>{units.filter(fresh).length}</strong><small>Updated within 3 minutes</small></article><article><span>Awaiting dispatch</span><strong>{pending.length}</strong><small>Human review required</small></article></div>
 <section className="admin-panel patrol-map-panel"><div className="admin-panel-heading"><h2>Live patrol fleet</h2><span>Auto-refresh · 15 seconds</span></div>
 <PatrolLiveMap units={units}/>{units.length===0?<p className="admin-empty">No units enrolled. Register an authorized fleet unit below.</p>:<div className="patrol-unit-list">{units.map(u=><article key={u.id}><div><strong>{u.call_sign} · {u.unit_code}</strong><small>{u.vehicle_type} · {u.agency_label} · Officer account {u.officer_user_id?u.officer_user_id.slice(0,8):"not linked"}</small></div><span className={u.on_duty?"patrol-live":"patrol-offline"}>{u.on_duty?u.status:"off duty"}</span><span>{fresh(u)?"Location fresh":"Location stale / unavailable"}</span>{u.current_lat!==null&&u.current_lng!==null&&<a target="_blank" rel="noreferrer" href={"https://www.google.com/maps?q="+u.current_lat+","+u.current_lng}>View restricted location ↗</a>}</article>)}</div>}
 </section>
 <section className="admin-panel"><div className="admin-panel-heading"><h2>Register authorized unit</h2><span>Admin only</span></div><form className="patrol-register-form" onSubmit={addUnit}><label>Unit code<input required value={unitCode} onChange={e=>setUnitCode(e.target.value)} placeholder="e.g. PS-014"/></label><label>Call sign<input required value={callSign} onChange={e=>setCallSign(e.target.value)} placeholder="e.g. Patrol North 1"/></label><label>Vehicle<select value={vehicle} onChange={e=>setVehicle(e.target.value)}><option value="car">Patrol car</option><option value="motorcycle">Motorcycle</option><option value="van">Van</option><option value="other">Other</option></select></label><label>Officer auth user ID (optional)<input value={officerId} onChange={e=>setOfficerId(e.target.value)} placeholder="Supabase auth UUID"/></label><button className="admin-button primary" type="submit">Register unit</button></form><p className="admin-note">Link only verified officer accounts. Unit registration alone does not establish police authorization.</p></section>
 <section className="admin-panel"><div className="admin-panel-heading"><h2>Assistance request queue</h2><span>Newest first · human dispatch</span></div>
 {requests.length===0?<p className="admin-empty">No assistance requests have been submitted.</p>:<div className="patrol-request-list">{requests.map(r=><article key={r.id}><div className="patrol-request-main"><div><strong>{r.category.replaceAll("_"," ")}</strong><span>{r.service_type} · {r.status} · {new Date(r.created_at).toLocaleString()}</span></div><p>{r.description||"No details supplied."}</p><a target="_blank" rel="noreferrer" href={"https://www.google.com/maps?q="+r.latitude+","+r.longitude}>Open user location ↗</a></div><div className="patrol-request-actions">{r.status==="pending"&&<button className="admin-button secondary" onClick={()=>void markReview(r.id)}>Mark reviewing</button>}{["pending","reviewing"].includes(r.status)&&(["police","general"].includes(r.service_type)?<label>Available unit<select defaultValue="" id={"unit-"+r.id} onChange={e=>{if(e.target.value)void assign(r.id,e.target.value);}}><option value="">Select unit…</option>{units.filter(u=>u.on_duty&&u.status==="available"&&fresh(u)).map(u=><option key={u.id} value={u.id}>{u.call_sign} · {u.unit_code}</option>)}</select></label>:<small>Awaiting a participating {r.service_type} provider. Police patrol vehicles cannot be assigned to this service type.</small>)}</div></article>)}</div>}
 </section>
 <footer className="admin-audit-footer"><span>Restricted patrol locations · dispatcher approval required.</span><Link href="/officer">Officer portal ↗</Link></footer>
 </section></main>;
}
