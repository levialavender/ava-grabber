// server.js
import express from "express";
import cors from "cors";
import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_, res) => res.json({ ok: true }));

app.get("/api/avatar/:userId", async (req, res) => {
  const userId = req.params.userId;
  try {
    const avatarApi = `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=720x720&format=Png&isCircular=false`;
    const avatarRes = await fetch(avatarApi);
    const avatarJson = await avatarRes.json();
    const avatarUrl = avatarJson?.data?.[0]?.imageUrl;
    if (!avatarUrl) return res.status(404).json({ error: "Avatar tidak ditemukan." });
    const userRes = await fetch(`https://users.roblox.com/v1/users/${userId}`);
    const userJson = await userRes.json();
    res.json({
      avatarUrl,
      username: userJson?.name || "unknown",
      displayName: userJson?.displayName || "unknown",
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Gagal mengambil data avatar." });
  }
});

app.post("/download", async (req, res) => {
  try {
    const { imageUrl, filename = "avatar" } = req.body || {};
    if (!imageUrl) return res.status(400).send("imageUrl required");
    const resp = await fetch(imageUrl);
    if (!resp.ok) return res.status(400).send("Invalid image URL");
    const buf = Buffer.from(await resp.arrayBuffer());
    const jpeg = await sharp(buf).jpeg().toBuffer();
    const safe = String(filename).replace(/[^a-z0-9-_]/gi, "_");
    res.set({
      "Content-Type": "image/jpeg",
      "Content-Disposition": `attachment; filename="${safe}.jpeg"`,
      "Cache-Control": "no-store"
    });
    res.send(jpeg);
  } catch (e) {
    console.error(e);
    res.status(500).send("Failed to fetch or convert image");
  }
});

app.listen(PORT, () => console.log("listening on", PORT));
