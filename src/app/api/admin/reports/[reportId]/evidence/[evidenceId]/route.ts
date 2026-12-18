import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BUCKET = "community-report-evidence";
const SIGNED_URL_TTL_SECONDS = 60;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reportId: string; evidenceId: string }> },
) {
  const { reportId, evidenceId } = await params;
  if (!UUID.test(reportId) || !UUID.test(evidenceId)) {
    return NextResponse.json({ error: "Evidence not found." }, { status: 404 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
    }

    const { data: canReview, error: accessError } = await supabase.rpc("can_review_community_report", {
      p_report_id: reportId,
    });
    if (accessError || !canReview) {
      return NextResponse.json({ error: "Unconflicted moderator access is required for this report." }, { status: 403 });
    }

    const { data: evidence, error: evidenceError } = await supabase
      .from("community_report_evidence")
      .select("id,report_id,object_path")
      .eq("id", evidenceId)
      .eq("report_id", reportId)
      .maybeSingle();

    if (evidenceError || !evidence) {
      return NextResponse.json({ error: "Evidence not found." }, { status: 404 });
    }

    const { data: signed, error: signingError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(evidence.object_path, SIGNED_URL_TTL_SECONDS);

    if (signingError || !signed?.signedUrl) {
      return NextResponse.json({ error: "The private evidence file could not be opened." }, { status: 404 });
    }

    const { error: auditError } = await supabase.rpc("log_community_report_evidence_access", {
      p_evidence_id: evidence.id,
    });
    if (auditError) {
      return NextResponse.json({ error: "Evidence access could not be audited; file access was blocked." }, { status: 503 });
    }

    return NextResponse.redirect(signed.signedUrl, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json({ error: "Unable to authorize evidence access." }, { status: 500 });
  }
}
