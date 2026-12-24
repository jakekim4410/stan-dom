import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "삼국지 용장난무",
    short_name: "용장난무",
    start_url: "/",
    display: "standalone",
    background_color: "#111421",
    theme_color: "#161727",
    icons: [
      { src: "/dragon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/dragon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/dragon-mask.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
