-- Add a safe, isolated SOS walkthrough record to the exhibition dataset.
alter table public.exhibition_synthetic_records
  drop constraint if exists exhibition_synthetic_records_feature_check;
alter table public.exhibition_synthetic_records
  add constraint exhibition_synthetic_records_feature_check
  check (feature in ('journey','ride_safety','sos','facility','assistance','patrol','community','moderation','notification','admin'));

insert into public.exhibition_synthetic_records
(id, scenario_id, workflow_group, feature, record_type, title, status, city_label, fictional_zone, occurred_at, summary, related_ids, payload)
values
('EXH-SOS-001','SCN-SOS-009','SOS message preparation','sos','sos_preview','Sample SOS message preparation','prepared_in_demo','Faisalabad','FICTIONAL-SOS-ZONE',now()-interval '12 minutes','A fictional SOS preview demonstrates how a user can review an emergency message before choosing whether to share it. No real emergency was raised and no contact was notified.',array['EXH-NTF-006'], '{"trusted_contact":"DEMO-CONTACT-01","location":"fictional_zone_only","external_message_sent":false,"dispatch_requested":false}'),
('EXH-NTF-006','SCN-SOS-009','SOS message preparation','notification','sos_preview_notification','Sample SOS preview reminder','preview_only','Faisalabad','FICTIONAL-SOS-ZONE',now()-interval '11 minutes','A synthetic notification preview linked to the fictional SOS workflow. No message was delivered.',array['EXH-SOS-001'], '{"channel":"in_app_preview","external_message_sent":false}')
on conflict (id) do update set
  scenario_id=excluded.scenario_id, workflow_group=excluded.workflow_group, feature=excluded.feature,
  record_type=excluded.record_type, title=excluded.title, status=excluded.status, city_label=excluded.city_label,
  fictional_zone=excluded.fictional_zone, occurred_at=excluded.occurred_at, summary=excluded.summary,
  related_ids=excluded.related_ids, payload=excluded.payload, synthetic=true,
  publication_status='exhibition_only',
  disclaimer='SYNTHETIC EXHIBITION DATA — NOT A REAL PERSON, EVENT, FACILITY, PATROL, REQUEST, OR LOCATION',
  dataset_version=excluded.dataset_version;