JIVE AI FREE STARTER

This is a starter website/PWA interface. It is not a replacement for your existing JIVE AI backend.

FILES
- index.html: page structure
- style.css: design
- app.js: chat interface and backend connection setting
- manifest.webmanifest: installable web app metadata
- sw.js: basic offline caching for the app shell
- icon.svg: JIVE app icon

IMPORTANT BACKEND CONNECTION
Open app.js and set JIVE_API_URL to your own secure HTTPS backend endpoint.
The sample expects:
  POST JSON: {"message":"Hello"}
  response JSON: {"reply":"Hello from JIVE"}

Your existing Lovable project may use a different API shape. Do not guess the endpoint.
Find the existing chat request in your Lovable project or ask Lovable to identify the exact backend URL and request/response format. Do not expose private API keys in frontend code.

FREE DEPLOYMENT IDEA
1. Create a GitHub repository.
2. Upload all files from this folder to the repository root.
3. In Cloudflare Pages, create a project connected to that GitHub repository.
4. Choose the production branch (usually main); leave build command empty and output directory as / (or the repository root, as Cloudflare's interface specifies).
5. Deploy. Cloudflare gives you a free pages.dev address if available.
6. Open the HTTPS address on Android and use the browser's Install/Add to Home Screen option where supported.

This PWA is not automatically a Google Play Store app. Play Store publication has separate developer-account and review requirements.
