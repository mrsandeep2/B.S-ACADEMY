import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data: { user: caller } } = await anonClient.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (!caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: roleData } = await supabase
      .from("user_roles").select("role")
      .eq("user_id", caller.id).eq("role", "admin").maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { admission_no, full_name, phone, assigned_classes, subjects, is_mentor, edit_id } = body;

    // ── SUB-TEACHER (no login, no auth user) ──
    if (is_mentor === false) {
      if (edit_id) {
        const { error } = await supabase.from("teachers").update({
          full_name: full_name || "Sub-Teacher",
          phone: phone || "",
          assigned_classes: assigned_classes || [],
          subjects: subjects || [],
          subject: (subjects || [])[0] || "",
          assigned_class: (assigned_classes || [])[0] || "",
          is_mentor: false,
        }).eq("id", edit_id);

        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ success: true, action: "updated" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Create sub-teacher record with caller's user_id as placeholder
      const { error } = await supabase.from("teachers").insert({
        full_name: full_name || "Sub-Teacher",
        phone: phone || "",
        assigned_classes: assigned_classes || [],
        subjects: subjects || [],
        subject: (subjects || [])[0] || "",
        assigned_class: (assigned_classes || [])[0] || "",
        is_mentor: false,
        user_id: caller.id, // use admin's id as placeholder since user_id is NOT NULL
      });

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ success: true, action: "created_sub" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── MENTOR (with login credentials) ──
    if (!admission_no) {
      return new Response(JSON.stringify({ error: "admission_no is required for mentors" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const email = `${admission_no.toLowerCase()}@balsanskar.local`;

    // Check if teacher record already exists
    const { data: existingTeacher } = await supabase
      .from("teachers").select("id, user_id")
      .eq("admission_no", admission_no).maybeSingle();

    if (existingTeacher) {
      const { error: updateError } = await supabase.from("teachers").update({
        full_name: full_name || admission_no,
        phone: phone || "",
        assigned_classes: assigned_classes || [],
        subjects: subjects || [],
        subject: (subjects || [])[0] || "",
        assigned_class: (assigned_classes || [])[0] || "",
        is_mentor: true,
      }).eq("id", existingTeacher.id);

      if (updateError) {
        return new Response(JSON.stringify({ error: updateError.message }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ success: true, action: "updated", admission_no }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create auth user
    let userId: string;
    const { data: userData, error: createError } = await supabase.auth.admin.createUser({
      email,
      password: "201516",
      email_confirm: true,
      user_metadata: { full_name: full_name || admission_no },
    });

    if (createError) {
      if (createError.message?.includes("already been registered")) {
        const { data: { users } } = await supabase.auth.admin.listUsers();
        const existingUser = users?.find((u: any) => u.email === email);
        if (!existingUser) {
          return new Response(JSON.stringify({ error: "User exists but could not be found" }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        userId = existingUser.id;
      } else {
        return new Response(JSON.stringify({ error: createError.message }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      userId = userData.user.id;
    }

    // Create teacher record and set role
    await Promise.all([
      supabase.from("profiles")
        .update({ admission_no, full_name: full_name || admission_no })
        .eq("user_id", userId),
      supabase.from("teachers").insert({
        user_id: userId,
        admission_no,
        full_name: full_name || admission_no,
        email,
        phone: phone || "",
        assigned_classes: assigned_classes || [],
        subjects: subjects || [],
        subject: (subjects || [])[0] || "",
        assigned_class: (assigned_classes || [])[0] || "",
        is_mentor: true,
      }),
      supabase.from("user_roles")
        .upsert({ user_id: userId, role: "teacher" }, { onConflict: "user_id,role" }),
    ]);

    return new Response(
      JSON.stringify({ success: true, action: "created", admission_no }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
