// Routes desk.fewerscreen.com and redirects legacy /desk paths to root.
//   /          -> Sales Desk CRM (site/index.html)
//   /tv/       -> Office TV board (site/tv/index.html)
//   /desk/*    -> 301 redirect to /* (e.g. /desk/ -> /, /desk/tv/ -> /tv/)
const DESK = "desk.fewerscreen.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/desk" || url.pathname.startsWith("/desk/")) {
      const rest = url.pathname.replace(/^\/desk(?=\/|$)/, "") || "/";
      const target =
        url.hostname.endsWith("fewerscreen.com") && url.hostname !== DESK
          ? new URL(rest + url.search, "https://" + DESK)
          : new URL(rest + url.search, url.origin);
      return Response.redirect(target.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
