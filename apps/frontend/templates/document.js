import { html, raw } from 'hono/html';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const inlineStyles = raw(
  readFileSync(join(__dirname, './css/layout.css'), 'utf8') +
  readFileSync(join(__dirname, './css/transitions.css'), 'utf8') +
  readFileSync(join(__dirname, './css/challenge.css'), 'utf8')
);

export function document(title, body, opts = {}) {
  const {
    waBasePath = '/public/awesome/3.13.0',
    clientScriptPath = '/public/client.js',
    description = '',
  } = opts;

  return html`<!doctype html>
<html lang="en" class="wa-theme-default wa-cloak">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="application-name" content="Marketplace" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="Marketplace" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="color-scheme" content="light" />
    <meta name="theme-color" content="#ffffff" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="apple-touch-icon" href="/icons/icon-512.png" />
    <link rel="apple-touch-icon" sizes="192x192" href="/icons/icon-192.png" />
    ${description ? html`<meta name="description" content="${description}" />` : ''}
    <title>${title}</title>
    <!-- Fastly Bot Management advanced client-side detection (headless browsers).
         Without it Bot Management does not detect headless Chrome and similar. Must be the
         first script in <head>, loaded synchronously (no defer/async), per Fastly's docs:
         https://www.fastly.com/documentation/guides/security/bot-management/using-advanced-client-side-detections/
         Served by the Fastly edge (not the origin) and cached for a day. -->
    <script src="/_fs-ch-1T1wmsGaOgGaSxcX/assets/script.js"></script>
    <!-- Fastly embedded client challenge. Served by the Fastly edge (not the origin) and
         cached for a day. Only does anything when Bot Management decides to challenge
         this client; it then renders into .fastly-challenge (styled in css/challenge.css). -->
    <script src="/_fs-ch-1T1wmsGaOgGaSxcX/challenge.js" defer></script>
    <script type="module" src="${waBasePath}/webawesome.loader.js"></script>
    <link rel="prefetch" href="${waBasePath}/styles/themes/default.css" as="style" />
    <link rel="prefetch" href="${waBasePath}/styles/utilities.css" as="style" />
    <link rel="prefetch" href="${waBasePath}/styles/native.css" as="style" />
    <link rel="stylesheet" href="${waBasePath}/styles/themes/default.css" />
    <link rel="stylesheet" href="${waBasePath}/styles/utilities.css" />
    <link rel="stylesheet" href="${waBasePath}/styles/native.css" />
    <script>
      (function () {
        // document.documentElement.classList.add('wa-light');

        window.determineTransitionType = function (from, to) {
          if (!from || !to) return 'unknown';
          var fromDepth = new URL(from.url).pathname.split('/').filter(Boolean).length;
          var toDepth   = new URL(to.url).pathname.split('/').filter(Boolean).length;
          if (toDepth > fromDepth) return 'forwards';
          if (toDepth < fromDepth) return 'backwards';
          return 'unknown';
        };

        window.addEventListener('pagereveal', function (e) {
          if (!e.viewTransition) return;
          var type;
          if (window.navigation && navigation.activation) {
            type = window.determineTransitionType(navigation.activation.from, navigation.activation.entry);
          } else {
            type = sessionStorage.getItem('nav-dir') ?? 'forwards';
          }
          e.viewTransition.types.add(type);
        });
      })();
    </script>
    <style>${inlineStyles}</style>
  </head>
  <body>
    <div class="fastly-challenge" role="status" aria-live="polite"></div>
    ${body}
    <script type="module" src="${clientScriptPath}"></script>
    <script>
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(function () {});
      }
    </script>
  </body>
</html>`;
}
