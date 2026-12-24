const reopening = Date.parse("2026-12-28T00:00:00-03:00");

export default {
  fetch(request, env) {
    const { hostname } = new URL(request.url);
    if (hostname.endsWith(".pages.dev") && Date.now() < reopening) {
      return new Response(null, {
        status: 303,
        headers: {
          Location: "https://bidulog.com.br/",
          "Cache-Control": "no-store",
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
