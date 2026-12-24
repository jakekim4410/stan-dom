import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "STAN_DOM 삼국전기",
    short_name: "삼국전기",
    start_url: "/",
    display: "standalone",
    background_color: "#111421",
    theme_color: "#161727",
    icons: [
      { src: "/war-192.png", sizes: "192x192", type: "image/png" },
      { src: "/war-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
