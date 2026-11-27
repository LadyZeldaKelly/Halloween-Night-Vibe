import type React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { shots, ShotView } from "./Stanley";
import vo from "../../episodes/stanley-hotel/voiceover.json";

// Vertical Shorts (1080x1920) cut from the main Stanley Hotel timeline: same shots, same mixed soundtrack,
// narration used verbatim (one continuous excerpt each). Stills fill the frame (centre crop);
// code graphics are shown full-width over a blurred copy so no text is cropped. Big word captions for mobile.

export type ShortProps = { start: number; end: number; hook: string };
export const SHORTS: Record<string, ShortProps> = {
  "Short-1-Explosion": { start: 146.14, end: 199.19, hook: "THE EXPLOSION IN ROOM 217" },
  "Short-2-King": { start: 318.52, end: 380.7, hook: "STEPHEN KING'S NIGHTMARE AT THE STANLEY" },
  "Short-3-Filmed": { start: 418.61, end: 486.47, hook: "WAS THE SHINING FILMED HERE?" },
};
export const shortFrames = (p: ShortProps) => Math.round((p.end - p.start + 0.8) * 30);

type Word = { word: string; start?: number; end?: number };
const words = (vo as { word_segments: Word[] }).word_segments;

const Captions: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = start + f / fps;
  const inRange = words.filter((w) => w.start !== undefined && w.start >= start - 0.05 && (w.end ?? 0) <= end + 0.3);
  const groups: Word[][] = [];
  for (let i = 0; i < inRange.length; i += 3) groups.push(inRange.slice(i, i + 3));
  const g = groups.find((gr, i) => t >= (gr[0].start ?? 0) - 0.05 && t < ((groups[i + 1]?.[0].start) ?? end + 1));
  if (!g) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 560, textAlign: "center", fontFamily: "Anton", fontSize: 92, lineHeight: 1.1,
      color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", letterSpacing: 2, textTransform: "uppercase" }}>
      {g.map((w, i) => (
        <span key={i} style={{ color: t >= (w.start ?? 0) && t < (w.end ?? 0) + 0.05 ? "#F5A623" : "#fff" }}>{w.word.replace(/[.,!?]$/, "")} </span>
      ))}
    </div>
  );
};

const Hook: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 170, textAlign: "center" }}>
    <span style={{ fontFamily: "Anton", fontSize: 84, lineHeight: 1.15, color: "#fff", background: "#E0302E", padding: "6px 22px",
      boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", letterSpacing: 2 }}>{text}</span>
  </div>
);

const EndBanner: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [total - 110, total - 95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 300, textAlign: "center", opacity: o }}>
      <div style={{ display: "inline-block", fontFamily: "Oswald", fontWeight: 700, fontSize: 54, color: "#fff", background: "rgba(0,0,0,0.7)",
        padding: "14px 30px", letterSpacing: 3, borderBottom: "6px solid #E0302E" }}>FULL STORY ON HALLOWEEN NIGHT VIBE</div>
    </div>
  );
};

export const StanleyShort: React.FC<ShortProps> = ({ start, end, hook }) => {
  const f = useCurrentFrame();
  const total = shortFrames({ start, end, hook });
  const a = Math.round((start - 0.2) * 30);
  const b = a + total;
  const vis = shots.filter((s) => s.from < b && s.from + s.dur > a);
  const vol = interpolate(f, [0, 6, total - 18, total - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {vis.map((s) => {
        const graphic = s.v.startsWith("G:");
        return (
          <Sequence key={s.id} from={s.from - a} durationInFrames={s.dur} layout="none">
            {graphic ? (
              <AbsoluteFill>
                <AbsoluteFill style={{ filter: "blur(28px) brightness(0.5)", scale: "1.2" }}><ShotView s={{ ...s, label: undefined, stamp: undefined }} /></AbsoluteFill>
                <div style={{ position: "absolute", left: 0, top: 656, width: 1920, height: 1080, scale: "0.5625", transformOrigin: "0 0" }}>
                  <ShotView s={{ ...s, chapter: undefined }} />
                </div>
              </AbsoluteFill>
            ) : (
              <ShotView s={{ ...s, chapter: undefined, title: undefined }} />
            )}
          </Sequence>
        );
      })}
      <Hook text={hook} />
      <Captions start={start - 0.2} end={end} />
      <EndBanner total={total} />
      <Audio src={staticFile("stanley-hotel/soundtrack.mp3")} trimBefore={a} trimAfter={b} volume={vol} />
    </AbsoluteFill>
  );
};
