// 방문자 수. GET은 읽기만, POST는 오늘 수를 1 올린다. DB는 Pages 설정의 D1 바인딩 DB(ncmh-menu-visits).
// ponytail: 누구나 POST로 숫자를 올릴 수 있다. 동료용 장식이라 막지 않음, 문제가 되면 IP당 하루 1회로 제한.
export async function onRequest({ request, env }) {
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜
  if (request.method === "POST")
    await env.DB.prepare("INSERT INTO visits(day, n) VALUES(?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1").bind(day).run();
  const r = await env.DB.prepare("SELECT COALESCE(SUM(CASE WHEN day = ? THEN n END), 0) AS today, COALESCE(SUM(n), 0) AS total FROM visits").bind(day).first();
  return Response.json(r, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });
}
