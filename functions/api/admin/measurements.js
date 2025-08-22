export const onRequestGet = async ({ env }) => {
  const { results } = await env.DB.prepare("SELECT id, name, phone, email, city, type, qty, date, notes, created_at FROM measurements ORDER BY id DESC").all();
  return new Response(JSON.stringify(results || []), { headers:{'Content-Type':'application/json'} });
};