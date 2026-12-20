-- SafePath Exhibition Mode: isolated, interconnected synthetic records.
create table if not exists public.exhibition_synthetic_records (
  id text primary key,
  scenario_id text not null,
  workflow_group text not null,
  feature text not null check (feature in ('journey','ride_safety','facility','assistance','patrol','community','moderation','notification','admin')),
  record_type text not null,
  title text not null,
  status text not null,
  city_label text not null,
  fictional_zone text not null,
  occurred_at timestamptz not null,
  summary text not null,
  related_ids text[] not null default '{}',
  payload jsonb not null default '{}'::jsonb,
  synthetic boolean not null default true check (synthetic is true),
  publication_status text not null default 'exhibition_only' check (publication_status = 'exhibition_only'),
  disclaimer text not null default 'SYNTHETIC EXHIBITION DATA — NOT A REAL PERSON, EVENT, FACILITY, PATROL, REQUEST, OR LOCATION' check (disclaimer = 'SYNTHETIC EXHIBITION DATA — NOT A REAL PERSON, EVENT, FACILITY, PATROL, REQUEST, OR LOCATION'),
  dataset_version text not null default '1.0.0',
  created_at timestamptz not null default now()
);
create index if not exists exhibition_synthetic_records_scenario_idx on public.exhibition_synthetic_records (scenario_id, occurred_at);
create index if not exists exhibition_synthetic_records_feature_idx on public.exhibition_synthetic_records (feature, status);
alter table public.exhibition_synthetic_records enable row level security;
drop policy if exists "Exhibition records are readable as synthetic examples" on public.exhibition_synthetic_records;
create policy "Exhibition records are readable as synthetic examples"
  on public.exhibition_synthetic_records for select to anon, authenticated
  using (synthetic is true and publication_status = 'exhibition_only');
revoke insert, update, delete, truncate, references, trigger on public.exhibition_synthetic_records from anon, authenticated;
grant select on public.exhibition_synthetic_records to anon, authenticated;
comment on table public.exhibition_synthetic_records is 'Isolated, read-only, interconnected synthetic records for SafePath exhibition walkthroughs. Never operational data.';

