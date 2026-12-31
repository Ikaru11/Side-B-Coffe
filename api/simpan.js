const ID_ADMIN = "admin";                  // ganti
const PW_ADMIN = "admin123";   // ganti

export default async function handler(req, res) {
  const e = process.env;
  if (req.method !== "POST") return res.status(405).end();
  const { id, sandi, path, isi } = req.body || {};

  if (id !== ID_ADMIN || sandi !== PW_ADMIN) {
    await new Promise(r => setTimeout(r, 1500));
    return res.status(401).json({ pesan: "ID atau password salah." });
  }
  if (!path) return res.status(200).json({ ok: true });
  if (path !== "data.json" && !/^foto\/[\d-]+\.jpg$/.test(path)) {
    return res.status(400).json({ pesan: "File tidak diizinkan." });
  }

  const url = `https://api.github.com/repos/${e.VERCEL_GIT_REPO_OWNER}/${e.VERCEL_GIT_REPO_SLUG}/contents/${path}`;
  const headers = { Authorization: `Bearer ${e.GITHUB_TOKEN}`, Accept: "application/vnd.github+json" };
  const cabang = e.VERCEL_GIT_COMMIT_REF || "main";

  const lama = await fetch(`${url}?ref=${encodeURIComponent(cabang)}`, { headers });
  const sha = lama.ok ? (await lama.json()).sha : undefined;

  const r = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({ message: `Ubah ${path} dari admin`, content: isi, sha, branch: cabang })
  });

  return res.status(r.ok ? 200 : 502)
    .json(r.ok ? { ok: true } : { pesan: `GitHub menolak (${r.status}). Cek GITHUB_TOKEN di Vercel.` });
}
