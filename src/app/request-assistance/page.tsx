"use client";

import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { createSimulatedAssistanceRequest } from "@/lib/synthetic/workspace";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const serviceOptions = [
  { value: "police", label: "Police patrol", note: "For immediate safety, threats or public-order concerns" },
  { value: "security", label: "Security assistance", note: "Only if a participating SafePath security provider is available" },
  { value: "roadside", label: "Roadside assistance", note: "Only if a participating roadside provider is available" },
  { value: "general", label: "General emergency", note: "For urgent situations requiring dispatcher assessment" },
];
const categories = [
  ["feeling_unsafe","I feel unsafe / being followed"],["harassment","Harassment or intimidation"],
  ["disturbance","Public disturbance"],["accident","Road accident"],["vehicle_breakdown","Vehicle breakdown"],
  ["medical_help","Medical help needed"],["other","Other urgent assistance"],
] as const;

export default function RequestAssistancePage() {
  const { enabled: syntheticMode, mapPoints } = useSyntheticData();
  const [service,setService]=useState("police");
  const [category,setCategory]=useState("feeling_unsafe");
  const [description,setDescription]=useState("");
  const [coords,setCoords]=useState<{latitude:number;longitude:number}|null>(null);
  const [locating,setLocating]=useState(false);
  const [submitting,setSubmitting]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const [requestId,setRequestId]=useState("");

  useEffect(() => {
    setCoords(null);
    setSuccess("");
    setError("");
  }, [syntheticMode]);

  function locate() {
    setError(""); setSuccess("");
    if (syntheticMode) {
      const samplePoint = mapPoints[0];
      if (!samplePoint) { setError("Sample location is not available. Check that sample data has loaded."); return; }
      setCoords({ latitude: samplePoint.coordinates[1], longitude: samplePoint.coordinates[0] });
      setSuccess("Using a generated sample location. Your device location is not accessed.");
      return;
    }
    if(!navigator.geolocation){setError("Location is not supported by this browser.");return;}
    setLocating(true);
    navigator.geolocation.getCurrentPosition(p=>{setCoords({latitude:p.coords.latitude,longitude:p.coords.longitude});setLocating(false);},
      ()=>{setError("Location permission was denied or unavailable. Allow location access and try again.");setLocating(false);},
      {enableHighAccuracy:true,timeout:15000,maximumAge:0});
  }

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();setError("");setSuccess("");
    if(!coords){setError("Confirm your current location before submitting.");return;}
    setSubmitting(true);
    try {
      if (syntheticMode) {
        const request = createSimulatedAssistanceRequest({
          service_type: service,
          category,
          description: description.trim(),
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setRequestId(request.id);
        setSuccess("Sample request saved in this browser. No dispatcher was notified and no unit was assigned.");
        setDescription("");
        return;
      }
      const supabase=createSupabaseBrowserClient();
      const {data:{user},error:authError}=await supabase.auth.getUser();
      if(authError) throw authError;
      if(!user) throw new Error("Sign in to request assistance.");
      const {data,error:insertError}=await supabase.from("assistance_requests").insert({
        requester_id:user.id,service_type:service,category,description:description.trim(),
        latitude:coords.latitude,longitude:coords.longitude,status:"pending"
      }).select("id").single();
      if(insertError) throw insertError;
      setRequestId(data.id);
      setSuccess("Your request has been submitted for human dispatcher review. No unit has been dispatched yet.");
      setDescription("");
    } catch(cause) {setError(cause instanceof Error?cause.message:"Could not submit the assistance request.");}
    finally {setSubmitting(false);}
  }

  return <main id="main-content" className="patrol-page patrol-workspace">
    <WorkspaceNavigation />
    <div className="patrol-content">
    <header className="patrol-page-header"><span>ASSISTANCE</span><Link href="/my-assistance">My requests →</Link></header>
    <section className="patrol-hero"><p className="patrol-eyebrow">{syntheticMode ? "SAMPLE ASSISTANCE REQUEST" : "REQUEST HUMAN ASSISTANCE"}</p><h1>Request assistance</h1><p>Tell us what help you need and share your location. An authorised dispatcher reviews each request before assigning an available service.</p></section>
    {success ? <section className="patrol-confirmation" role="status"><span className="patrol-check">✓</span><h2>{syntheticMode ? "Sample request saved" : "Request received"}</h2><p>{success}</p><strong>Reference: {requestId.slice(0,8).toUpperCase()}</strong><p><Link href="/my-assistance">Track your request →</Link></p><button className="patrol-button secondary" onClick={()=>{setSuccess("");setRequestId("");setCoords(null);}}>Make another request</button></section> :
    <form className="patrol-form" onSubmit={submit}>
      <section className="patrol-form-section"><span className="patrol-step">01</span><div><h2>What service do you need?</h2><p>Choose the service type. Availability depends on formal provider participation.</p></div>
        <div className="patrol-service-grid">{serviceOptions.map(o=><button type="button" key={o.value} onClick={()=>setService(o.value)} className={service===o.value?"patrol-service selected":"patrol-service"}><strong>{o.label}</strong><small>{o.note}</small></button>)}</div>
      </section>
      <section className="patrol-form-section"><span className="patrol-step">02</span><div><h2>Describe the situation</h2><p>Select the closest category and add any details that may help the dispatcher.</p></div>
        <label className="patrol-field">Situation category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
        <label className="patrol-field">Additional details (optional)<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1200} rows={4} placeholder="Describe what is happening, landmarks or any important safety information…"/></label>
      </section>
      <section className="patrol-form-section"><span className="patrol-step">03</span><div><h2>Confirm your location</h2><p>{syntheticMode ? "A generated sample location is used. Your device location is not accessed." : "Your coordinates are shared with the authorised operations team only when you submit this request."}</p></div>
        <button type="button" className="patrol-button secondary" onClick={locate} disabled={locating || (syntheticMode && mapPoints.length === 0)}>{locating?"Finding your location…":syntheticMode && mapPoints.length === 0?"Loading sample location…":coords?(syntheticMode?"Use sample location":"Refresh current location"):(syntheticMode?"Use sample location":"Use my current location")}</button>
        {coords&&<p className="patrol-location-confirmed">{syntheticMode ? "Sample location ready" : `Location ready · ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`}</p>}
      </section>
      {error&&<p className="patrol-error" role="alert">{error}</p>}
      <button className="patrol-button primary" type="submit" disabled={submitting||!coords}>{submitting?"Submitting request…":"Submit assistance request"}</button>
      <p className="patrol-disclaimer">This is not an emergency dispatch guarantee. SafePath is not a police service. For immediate danger, contact official emergency services directly. Do not wait for an in-app response.</p>
    </form>}
    </div>
  </main>;
}
