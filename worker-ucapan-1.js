/**
 * Cloudflare Worker - Ucapan & Doa (Undangan Edo & Destri)
 * Format Service Worker (tanpa export) - lebih kompatibel di dashboard
 *
 * Cara pakai:
 * 1. Buat / buka Worker di Cloudflare Dashboard
 * 2. Hapus semua kode lama
 * 3. Paste SELURUH kode ini
 * 4. Deploy
 * 5. Buat D1 Database, jalankan SQL CREATE TABLE
 * 6. Bind D1 dengan nama variabel: DB
 */

addEventListener("fetch", (event) => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(request.url);

  // GET /api/ucapan → ambil semua ucapan
  if (request.method === "GET" && url.pathname === "/api/ucapan") {
    try {
      const { results } = await DB.prepare(
        "SELECT id, nama, jumlah, kehadiran, ucapan, waktu FROM ucapan ORDER BY id DESC LIMIT 200"
      ).all();
      return new Response(JSON.stringify(results || []), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  }

  // POST /api/ucapan → simpan ucapan baru
  if (request.method === "POST" && url.pathname === "/api/ucapan") {
    try {
      const body = await request.json();
      const nama = (body.nama || "").trim().slice(0, 80);
      const jumlah = (body.jumlah || "1").toString().slice(0, 10);
      const kehadiran = body.kehadiran === "Tidak Hadir" ? "Tidak Hadir" : "Hadir";
      const ucapan = (body.ucapan || "").trim().slice(0, 500);
      const waktu = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });

      if (!nama) {
        return new Response(JSON.stringify({ error: "Nama wajib diisi" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      await DB.prepare(
        "INSERT INTO ucapan (nama, jumlah, kehadiran, ucapan, waktu) VALUES (?, ?, ?, ?, ?)"
      )
        .bind(nama, jumlah, kehadiran, ucapan, waktu)
        .run();

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  }

  return new Response("Undangan Edo & Destri - API Ucapan OK", {
    headers: corsHeaders,
  });
}