insert into public.exhibition_synthetic_records
(id, scenario_id, workflow_group, feature, record_type, title, status, city_label, fictional_zone, occurred_at, summary, related_ids, payload)
values
('EXH-JRN-001','SCN-FSD-001','Safe Arrival journey','journey','planned_journey','Sample journey: Clock Tower to Canal Road','completed','Faisalabad','FICTIONAL-ZONE-A',now()-interval '2 days','Illustrative route plan used to connect the ride-safety walkthrough.',array['EXH-RIDE-001','EXH-NTF-001'], '{"mode":"driving","distance_km":6.4,"duration_minutes":19,"route_label":"Illustrative route only"}'),
('EXH-RIDE-001','SCN-FSD-001','Safe Arrival journey','ride_safety','ride_session','Sample ride: Safe Arrival','arrived','Faisalabad','FICTIONAL-ZONE-A',now()-interval '2 days','A fictional ride session with an expected arrival and a safe check-in.',array['EXH-JRN-001','EXH-NTF-001'], '{"service":"inDrive (fictional example)","expected_arrival_minutes":19,"check_in":"safe_arrival_confirmed"}'),
('EXH-NTF-001','SCN-FSD-001','Safe Arrival journey','notification','arrival_notification','Safe arrival confirmation','sent_in_demo','Faisalabad','FICTIONAL-ZONE-A',now()-interval '2 days','Sample in-app notification; no message was sent to a real trusted contact.',array['EXH-JRN-001','EXH-RIDE-001'], '{"channel":"in_app_preview","external_message_sent":false}'),
('EXH-JRN-002','SCN-LHR-002','Route deviation check-in','journey','planned_journey','Sample journey: Liberty to Gulberg','active','Lahore','FICTIONAL-ZONE-B',now()-interval '1 day','A fictional route used to demonstrate a route deviation check-in.',array['EXH-RIDE-002','EXH-NTF-002'], '{"mode":"driving","distance_km":4.8,"duration_minutes":16}'),
('EXH-RIDE-002','SCN-LHR-002','Route deviation check-in','ride_safety','ride_session','Sample ride: Route check-in','check_in_required','Lahore','FICTIONAL-ZONE-B',now()-interval '1 day','A simulated route deviation triggered a check-in prompt. This is not a real trip or danger alert.',array['EXH-JRN-002','EXH-NTF-002'], '{"service":"Taxi (fictional example)","deviation_samples":3,"response_window_seconds":90}'),
('EXH-NTF-002','SCN-LHR-002','Route deviation check-in','notification','ride_checkin_notification','Please confirm your ride status','prepared','Lahore','FICTIONAL-ZONE-B',now()-interval '1 day','A prepared sample notification only; no SMS or WhatsApp message was sent.',array['EXH-RIDE-002'], '{"channel":"in_app_preview","external_message_sent":false}'),
('EXH-FAC-001','SCN-FSD-003','Nearby help discovery','facility','hospital_listing','Sample general hospital listing','directory_example','Faisalabad','FICTIONAL-ZONE-C',now()-interval '6 hours','Fictional facility entry for demonstrating category filters and directions.',array['EXH-ASSIST-001'], '{"category":"hospital","distance_km":1.2,"operational_status":"not_verified"}'),
('EXH-FAC-002','SCN-FSD-003','Nearby help discovery','facility','police_listing','Sample police help point','directory_example','Faisalabad','FICTIONAL-ZONE-C',now()-interval '6 hours','Fictional police-facility listing; it is not an actual station or service point.',array['EXH-ASSIST-001','EXH-PAT-001'], '{"category":"police","distance_km":2.1,"operational_status":"not_verified"}'),
('EXH-FAC-003','SCN-FSD-003','Nearby help discovery','facility','rescue_listing','Sample rescue facility listing','directory_example','Faisalabad','FICTIONAL-ZONE-C',now()-interval '6 hours','Fictional rescue-facility listing for the exhibition walkthrough.',array['EXH-ASSIST-001'], '{"category":"rescue","distance_km":3.4,"operational_status":"not_verified"}'),
('EXH-ASSIST-001','SCN-FSD-003','Nearby help discovery','assistance','assistance_request','Sample request for assistance','resolved_in_demo','Faisalabad','FICTIONAL-ZONE-C',now()-interval '5 hours','A fictional assistance request showing human review and a completed demonstration workflow.',array['EXH-FAC-001','EXH-FAC-002','EXH-FAC-003','EXH-PAT-001','EXH-NTF-003'], '{"category":"feeling_unsafe","dispatcher_approval":"simulated","real_dispatch":false}'),
('EXH-PAT-001','SCN-FSD-003','Nearby help discovery','patrol','patrol_unit','Sample patrol unit FSD-DEMO-01','available_in_demo','Faisalabad','FICTIONAL-ZONE-C',now()-interval '5 hours','Fictional patrol car shown only in the exhibition dataset; not a police vehicle.',array['EXH-ASSIST-001','EXH-NTF-003'], '{"unit_code":"FSD-DEMO-01","vehicle_type":"car","on_duty":false,"location_visibility":"fictional_zone_only"}'),
('EXH-NTF-003','SCN-FSD-003','Nearby help discovery','notification','assistance_status_notification','Assistance request marked resolved','prepared','Faisalabad','FICTIONAL-ZONE-C',now()-interval '5 hours','Sample status notification for the simulated assistance request.',array['EXH-ASSIST-001','EXH-PAT-001'], '{"channel":"in_app_preview","external_message_sent":false}'),
('EXH-COM-001','SCN-RWP-004','Community report review','community','community_report','Sample street-lighting observation','pending_review','Rawalpindi','FICTIONAL-ZONE-D',now()-interval '4 hours','A fictional observation submitted for the moderation walkthrough; not a real report.',array['EXH-MOD-001','EXH-NTF-004'], '{"category":"infrastructure","evidence_attached":false,"publicly_visible":false}'),
('EXH-MOD-001','SCN-RWP-004','Community report review','moderation','moderation_case','Sample moderator review','approved_in_demo','Rawalpindi','FICTIONAL-ZONE-D',now()-interval '3 hours','Simulated human review outcome. Approval in this sample does not verify a real-world event.',array['EXH-COM-001','EXH-NTF-004'], '{"reviewer":"DEMO-MODERATOR-01","decision":"approved","real_user":false}'),
('EXH-NTF-004','SCN-RWP-004','Community report review','notification','moderation_notification','Report review update','prepared','Rawalpindi','FICTIONAL-ZONE-D',now()-interval '3 hours','A fictional in-app notification associated with the sample moderation case.',array['EXH-COM-001','EXH-MOD-001'], '{"channel":"in_app_preview","external_message_sent":false}'),
('EXH-COM-002','SCN-MUX-005','Community report review','community','community_report','Sample blocked-route observation','needs_information','Multan','FICTIONAL-ZONE-E',now()-interval '2 hours','Fictional community observation awaiting additional information in the example workflow.',array['EXH-MOD-002'], '{"category":"road_hazard","evidence_attached":true,"publicly_visible":false}'),
('EXH-MOD-002','SCN-MUX-005','Community report review','moderation','moderation_case','Sample request for more information','needs_information','Multan','FICTIONAL-ZONE-E',now()-interval '90 minutes','Illustrative moderator action requesting clarification; no real reporter exists.',array['EXH-COM-002'], '{"reviewer":"DEMO-MODERATOR-02","decision":"needs_information","real_user":false}'),
('EXH-ADM-001','SCN-OPS-006','Admin governance','admin','team_member','Sample senior moderator','active_in_demo','Lahore','FICTIONAL-ADMIN-ZONE',now()-interval '1 hour','Fictional staff profile used to illustrate role and permission displays.',array['EXH-ADM-002'], '{"display_name":"Demo Moderator A","role":"senior_moderator","permissions":["reports.read","verification.review"]}'),
('EXH-ADM-002','SCN-OPS-006','Admin governance','admin','audit_event','Sample moderation audit event','recorded_in_demo','Lahore','FICTIONAL-ADMIN-ZONE',now()-interval '45 minutes','Fictional audit event, kept outside the real append-only admin audit trail.',array['EXH-ADM-001'], '{"action":"sample_report_reviewed","actor":"DEMO-MODERATOR-01","immutable_real_audit":false}'),
('EXH-PAT-002','SCN-GUJ-007','Patrol availability','patrol','patrol_unit','Sample patrol bike GUJ-DEMO-02','busy_in_demo','Gujranwala','FICTIONAL-ZONE-F',now()-interval '30 minutes','Fictional patrol motorcycle used to demonstrate fleet status cards.',array['EXH-ASSIST-002'], '{"unit_code":"GUJ-DEMO-02","vehicle_type":"motorcycle","on_duty":false,"location_visibility":"fictional_zone_only"}'),
('EXH-ASSIST-002','SCN-GUJ-007','Patrol availability','assistance','assistance_request','Sample roadside assistance request','assigned_in_demo','Gujranwala','FICTIONAL-ZONE-F',now()-interval '20 minutes','Fictional roadside assistance request linked to a sample patrol unit.',array['EXH-PAT-002','EXH-NTF-005'], '{"category":"vehicle_breakdown","dispatcher_approval":"simulated","real_dispatch":false}'),
('EXH-NTF-005','SCN-GUJ-007','Patrol availability','notification','assistance_assignment_notification','A sample unit was assigned','prepared','Gujranwala','FICTIONAL-ZONE-F',now()-interval '15 minutes','Sample assignment update; no real patrol officer or requester was contacted.',array['EXH-PAT-002','EXH-ASSIST-002'], '{"channel":"in_app_preview","external_message_sent":false}'),
('EXH-FAC-004','SCN-SKT-008','Nearby help discovery','facility','pharmacy_listing','Sample pharmacy listing','directory_example','Sialkot','FICTIONAL-ZONE-G',now()-interval '10 minutes','Fictional pharmacy entry for the nearby-facility category walkthrough.',array['EXH-ASSIST-003'], '{"category":"pharmacy","distance_km":0.8,"operational_status":"not_verified"}'),
('EXH-ASSIST-003','SCN-SKT-008','Nearby help discovery','assistance','assistance_request','Sample medical assistance request','pending_in_demo','Sialkot','FICTIONAL-ZONE-G',now()-interval '5 minutes','Fictional medical-help request. It is not dispatched and does not represent a real emergency.',array['EXH-FAC-004'], '{"category":"medical_help","real_dispatch":false}')
on conflict (id) do update set
  scenario_id=excluded.scenario_id, workflow_group=excluded.workflow_group, feature=excluded.feature,
  record_type=excluded.record_type, title=excluded.title, status=excluded.status, city_label=excluded.city_label,
  fictional_zone=excluded.fictional_zone, occurred_at=excluded.occurred_at, summary=excluded.summary,
  related_ids=excluded.related_ids, payload=excluded.payload, synthetic=true,
  publication_status='exhibition_only',
  disclaimer='SYNTHETIC EXHIBITION DATA — NOT A REAL PERSON, EVENT, FACILITY, PATROL, REQUEST, OR LOCATION',
  dataset_version=excluded.dataset_version;
