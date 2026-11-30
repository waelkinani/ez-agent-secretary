import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EZ Agent Secretary",
    short_name: "EZ Agent",
    description: "An open-source Secretary agent you can run yourself. Made by EZTeck.",
    start_url: "/",
    display: "standalone",
    background_color: "#100B1F",
    theme_color: "#100B1F",
    icons: [
      { src: "/img/logo.png", sizes: "192x192", type: "image/png" },
      { src: "/img/logo.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
