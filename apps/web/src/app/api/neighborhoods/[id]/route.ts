import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const sb = createClient(url, key);

  const { data: neighborhood, error } = await sb
    .from("neighborhoods")
    .select("*")
    .eq("neighborhood_id", params.id)
    .single();

  if (error || !neighborhood) {
    return NextResponse.json({ error: "Neighborhood not found" }, { status: 404 });
  }

  const { data: schools } = await sb
    .from("schools")
    .select("*")
    .eq("nearest_neighborhood_id", params.id)
    .order("name", { ascending: true });

  const { data: incidents } = await sb
    .from("incidents")
    .select("*")
    .eq("neighborhood_id", params.id)
    .order("occurred_at", { ascending: false })
    .limit(20);

  return NextResponse.json({
    ...neighborhood,
    schools: schools || [],
    incidents: incidents || [],
  });
}
