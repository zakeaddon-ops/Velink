// Credit: Velink dibuat oleh Khai (https://github.com/zakeaddon-ops).
import crypto from "node:crypto";
import { createAdminSessionCookie } from "../lib/admin-auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const adminPassword = process.env.ADMIN_PASSWORD || "";
  if (!adminPassword) {
    return res.status(503).json({ error: "Environment variable ADMIN_PASSWORD belum diatur di Vercel." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const inputPassword = typeof body?.password === "string" ? body.password : "";
  const expected = Buffer.from(adminPassword, "utf8");
  const provided = Buffer.from(inputPassword, "utf8");
  const valid = expected.length === provided.length && crypto.timingSafeEqual(expected, provided);
  if (!valid) return res.status(401).json({ error: "Password admin salah." });

  res.setHeader("Set-Cookie", createAdminSessionCookie(adminPassword));
  return res.status(200).json({ ok: true, expiresIn: 8 * 60 * 60 });
}
