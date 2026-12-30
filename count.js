/* Robot Logic Lab: anonymous counts, so we can see which posts and ads bring people in.
 *
 * Sends three words to our own n8n: the page, what happened, and the ?src= tag from the link.
 * No cookies, no IDs, no names. Skipped when the browser sends Do Not Track or Global Privacy Control.
 *
 * Links:   gunterbots.com/mission.html?src=fb-robotkit   (letters, numbers, - and _ ; 40 max)
 * Clicks:  <a data-count="open-makecode" href="…">
 * The tag is copied onto links between our own pages, and forms save it with the sign-up.
 */
(function () {
  var URL_COUNT = "https://n8n.gunterbots.com/webhook/rll-count";
  var src = (new URLSearchParams(location.search).get("src") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
  var page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
  var quiet = navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true || !/(^|\.)gunterbots\.com$/.test(location.hostname);
  var sent = {};

  function count(event) {
    if (sent[event]) return;          // once per page load
    sent[event] = true;
    if (quiet) return;
    try {
      fetch(URL_COUNT, {
        method: "POST", mode: "no-cors", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ page: page, event: event, source: src }).toString()
      }).catch(function () {});
    } catch (e) { /* never get in the visitor's way */ }
  }
  window.RLL_SRC = src;
  window.rllCount = count;

  function start() {
    count("visit");
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.addEventListener("click", function () { count(el.getAttribute("data-count")); });
    });
    if (!src) return;
    document.querySelectorAll("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      var m = h.match(/^((?:\/|[a-z-]+\.html))(#.*)?$/);
      if (m) a.setAttribute("href", m[1] + "?src=" + encodeURIComponent(src) + (m[2] || ""));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
