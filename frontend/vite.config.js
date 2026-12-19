import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Headers for the dev and preview servers. In production, set the same
// headers (plus Content-Security-Policy and HSTS) on your host / CDN / nginx.
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function apiOrigin(apiUrl) {
  try {
    return new URL(apiUrl).origin;
  } catch {
    return ""; // relative URL like "/api" is already covered by 'self'
  }
}

// Injects a Content-Security-Policy <meta> into the production build only.
// (Vite's dev server needs inline scripts for HMR, so CSP is skipped in dev.)
function cspPlugin(apiUrl) {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${apiOrigin(apiUrl)}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  return {
    name: "inject-csp",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`
      );
    },
  };
}

const proxy = { "/api": "http://localhost:3000" };

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [react(), tailwindcss(), cspPlugin(env.VITE_API_URL || "")],
    // The API is served from the same origin, so cookies work and no CORS is needed.
    server: { headers: securityHeaders, proxy },
    preview: { headers: securityHeaders, proxy },
    build: {
      sourcemap: false, // don't ship readable source to production
    },
  };
});
