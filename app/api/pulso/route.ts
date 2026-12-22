import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** Consulta diária do cron da Vercel, para o plano gratuito do Supabase não pausar o projeto por falta de uso. */
export async function GET() {
  const { error } = await supabase.from("day_progress").select("day").limit(1);
  return Response.json({ ok: !error }, { status: error ? 502 : 200 });
}
