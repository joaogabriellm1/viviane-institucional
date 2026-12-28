import { defineMiddleware } from "astro:middleware";

// Valide a origem pública e permita também a URL do próprio Worker para prévias.
export const onRequest = defineMiddleware(async (context, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(context.request.method.toUpperCase())) {
    const origin = context.request.headers.get("origin");
    const site = new URL(process.env.SITE_URL || "https://viviane.criativiarte.com.br").origin;
    const localDevelopment = import.meta.env.DEV && origin === context.url.origin;
    const workerPreview = context.url.hostname.endsWith(".workers.dev") && origin === context.url.origin;
    if (!origin || (origin !== site && !localDevelopment && !workerPreview)) {
      return Response.json({ message: "Origem não autorizada." }, {
        status: 403, headers: { "Cache-Control": "no-store" },
      });
    }
  }
  return next();
});
