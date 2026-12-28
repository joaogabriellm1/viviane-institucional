declare module "cloudflare:workers" {
  export const env: {
    SMTP_HOST?: string;
    SMTP_PORT?: string;
    SMTP_USER?: string;
    SMTP_PASSWORD?: string;
    SMTP_FROM?: string;
    CONTACT_TO?: string;
    CANDIDATURA_RATE_LIMIT: {
      limit(options: { key: string }): Promise<{ success: boolean }>;
    };
  };
}
