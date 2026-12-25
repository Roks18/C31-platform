import { createClient } from "npm:@supabase/supabase-js@2";

const MAX_BODY_BYTES = 8000;
const MAX_ANSWER_BYTES = 4000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

function reply(status: number, data: unknown) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function readLimitedJson(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Corps de requête absent.");

  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("Requête trop volumineuse.");
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }

  return JSON.parse(new TextDecoder().decode(bytes));
}

async function sha256(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return reply(405, { error: "Méthode non autorisée." });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publicKey =
      Deno.env.get("SUPABASE_ANON_KEY") ??
      Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    const serviceKey =
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
      Deno.env.get("SUPABASE_SECRET_KEY");
    const salt = Deno.env.get("RATE_LIMIT_IP_SALT");

    if (!supabaseUrl || !publicKey || !serviceKey || !salt) {
      return reply(500, { error: "Configuration serveur incomplète." });
    }

    const ip = request.headers.get("cf-connecting-ip");
    if (!ip || ip.length > 100) {
      return reply(503, {
        error: "Vérification anti-abus indisponible. Réessaie plus tard.",
      });
    }

    const body = await readLimitedJson(request);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return reply(400, { error: "Corps de requête invalide." });
    }

    const exerciseId = body.exercise_id;
    const answer = body.answer;
    const action = body.action === undefined ? "check" : body.action;

    if (
      typeof exerciseId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(exerciseId)
    ) {
      return reply(400, { error: "Identifiant d'activité invalide." });
    }

    if (action !== "check" && action !== "submit") {
      return reply(400, { error: "Action inconnue." });
    }

    if (answer === undefined || answer === null) {
      return reply(400, { error: "Réponse manquante." });
    }

    const answerBytes = new TextEncoder().encode(JSON.stringify(answer)).length;
    if (answerBytes > MAX_ANSWER_BYTES) {
      return reply(413, { error: "Réponse trop volumineuse." });
    }

    let userId: string | null = null;
    const authorization = request.headers.get("authorization") ?? "";
    const token = authorization.replace(/^Bearer\s+/i, "");

    if (token && token !== publicKey) {
      const authClient = createClient(supabaseUrl, publicKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await authClient.auth.getUser(token);

      if (error || !data.user) {
        return reply(401, { error: "Session utilisateur invalide." });
      }
      userId = data.user.id;
    }

    const ipHash = await sha256(`${salt}:${ip}`);
    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const rpcName =
      action === "submit"
        ? "submit_learning_exercise_secure"
        : "check_learning_exercise_secure";

    const { data, error } = await adminClient.rpc(rpcName, {
      p_exercise_id: exerciseId,
      p_answer: answer,
      p_user_id: userId,
      p_ip_hash: ipHash,
    });

    if (error) {
      console.error("Exercise RPC error:", error.message);
      return reply(400, { error: "Impossible de traiter cette réponse." });
    }

    if (data?.rate_limited) {
      return reply(429, {
        error: data.message ?? "Trop de tentatives. Réessaie plus tard.",
        rate_limited: true,
      });
    }

    return reply(200, data);
  } catch (error) {
    console.error("Exercise function error:", error);
    const message =
      error instanceof Error ? error.message : "Erreur interne.";
    const status = message.includes("volumineuse") ? 413 : 400;
    return reply(status, { error: message });
  }
});
