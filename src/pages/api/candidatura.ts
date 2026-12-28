import type { APIRoute } from "astro";
import nodemailer from "nodemailer";
import { env } from "cloudflare:workers";
import content from "@/content/site-content.json";

export const prerender = false;
const maxFile = 5 * 1024 * 1024;
const reply = (status: number, message: string) =>
  Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  try {
    const address = request.headers.get("CF-Connecting-IP") || clientAddress || "unknown";
    const { success } = await env.CANDIDATURA_RATE_LIMIT.limit({ key: address });
    if (!success) return reply(429, "Muitas tentativas. Aguarde um minuto.");
  } catch {
    return reply(503, "O envio está indisponível no momento.");
  }
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data")) return reply(415, "Formato inválido.");
  if (Number(request.headers.get("content-length")) > maxFile + 32768) return reply(413, "O PDF deve ter até 5 MB.");
  if (!request.body) return reply(400, "Formulário inválido.");
  const reader = request.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxFile + 32768) { await reader.cancel(); return reply(413, "O PDF deve ter até 5 MB."); }
    chunks.push(new Uint8Array(value));
  }
  let form: FormData;
  try {
    form = await new Response(new Blob(chunks), { headers: { "content-type": request.headers.get("content-type")! } }).formData();
  } catch { return reply(400, "Formulário inválido."); }
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  const linkedin = String(form.get("linkedin") ?? "").trim();
  const resume = form.get("resume");
  if (form.get("website") || !name || name.length > 120 || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) ||
      email.length > 254 || !/^[\d\s()+-]{10,20}$/.test(phone) || linkedin.length > 300 ||
      !(resume instanceof File) || resume.size > maxFile || resume.size < 5 || resume.type !== "application/pdf") {
    return reply(422, "Confira os campos e envie um PDF de até 5 MB.");
  }
  if (linkedin && !/^https:\/\/(www\.)?linkedin\.com\/[^\s]+$/i.test(linkedin)) return reply(422, "Informe uma URL válida do LinkedIn.");
  const pdf = await resume.arrayBuffer();
  if (new TextDecoder().decode(pdf.slice(0,5)) !== "%PDF-") return reply(422, "O arquivo precisa ser um PDF válido.");
  try {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, CONTACT_TO } = env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) return reply(503, "O envio está indisponível no momento.");
    const port = Number(SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
      connectionTimeout: 10000, socketTimeout: 20000,
    });
    await transport.sendMail({
      from: { name: "Viviane Parreira — Site", address: SMTP_FROM },
      to: CONTACT_TO || content.contact.email,
      replyTo: email,
      subject: "Candidatura pelo site",
      text: `Nome: ${name}\nE-mail: ${email}\nWhatsApp: ${phone}\nLinkedIn: ${linkedin || "Não informado"}`,
      attachments: [{ filename: "curriculo.pdf", content: Buffer.from(pdf), contentType: "application/pdf" }],
    });
    return reply(200, "Candidatura enviada com sucesso.");
  } catch { return reply(503, "Não foi possível enviar agora. Tente novamente mais tarde."); }
};
