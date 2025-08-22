export const onRequestGet = async ({ env }) => {
  const { results } = await env.DB.prepare("SELECT id, name, rating, content, created_at FROM reviews ORDER BY id DESC").all();
  return new Response(JSON.stringify(results || []), { headers:{'Content-Type':'application/json'} });
};