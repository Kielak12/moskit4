/**
 * POST /api/measurements  -> save measurement request
 */
export const onRequestPost = async ({ request, env }) => {
  try {
    const data = await request.formData();
    const name = (data.get("name") || "").toString().trim();
    const phone = (data.get("phone") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const city = (data.get("city") || "").toString().trim();
    const type = (data.get("type") || "").toString().trim();
    const qty  = parseInt((data.get("qty") || "0").toString(), 10);
    const date = (data.get("date") || "").toString().trim();
    const notes = (data.get("notes") || "").toString().trim();

    if(!name || !phone || !city || !type || !qty || !date){
      return new Response(JSON.stringify({ok:false, error:"missing_fields"}), { status: 400, headers:{'Content-Type':'application/json'} });
    }

    const stmt = `INSERT INTO measurements (name, phone, email, city, type, qty, date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    await env.DB.prepare(stmt).bind(name, phone, email, city, type, qty, date, notes).run();

    return new Response(JSON.stringify({ok:true}), { headers:{'Content-Type':'application/json'} });
  } catch (e) {
    return new Response(JSON.stringify({ok:false, error: e.message}), { status: 500, headers:{'Content-Type':'application/json'} });
  }
};