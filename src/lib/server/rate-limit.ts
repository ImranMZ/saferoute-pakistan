import "server-only";

import { createHmac } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

let adminClient: SupabaseClient<Database> | null = null;

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secretKey) return null;

  adminClient ??= createClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return { client: adminClient, secretKey };
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Returns null only when the server-only Supabase service-role key is not
 * configured. Callers retain their conservative per-instance fallback then.
 * Database errors throw so a configured distributed limiter fails closed.
 */
export async function consumeDurableRateLimit(
  bucket: string,
  subject: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult | null> {
  const config = getAdminClient();
  if (!config) return null;

  const subjectHash = createHmac("sha256", config.secretKey)
    .update(subject)
    .digest("hex");

  const { data, error } = await config.client.rpc("consume_api_rate_limit", {
    p_bucket: bucket,
    p_subject_hash: subjectHash,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    throw new Error("Durable rate-limit check failed.");
  }

  const result = Array.isArray(data) ? data[0] : data;
  if (!result || typeof result.allowed !== "boolean") {
    throw new Error("Durable rate-limit returned an invalid result.");
  }

  return {
    allowed: result.allowed,
    retryAfterSeconds: Math.max(1, Number(result.retry_after_seconds) || 1),
  };
}
