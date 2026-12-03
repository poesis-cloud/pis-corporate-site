/**
 * The consent gate of the site's analytics (src/components/ConsentBanner.astro, which describes it).
 * A file of its own, loaded with `defer` from every page, rather than written into each of them: the
 * home page keeps within its weight budget, and the browser keeps one copy for the whole visit. It runs
 * once the page is read, as it did at the end of the page; `window.poesisLoadGA4` is defined before it,
 * in the head (src/layouts/BaseLayout.astro).
 */
(function () {
  var KEY = 'poesis_consent_v1';
  var LEGACY_KEY = 'poesis-consent-v1';

  // Registrable domain, so the apex and every subdomain share one choice.
  // (A host-only cookie on poesis.cloud would be invisible to docs.poesis.cloud.)
  // Shared with docs.poesis.cloud on the production domain only. Anywhere else (previews,
  // local hosts) the cookie stays on the host that set it: a guessed parent such as
  // `.chatgpt.site` or `.co.uk` is a public suffix the browser refuses, and the choice
  // would be asked again on every page.
  function consentDomain() {
    var host = location.hostname;
    return host === 'poesis.cloud' || /\.poesis\.cloud$/.test(host) ? '.poesis.cloud' : null;
  }

  function readConsent() {
    var match = document.cookie.split(';').map(function (c) { return c.trim(); })
      .filter(function (c) { return c.indexOf(KEY + '=') === 0; })[0];
    if (match) return match.split('=')[1];
    // Migrate a pre-cookie choice made on this origin, then drop it so that
    // clearing cookies is a real reset instead of being undone by localStorage.
    try {
      var legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        localStorage.removeItem(LEGACY_KEY);
        storeConsent(legacy);
        return legacy;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function storeConsent(value) {
    var domain = consentDomain();
    var attrs = '; path=/; max-age=15552000; SameSite=Lax';
    if (location.protocol === 'https:') attrs += '; Secure';
    // Drop any host-only copy first so only the shared domain cookie remains.
    document.cookie = KEY + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie = KEY + '=' + value + attrs + (domain ? '; domain=' + domain : '');
  }

  function writeConsent(value, clearStale) {
    storeConsent(value);
    if (value === 'granted') {
      // On an explicit accept click, clear any stale duplicate GA cookies
      // (host-only vs parent-domain) so GA writes a single parent-scoped
      // cookie. On a stored-consent page load we skip this — the cookie is
      // already correct and clearing it would force a new client ID each visit.
      if (clearStale) deleteGACookies();
      // Load GA4 now (it is not on the page until consent is granted).
      if (typeof window.poesisLoadGA4 === 'function') window.poesisLoadGA4();
    } else {
      // Reject: ensure no GA cookie persists (defensive — GA4 isn't loaded, but
      // clear any _ga cookie that a previous version/third party may have set).
      deleteGACookies();
    }
  }

  function deleteGACookies() {
    var hosts = [location.hostname, '.' + location.hostname];
    // Also try the parent domain (e.g. .poesis.cloud) since _ga is often set there.
    var parts = location.hostname.split('.');
    if (parts.length > 2) hosts.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0) {
        hosts.forEach(function (h) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + h;
        });
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    });
  }

  // The banner is written here, and only when it is shown: a page whose visitor has already
  // chosen carries none of it, and without scripts no analytics run, so none is needed.
  var banner = null;

  function build() {
    banner = document.createElement('div');
    banner.id = 'consent-banner';
    banner.className = 'consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-modal', 'false');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.setAttribute('aria-describedby', 'consent-banner-text');
    banner.innerHTML =
      '<p id="consent-banner-text" class="consent-banner-text">We use Google Analytics to understand how the site is used. ' +
      'Analytics cookies are only set with your consent. See our <a href="/legal/cookies">cookie policy</a> and ' +
      '<a href="/legal/privacy">privacy policy</a>.</p>' +
      '<div class="consent-banner-actions">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-consent="denied">Reject</button> ' +
      '<button type="button" class="btn btn-primary btn-sm" data-consent="granted">Accept</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-consent]') : null;
      if (!btn) return;
      writeConsent(btn.getAttribute('data-consent'), /* clearStale */ true);
      hide();
    });
    document.body.appendChild(banner);
  }

  function show() {
    if (!banner) build();
    banner.hidden = false;
  }

  function hide() {
    if (banner) banner.hidden = true;
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
    if (!t) return;
    e.preventDefault();
    show();
  });

  // Apply a stored choice. On 'granted' this loads GA4 (without clearing the
  // valid cookie); on 'denied' it just clears any stray GA cookie.
  var stored = readConsent();
  if (stored === 'granted') {
    writeConsent('granted');
  } else if (stored === 'denied') {
    deleteGACookies();
  } else {
    show();
  }
})();
