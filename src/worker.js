// Sends each FewerScreen address to the right part of the site.
//   desk.fewerscreen.com   -> the sales desk (files in site/desk/)
//   quotes.fewerscreen.com -> the homeowner quote pages (files in site/)
// Any other address (like the old workers.dev link) is served as before.
const DESK = "desk.fewerscreen.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname;

    if (host === DESK) {
      if (!url.pathname.startsWith("/desk/") && url.pathname !== "/desk") {
        url.pathname = "/desk" + url.pathname;
        const res = await env.ASSETS.fetch(new Request(url, request));
        const loc = res.headers.get("Location");
        if (loc) {
          // Keep short links short: /desk/tv/ becomes /tv/ on this address.
          const l = new URL(loc, url);
          if (l.pathname.startsWith("/desk/")) {
            l.pathname = l.pathname.slice(5);
            return Response.redirect(new URL(l.pathname + l.search, "https://" + DESK).toString(), res.status);
          }
        }
        return res;
      }
      return env.ASSETS.fetch(request);
    }

    if (host.endsWith("fewerscreen.com") && (url.pathname === "/desk" || url.pathname.startsWith("/desk/"))) {
      const to = new URL(url.pathname.replace(/^\/desk/, "") || "/", "https://" + DESK);
      to.search = url.search;
      return Response.redirect(to.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
