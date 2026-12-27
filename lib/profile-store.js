import { getRedisConfig, redisCommand } from "./upstash.js";

const PROFILE_KEY = "velink:profile";
const THEMES = new Set(["neo", "dark", "pastel", "glass"]);

export const DEFAULT_PROFILE = {
  name: "Nama Kamu",
  username: "@username",
  bio: "Semua yang kamu cari, ada di sini ✨",
  photoUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=velink-demo",
  theme: "neo",
  musicUrl: "",
  links: [
    { id: "whatsapp", label: "Chat WhatsApp", url: "https://example.com/whatsapp", icon: "💬" },
    { id: "store", label: "Web Store", url: "https://example.com/store", icon: "🛍️" },
    { id: "topup", label: "Top Up Game", url: "https://example.com/topup", icon: "🎮" },
    { id: "bot", label: "Sewa Bot", url: "https://example.com/bot", icon: "🤖" },
    { id: "instagram", label: "Instagram", url: "https://instagram.com/", icon: "📸" },
    { id: "tiktok", label: "TikTok", url: "https://tiktok.com/", icon: "🎵" },
  ],
};

function validUrl(value, { optional = false, httpsOnly = false } = {}) {
  if (optional && value === "") return true;
  try {
    const url = new URL(value);
    return httpsOnly ? url.protocol === "https:" : ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

export function validateProfile(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Data profil tidak valid.");
  }
  const { name, username, bio, photoUrl, theme, musicUrl, links } = input;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
    throw new Error("Nama wajib diisi (maksimal 80 karakter).");
  }
  if (typeof username !== "string" || !/^@?[a-zA-Z0-9._-]{1,39}$/.test(username.trim())) {
    throw new Error("Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.");
  }
  if (typeof bio !== "string" || bio.length > 280) {
    throw new Error("Bio maksimal 280 karakter.");
  }
  if (typeof photoUrl !== "string" || !validUrl(photoUrl, { httpsOnly: true })) {
    throw new Error("Foto profil harus menggunakan URL HTTPS yang valid.");
  }
  if (!THEMES.has(theme)) throw new Error("Tema tidak valid.");
  if (typeof musicUrl !== "string" || !validUrl(musicUrl, { optional: true, httpsOnly: true })) {
    throw new Error("Link musik harus menggunakan URL HTTPS yang valid.");
  }
  if (!Array.isArray(links) || links.length > 30) {
    throw new Error("Daftar link tidak valid (maksimal 30 link).");
  }
  const ids = new Set();
  const cleanLinks = links.map(link => {
    if (!link || typeof link !== "object" || Array.isArray(link)) {
      throw new Error("Data link tidak valid.");
    }
    const id = String(link.id || "");
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id) || ids.has(id)) {
      throw new Error("ID link tidak valid atau duplikat.");
    }
    ids.add(id);
    if (typeof link.label !== "string" || !link.label.trim() || link.label.trim().length > 60) {
      throw new Error("Label link wajib diisi (maksimal 60 karakter).");
    }
    if (typeof link.url !== "string" || link.url.length > 2048 || !validUrl(link.url)) {
      throw new Error("Setiap link harus memiliki URL HTTP atau HTTPS yang valid.");
    }
    if (typeof link.icon !== "string" || link.icon.length > 16) {
      throw new Error("Ikon link maksimal 16 karakter.");
    }
    return { id, label: link.label.trim(), url: link.url, icon: link.icon };
  });

  return {
    name: name.trim(),
    username: username.trim().startsWith("@") ? username.trim() : `@${username.trim()}`,
    bio,
    photoUrl,
    theme,
    musicUrl,
    links: cleanLinks,
  };
}

export async function readProfile() {
  const config = getRedisConfig();
  if (!config) return { profile: DEFAULT_PROFILE, storageAvailable: false };
  const stored = await redisCommand(config, ["GET", PROFILE_KEY]);
  if (stored === null) return { profile: DEFAULT_PROFILE, storageAvailable: true };
  try {
    return { profile: validateProfile(JSON.parse(stored)), storageAvailable: true };
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error("Data profil di Redis tidak valid.");
    throw error;
  }
}

export async function saveProfile(input) {
  const profile = validateProfile(input);
  const config = getRedisConfig();
  if (!config) throw new Error("Upstash Redis belum dikonfigurasi.");
  await redisCommand(config, ["SET", PROFILE_KEY, JSON.stringify(profile)]);
  return profile;
}

export async function readClickCounts(linkIds) {
  const config = getRedisConfig();
  if (!config) throw new Error("Upstash Redis belum dikonfigurasi.");
  if (!linkIds.length) return {};
  const values = await Promise.all(linkIds.map(id => redisCommand(config, ["GET", `velink:clicks:${id}`])));
  return Object.fromEntries(linkIds.map((id, index) => [id, Number(values[index] || 0)]));
}
