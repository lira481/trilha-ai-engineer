import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database";

// Endereço e chave pública do projeto. São visíveis no navegador por natureza; quem protege os dados são as regras do banco.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

export const supabase = createClient<Database>(url, key, { auth: { flowType: "pkce" } });
