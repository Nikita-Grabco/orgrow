import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { getSupabaseClient } from "@/services/supabase-client";
import { useAuth } from "@/store/auth-store";

/**
 * ¿Tiene esta cuenta el permiso de inversiones? Lee su propia fila de `feature_access`
 * (RLS: solo puede ver la suya). Si falta la tabla, la fila o hay un error, es "no".
 * Esto solo decide lo que se ENSEÑA; el servidor de cotizaciones lo vuelve a comprobar.
 */
export async function fetchInvestmentsAccess(client: SupabaseClient): Promise<boolean> {
  const { data, error } = await client
    .from("feature_access")
    .select("investments")
    .limit(1)
    .maybeSingle();
  if (error) return false;
  return (data as { investments?: unknown } | null)?.investments === true;
}

/** `null` mientras se comprueba; después `true` o `false`. */
export function useInvestmentsAccess(): boolean | null {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState<{ userId: string | null; allowed: boolean } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchInvestmentsAccess(getSupabaseClient())
      .then((allowed) => !cancelled && setState({ userId, allowed }))
      .catch(() => !cancelled && setState({ userId, allowed: false }));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return state && state.userId === userId ? state.allowed : null;
}
