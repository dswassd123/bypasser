export default async (req, context) => {
  const url = new URL(req.url).searchParams.get('url');

  if (!url) {
    return Response.json({ error: 'Keine URL angegeben.' }, { status: 400 });
  }

  // Versuch 1: bypass.vip
  try {
    const res = await fetch('https://bypass.vip/api?url=' + encodeURIComponent(url), {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' }
    });
    const data = await res.json();
    if (data.result || data.destination) {
      return Response.json({ result: data.result || data.destination });
    }
    if (data.error) throw new Error(data.error);
  } catch (e1) {
    // weiter zu Versuch 2
  }

  // Versuch 2: api.bypass.vip
  try {
    const res = await fetch('https://api.bypass.vip/?url=' + encodeURIComponent(url), {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' }
    });
    const data = await res.json();
    if (data.status === 'success' && data.result) {
      return Response.json({ result: data.result });
    }
    if (data.message) throw new Error(data.message);
  } catch (e2) {
    // weiter zu Versuch 3
  }

  // Versuch 3: bypass.city API
  try {
    const res = await fetch('https://bypass.city/api?url=' + encodeURIComponent(url), {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' }
    });
    const data = await res.json();
    if (data.result || data.destination || data.bypassed_url) {
      return Response.json({ result: data.result || data.destination || data.bypassed_url });
    }
  } catch (e3) {
    // alle Versuche fehlgeschlagen
  }

  return Response.json({ error: 'Dieser Link konnte nicht umgangen werden. Möglicherweise nicht unterstützt.' }, { status: 422 });
};

export const config = { path: '/api/bypass' };
