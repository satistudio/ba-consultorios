// Cuenta los toques a los botones de WhatsApp de la web (para el resumen
// diario por Telegram). La web lo llama con navigator.sendBeacon al mismo
// tiempo que empuja whatsapp_click al dataLayer. No guarda nada del visitante.
//
// Si la visita llegó desde un anuncio de Google (cookie ba_src=google, la pone
// el script del <head> de index.html al ver gclid o utm_source=google), el
// toque se cuenta como "google" en vez de "web".

import { AvisosEnv, fechaAR, sumar } from "../_lib/avisos";

const ORIGENES_OK = new Set(["https://baconsultoriosmedicos.com.ar", "https://www.baconsultoriosmedicos.com.ar"]);

export const onRequestPost: PagesFunction<AvisosEnv> = async ({ request, env, waitUntil }) => {
  const origen = request.headers.get("Origin") ?? "";
  const esVistaPrevia = /^https:\/\/[a-z0-9-]+\.ba-consultorios-3da\.pages\.dev$/.test(origen);
  const campo = /(?:^|;\s*)ba_src=google(?:;|$)/.test(request.headers.get("Cookie") ?? "") ? "google" : "web";
  // Las vistas previas no suman: así las pruebas no inflan el número real.
  if (ORIGENES_OK.has(origen)) waitUntil(sumar(env, `wa:${fechaAR()}`, campo));
  else if (!esVistaPrevia) return new Response(null, { status: 403 });
  return new Response(null, { status: 204 });
};
