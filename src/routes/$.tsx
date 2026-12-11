import { createFileRoute, notFound } from "@tanstack/react-router";
import { JobFlowApp } from "@/jobflow/app";
import { pathToScreen } from "@/jobflow/url";
import { SITE_CONFIG } from "@/lib/constants";

/**
 * Catch-all route agar URL halaman valid (/beranda, /lamaran, /lamaran/:id, /guru/*)
 * tetap terbuka mulus saat direfresh (F5), sementara rute tak dikenal mengembalikan 404.
 */
export const Route = createFileRoute("/$")({
  beforeLoad: ({ location }) => {
    if (!pathToScreen(location.pathname)) {
      throw notFound();
    }
  },
  head: () => ({
    meta: [
      { title: SITE_CONFIG.seo.defaultTitle },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: JobFlowApp,
});
