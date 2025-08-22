/**
 * GET /api/reviews   -> list reviews (latest 20)
 * POST /api/reviews  -> add a review
 */
export const onRequestGet = async ({ env }) => {
  const { results } = await env.DB.prepare("SELECT id, name, rating, content, created_at FROM reviews ORDER BY id DESC LIMIT 20").all();
  return new Response(JSON.stringify(results || []), { headers:{'Content-Type':'application/json'} });
};

export const onRequestPost = async ({ request, env }) => {
  try {
    const data = await request.formData();
    const name = (data.get("name") || "").toString().trim();
    const content = (data.get("content") || "").toString().trim();
    const rating = parseInt((data.get("rating") || "5").toString(), 10);
    if(!name || !content || !(rating >=1 && rating <=5)){
      return new Response(JSON.stringify({ok:false, error:"invalid"}), { status:400, headers:{'Content-Type':'application/json'} });
    }
    await env.DB.prepare("INSERT INTO reviews (name, rating, content) VALUES (?, ?, ?)").bind(name, rating, content).run();
    return new Response(JSON.stringify({ok:true}), { headers:{'Content-Type':'application/json'} });
  } catch(e){
    return new Response(JSON.stringify({ok:false, error:e.message}), { status:500, headers:{'Content-Type':'application/json'} });
  }
};