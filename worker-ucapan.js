/**
 * Cloudflare Worker - Ucapan & Doa (Undangan Edo & Destri)
 * 
 * Cara pakai:
 * 1. Buat Worker baru di Cloudflare Dashboard
 * 2. Paste seluruh kode ini
 * 3. Buat D1 Database, jalankan SQL di bawah
 * 4. Bind D1 dengan nama variabel: DB
 * 5. Deploy
 */

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // GET /api/ucapan  → ambil semua ucapan
    if (request.method === "GET" && url.pathname === "/api/ucapan") {
      try {
        const { results } = await env.DB.prepare(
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

    // POST /api/ucapan  → simpan ucapan baru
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

        await env.DB.prepare(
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

    return new Response("Undangan Edo & Destri - API Ucapan", {
      headers: corsHeaders,
    });
  },
};
