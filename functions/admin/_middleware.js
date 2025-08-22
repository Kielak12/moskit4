export const onRequest = async ({ request, next }) => {
  const auth = request.headers.get("Authorization") || "";
  const expected = "Basic " + btoa("123:123");
  if (auth !== expected) {
    return new Response("Unauthorized", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Admin"' },
    });
  }
  return next();
};