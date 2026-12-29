import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "2a19bf03c61a99fa994b95b23810c8ff",
  worker: defineWorker({
    name: "studentstay",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-18",
    compatibilityFlags: ["nodejs_compat"],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES_KV: bindings.kv({
        id: "6e25a86f2475442889627afdb8dffa5e",
      }),
      TURNSTILE_ALLOWED_HOSTNAMES: bindings.text(
        "studentstay.pattarabhishek11.workers.dev"
      ),
      TURNSTILE_SECRET_KEY: bindings.secret(),
    },
  }),
});
