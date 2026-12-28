import raw from "@/content/site-content.json";
import keys from "@/utils/site-content-keys.json";

function ordered(group: Record<string, Record<string, string>>, order: Record<string, string[]>) {
  return Object.fromEntries(Object.entries(order).map(([section, fields]) =>
    [section, fields.map(field => group[section][field])])) as Record<string, string[]>;
}
const home = ordered(raw.home, keys.home);
const about = ordered(raw.about, keys.about);
const content = { ...raw, home, about, pages: ordered(raw.pages, keys.pages) };

export { content };
export const siteContent = raw;
export const homeHero = raw.home.hero;
export const navigation = [
  { label: "Início", href: "/" },
  { label: "Sobre", href: "/sobre/" },
  { label: "Serviços", href: "/servicos/" },
  { label: "Blog", href: "/blog/" },
  { label: "Contato", href: "/contato/" },
  { label: "Trabalhe Conosco", href: "/trabalhe-conosco/" },
];
export const socialLinks = [
  { icon: "instagram", url: "https://www.instagram.com/" },
  { icon: "linkedin", url: "https://www.linkedin.com/in/" },
  { icon: "facebook", url: "https://www.facebook.com/" },
  { icon: "tiktok", url: "https://www.tiktok.com/" },
];
export const socialUrl = (index: number) => socialLinks[index].url + (index === 3 ? "@" : "") + content.contact.socials[index].replace("@", "") + "/";
export const whatsappUrl = (phone = content.contact.phones[0]) =>
  "https://wa.me/55" + phone.replace(/\D/g, "");
export const phoneUrl = (phone: string) => "tel:+55" + phone.replace(/\D/g, "");
export const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(content.contact.address);
export const paragraphs = (text: string) => text.split(/\n\s*\n/).filter(Boolean);

export function highlight(text: string, phrase: string) {
  const index = text.indexOf(phrase);
  return index < 0 ? [text, "", ""] : [text.slice(0,index), phrase, text.slice(index + phrase.length)];
}
