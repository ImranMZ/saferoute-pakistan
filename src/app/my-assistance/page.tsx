"use client";
import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import {useCallback,useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
type Request={id:string;service_type:string;category:string;description:string;status:string;created_at:string;latitude:number;longitude:number};
export default function MyAssistancePage(){
 const [rows,setRows]=useState<Request[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 const load=useCallback(async()=>{try{
  // Patrol tables are introduced by migrations newer than the generated Supabase client schema.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db=createSupabaseBrowserClient() as any;
  const {data:{user},error:ae}=await db.auth.getUser();if(ae)throw ae;if(!user)throw new Error("Sign in to view your requests.");const {data,error:e}=await db.from("assistance_requests").select("id,service_type,category,description,status,created_at,latitude,longitude").eq("requester_id",user.id).order("created_at",{ascending:false}).limit(50);if(e)throw e;setRows((data??[]) as Request[]);
 }catch(e){setError(e instanceof Error?e.message:"Could not load requests.");}finally{setLoading(false);}},[]);
 useEffect(()=>{void load();const id=window.setInterval(()=>void load(),20000);return()=>window.clearInterval(id);},[load]);
 return <main id="main-content" className="patrol-page patrol-workspace"><WorkspaceNavigation /><div className="patrol-content"><header className="patrol-page-header"><span>ASSISTANCE HISTORY</span><Link href="/request-assistance">Request assistance →</Link></header><section className="patrol-hero"><p className="patrol-eyebrow">YOUR REQUESTS</p><h1>My assistance requests</h1><p>Only requests submitted from your signed-in account are shown here.</p></section>{error&&<p className="patrol-error" role="alert">{error}</p>}{loading?<p>Loading your requests…</p>:rows.length===0?<section className="patrol-empty"><h2>No requests yet</h2><p>When you request assistance, its progress will appear here.</p><Link className="patrol-button primary" href="/request-assistance">Request assistance</Link></section>:<section className="patrol-request-list">{rows.map(r=><article key={r.id}><div><strong>{r.category.replaceAll("_"," ")}</strong><span>{r.service_type} · {r.status} · {new Date(r.created_at).toLocaleString()}</span><p>{r.description||"No additional details."}</p><a target="_blank" rel="noreferrer" href={"https://www.google.com/maps?q="+r.latitude+","+r.longitude}>Your shared location ↗</a></div></article>)}</section>}<p className="patrol-disclaimer">A request marked received, reviewing or assigned does not guarantee a response. For immediate danger, contact official emergency services directly.</p></div></main>;
}