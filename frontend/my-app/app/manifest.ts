import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Data Lens",
    short_name: "Data Lens",
    description:
      "Free online tools for extracting, converting, editing, and compressing data and files.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#059669",
    icons: [
      {
        src: "/datalens_logo.png",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
