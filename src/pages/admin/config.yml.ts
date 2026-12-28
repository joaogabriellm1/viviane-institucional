import type { APIRoute } from "astro";
import config from "@/cms/config.yml?raw";

export const prerender = true;

export const GET: APIRoute = () => {
  const additionsUrl = process.env.CMS_ADDITIONS_URL?.trim().replace(/\/$/, "");
  let yaml = config;

  if (additionsUrl) {
    // Only the configured Worker is allowed by the admin page's CSP.
    if (!/^https:\/\/auth\.criativiarte\.workers\.dev\/t\/[a-z0-9-]{1,32}$/.test(additionsUrl)) {
      throw new Error("CMS_ADDITIONS_URL deve ser a URL do site cadastrado no Worker Additions.");
    }

    const tokenAuth = "  auth_methods:\n    - token\n";
    if (!config.startsWith("backend:\n") || !config.includes(tokenAuth)) {
      throw new Error("A configuração de autenticação do CMS precisa ser atualizada.");
    }
    yaml = config.replace(tokenAuth, `  auth_type: additions\n  base_url: ${additionsUrl}\n`);
  }

  return new Response(yaml, { headers: { "Content-Type": "application/yaml; charset=utf-8" } });
};
