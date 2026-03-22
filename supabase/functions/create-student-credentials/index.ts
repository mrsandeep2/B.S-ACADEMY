import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Verify caller is admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data: { user: caller } } = await anonClient.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (!caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { start = 1, end = 500 } = await req.json().catch(() => ({}));
    const created: string[] = [];
    const skipped: string[] = [];
    const errors: string[] = [];

    // Process in parallel batches of 10
    const batchSize = 10;
    for (let batchStart = start; batchStart <= end; batchStart += batchSize) {
      const batchEnd = Math.min(batchStart + batchSize - 1, end);
      const promises = [];

      for (let i = batchStart; i <= batchEnd; i++) {
        promises.push(createStudent(supabase, i, created, skipped, errors));
      }

      await Promise.all(promises);
    }

    return new Response(
      JSON.stringify({
        success: true,
        summary: { created: created.length, skipped: skipped.length, errors: errors.length },
        lastProcessed: end,
        created, skipped, errors,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function createStudent(
  supabase: any, i: number,
  created: string[], skipped: string[], errors: string[]
) {
  const admissionNo = `BSA${String(i).padStart(3, "0")}`;
  const email = `${admissionNo.toLowerCase()}@balsanskar.local`;

  try {
    // Check if already exists
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("admission_no", admissionNo)
      .maybeSingle();

    if (existing) { skipped.push(admissionNo); return; }

    const { data: userData, error: createError } =
      await supabase.auth.admin.createUser({
        email,
        password: "202627",
        email_confirm: true,
        user_metadata: { full_name: admissionNo },
      });

    if (createError) {
      if (createError.message?.includes("already been registered")) {
        skipped.push(admissionNo);
      } else {
        errors.push(`${admissionNo}: ${createError.message}`);
      }
      return;
    }

    const userId = userData.user.id;

    await Promise.all([
      supabase.from("profiles")
        .update({ admission_no: admissionNo, full_name: admissionNo })
        .eq("user_id", userId),
      supabase.from("user_roles")
        .upsert({ user_id: userId, role: "student" }, { onConflict: "user_id,role" }),
    ]);

    created.push(admissionNo);
  } catch (e) {
    errors.push(`${admissionNo}: ${e.message}`);
  }
}
