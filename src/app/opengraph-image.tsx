import { ImageResponse } from "next/og";
import { BookshelfSketch } from "@/components/bookshelf-sketch";
import { Logo } from "@/components/logo";
import { SITE_HEADLINE, SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SITE_HEADLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ink = "#17181b";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#f3f4f6", color: ink }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 600,
            padding: "72px 40px 72px 72px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 48,
                height: 48,
                borderRadius: 13,
                background: ink,
                color: "#ffffff",
              }}
            >
              <Logo size={26} />
            </div>
            {SITE_NAME}
          </div>
          <div style={{ display: "flex", fontSize: 56, letterSpacing: -1.5, lineHeight: 1.15, textWrap: "balance" }}>{SITE_HEADLINE}</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            width: 528,
            height: 510,
            marginTop: 120,
            padding: "40px 40px 0",
            background: "#ffffff",
            border: "1px solid #dcdee3",
            borderBottomWidth: 0,
            borderRadius: "16px 16px 0 0",
          }}
        >
          <div style={{ display: "flex", fontSize: 28 }}>Walnut bookshelf for the hallway</div>
          <div style={{ display: "flex", fontSize: 20, lineHeight: 1.5, color: "#55575d" }}>
            Two shelves, 160 cm wide and 85 cm tall, so it fits under the window.
          </div>
          <div
            style={{
              display: "flex",
              width: 446,
              height: 249,
              // Pixels: next/og resolves horizontal percentages against the height.
              clipPath: "polygon(0px 0px, 446px 0px, 446px 209px, 406px 249px, 0px 249px)",
            }}
          >
            <BookshelfSketch width={446} height={249} />
          </div>
        </div>
      </div>
    ),
    size,
  );
}
