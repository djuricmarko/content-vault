interface Props {
  width?: number | string;
  height?: number | string;
}

/** [width, height, color] of each spine, left to right. */
type Spine = [number, number, string];

const ink = "#2b3a4a";
const pine = "#4a665c";
const brick = "#a4553c";
const ochre = "#cf9a45";
const linen = "#e6dcc8";
const clay = "#c28a6a";

const bays: { x: number; floor: number; spines: Spine[] }[] = [
  { x: 60, floor: 112, spines: [[12, 54, ink], [9, 48, linen], [14, 58, brick], [10, 50, pine], [10, 50, pine], [8, 44, ochre], [13, 56, linen], [11, 52, clay]] },
  { x: 224, floor: 112, spines: [[14, 50, pine], [10, 56, ochre], [12, 48, ink], [9, 53, linen]] },
  { x: 60, floor: 188, spines: [[16, 58, linen], [12, 52, ink], [12, 52, ink], [10, 46, brick], [15, 56, ochre]] },
  { x: 248, floor: 188, spines: [[11, 52, clay], [14, 58, ink], [9, 46, linen], [12, 54, brick], [10, 50, pine], [16, 57, linen], [9, 48, ochre]] },
];

/**
 * The picture inside the sample entry on the sign-in page and link preview.
 * Fixed colors and no CSS: it stands in for a photo, and next/og has no custom properties.
 */
export function BookshelfSketch({ width = "100%", height }: Props) {
  return (
    <svg width={width} height={height} viewBox="0 0 416 232" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="416" height="232" fill="#ece5d9" />
      <rect y="204" width="416" height="28" fill="#d8cbb6" />
      <rect x="40" y="204" width="336" height="5" fill="#c4b59d" />

      {/* Carcass: back panel, frame, middle shelf, dividers, feet */}
      <rect x="48" y="36" width="320" height="160" fill="#5a3c2a" />
      <rect x="48" y="36" width="320" height="8" fill="#94633f" />
      <rect x="48" y="112" width="320" height="8" fill="#94633f" />
      <rect x="48" y="188" width="320" height="8" fill="#94633f" />
      <rect x="48" y="36" width="8" height="160" fill="#845637" />
      <rect x="360" y="36" width="8" height="160" fill="#845637" />
      <rect x="212" y="44" width="8" height="68" fill="#845637" />
      <rect x="144" y="120" width="8" height="68" fill="#845637" />
      <rect x="60" y="196" width="8" height="10" fill="#6d462d" />
      <rect x="348" y="196" width="8" height="10" fill="#6d462d" />

      {bays.map(({ x, floor, spines }) =>
        spines.map(([spineWidth, spineHeight, color], index) => {
          const left = x + spines.slice(0, index).reduce((sum, [previous]) => sum + previous + 1, 0);
          return <rect key={`${x}-${floor}-${left}`} x={left} y={floor - spineHeight} width={spineWidth} height={spineHeight} fill={color} />;
        }),
      )}

      {/* Bowl on a short stack, and a storage box */}
      <rect x="292" y="104" width="52" height="8" fill={brick} />
      <rect x="296" y="97" width="46" height="7" fill={linen} />
      <path d="M300 82H338C338 91 331 97 319 97C307 97 300 91 300 82Z" fill="#7d94a0" />
      <rect x="164" y="146" width="68" height="42" fill="#b9a583" />
      <rect x="164" y="146" width="68" height="8" fill="#c9b796" />
      <rect x="190" y="163" width="16" height="5" rx="2.5" fill="#7a6545" />
    </svg>
  );
}
