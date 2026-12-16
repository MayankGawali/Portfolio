import { ImageResponse } from "next/og";
import { getPublicSiteSettings } from "@/lib/portfolio-data";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  const settings = await getPublicSiteSettings().catch(() => null);
  const name = settings?.heroName || "Full-Stack Developer";
  const role = settings?.heroRole || "Creative Technologist";
  const tagline =
    settings?.siteTagline ||
    "Systems Architecture, Full-Stack Products & Interactive Web Engineering";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#08090c",
          color: "#f4f0e8",
          padding: "72px",
          border: "1px solid rgba(244,240,232,0.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.2em",
            color: "#38e8c6",
            textTransform: "uppercase",
          }}
        >
          <span>PORTFOLIO // TELEMETRY</span>
          <span>{role}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#a6acb8",
              maxWidth: "920px",
              lineHeight: 1.4,
            }}
          >
            {tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(244,240,232,0.14)",
            paddingTop: "24px",
            fontSize: 20,
            color: "#e5b567",
          }}
        >
          <span>Full-Stack Architecture · Interactive UI · PostgreSQL</span>
          <span>Production Engineering</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
