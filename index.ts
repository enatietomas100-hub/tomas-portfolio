// Supabase Edge Function: sends a notification email after a visitor message is saved.
// Configure RESEND_API_KEY and NOTIFICATION_EMAIL as Supabase Function secrets.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] as string);
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const recipient = Deno.env.get("NOTIFICATION_EMAIL");
    if (!resendKey || !recipient) throw new Error("Email notification secrets are not configured.");

    const body = await req.json();
    const name = String(body.name ?? "").trim().slice(0, 100);
    const email = String(body.email ?? "").trim().slice(0, 254);
    const message = String(body.message ?? "").trim().slice(0, 5000);
    if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: "Please provide a valid name, email, and message." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Tomas Portfolio <onboarding@resend.dev>",
        to: [recipient],
        reply_to: email,
        subject: `New portfolio message from ${name}`,
        html: `<h2>New message from your portfolio</h2><p><b>Name:</b> ${escapeHtml(name)}</p><p><b>Email:</b> ${escapeHtml(email)}</p><p><b>Message:</b></p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Email provider rejected the notification.");

    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("notify-message error:", error);
    return new Response(JSON.stringify({ error: "Email notification failed. Check the Edge Function logs and email settings." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
