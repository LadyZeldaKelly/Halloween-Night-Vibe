import type React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import data from "./stanley-shots.json";

// The Stanley Hotel — fast-cut haunted-history edit. Hard cuts every ~3-5 s, each still gets its own camera move;
// code-built graphics (room plaques, dates, stamps, versus card). AI stills carry an "AI RECONSTRUCTION" badge,
// Library of Congress photos an "ARCHIVE PHOTO" badge. Timings: episodes/stanley-hotel/resolve_shots.py.

loadFont({ family: "Oswald", url: staticFile("fonts/Oswald-Bold.woff2"), weight: "700" });
loadFont({ family: "Anton", url: staticFile("fonts/Anton-Regular.woff2"), weight: "400" });
loadFont({ family: "Inter", url: staticFile("fonts/Inter-700.woff2"), weight: "700" });

const RED = "#E0302E";
const GREEN = "#3CCB6A";
const AMBER = "#F5A623";
const BRASS = "linear-gradient(180deg, #F3D58A 0%, #C99A3B 45%, #7A5A1E 100%)";

export type Shot = {
  id: string; v: string; var: number; from: number; dur: number; fx: string[]; sfx: string[];
  label?: string; stamp?: string; date?: string; chapter?: string; text?: string;
  title?: boolean; subscribe?: boolean; end?: boolean; flipAt?: number; reveal?: number[];
};
export const shots = data.shots as Shot[];
export const STANLEY_FRAMES = data.totalFrames;

const SRC: Record<string, string> = {
  T00: "stanley-hotel/img/test-room217-candle.png",
  "ARC:stanley": "stanley-hotel/archive/loc-highsmith-stanley-hotel-2015.jpg",
  "ARC:timberline": "stanley-hotel/archive/loc-habs-timberline-exterior.jpg",
  "ARC:timberline2": "stanley-hotel/archive/loc-habs-timberline-entrance.jpg",
};
const src = (v: string) => staticFile(SRC[v] ?? `stanley-hotel/img/${v}.png`);

// ---------- camera moves (6 variants so consecutive cuts on the same still always look different) ----------
const move = (variant: number, p: number): React.CSSProperties => {
  const e = Easing.out(Easing.quad)(p);
  switch (variant) {
    case 0: return { scale: `${1.02 + 0.1 * p}`, transformOrigin: "50% 50%" };
    case 1: return { scale: `${1.16 - 0.1 * p}`, transformOrigin: "50% 45%" };
    case 2: return { scale: "1.18", translate: `${-5 + 10 * p}% 0` };
    case 3: return { scale: "1.18", translate: `${5 - 10 * p}% 0` };
    case 4: return { scale: `${1.05 + 0.2 * e}`, transformOrigin: "50% 40%" };
    default: return { scale: "1.16", translate: `0 ${4 - 8 * p}%` };
  }
};

const Still: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  const p = Math.min(1, f / Math.max(1, s.dur));
  const shake = s.fx.includes("shake") ? Math.max(0, 1 - f / 14) * 18 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ ...move(s.var, p), translate: shake ? `${(random(`x${f}${s.id}`) - 0.5) * shake}px ${(random(`y${f}${s.id}`) - 0.5) * shake}px` : move(s.var, p).translate }}>
        <Img src={src(s.v)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: s.v.startsWith("ARC") ? "contrast(1.08) saturate(0.85) brightness(0.92)" : "contrast(1.05)" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- effects ----------
const Flicker: React.FC = () => {
  const f = useCurrentFrame();
  const o = 0.12 + 0.1 * Math.max(0, Math.sin(f / 4.2)) * (random(`fl${Math.floor(f / 5)}`) > 0.5 ? 1 : 0.3); // < 3 changes/s
  return <AbsoluteFill style={{ backgroundColor: "#000", opacity: o }} />;
};
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: "#FFF4E0", opacity: interpolate(f, [0, 7], [0.85, 0], { extrapolateRight: "clamp" }) }} />;
};
const Fog: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.35, mixBlendMode: "screen",
      background: `radial-gradient(ellipse 60% 30% at ${30 + Math.sin(f / 90) * 15}% 75%, rgba(180,200,230,0.6), transparent 70%), radial-gradient(ellipse 50% 25% at ${70 - Math.sin(f / 110) * 15}% 60%, rgba(160,180,210,0.5), transparent 70%)` }} />
  );
};
const Grade: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.65))" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,20,40,0.18), rgba(0,0,0,0) 40%, rgba(0,0,0,0.25))" }} />
  </>
);

// ---------- text overlays ----------
const pop = (f: number, at = 0) => interpolate(f - at, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });

const Badge: React.FC<{ v: string }> = ({ v }) => {
  const ai = (v.startsWith("A") && !v.startsWith("ARC")) || v === "T00";
  const arc = v.startsWith("ARC");
  if (!ai && !arc) return null;
  return (
    <div style={{ position: "absolute", right: 34, top: 30, fontFamily: "Inter", fontWeight: 700, fontSize: 22, letterSpacing: 2,
      color: "rgba(255,255,255,0.85)", background: "rgba(0,0,0,0.45)", padding: "6px 12px", borderLeft: `4px solid ${ai ? AMBER : "#9BB7D4"}` }}>
      {ai ? "AI RECONSTRUCTION" : "ARCHIVE PHOTO · LIBRARY OF CONGRESS"}
    </div>
  );
};

const Label: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [2, 10], [-40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 70, bottom: 90, translate: `${x}px 0`, opacity: interpolate(f, [2, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      fontFamily: "Oswald", fontWeight: 700, fontSize: 54, color: "#fff", letterSpacing: 2, textShadow: "0 3px 14px rgba(0,0,0,0.9)",
      borderLeft: `8px solid ${RED}`, paddingLeft: 20, background: "linear-gradient(90deg, rgba(0,0,0,0.6), rgba(0,0,0,0))", paddingRight: 60 }}>
      {text}
    </div>
  );
};

const Stamp: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const c = text === "DOCUMENTED" ? GREEN : text === "UNKNOWN" || text.includes("vs.") ? AMBER : RED;
  const k = pop(f, 4);
  return (
    <div style={{ position: "absolute", right: 110, top: 170, rotate: "-8deg", scale: `${2 - k}`, opacity: k,
      fontFamily: "Anton", fontSize: 78, letterSpacing: 4, color: c, border: `8px solid ${c}`, padding: "4px 26px",
      background: "rgba(0,0,0,0.35)", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
      {text}
    </div>
  );
};

const DateSlam: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: "Anton", fontSize: 170,
      color: "#fff", letterSpacing: 8, scale: `${1.5 - 0.5 * k}`, opacity: k, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>
      {text}
    </div>
  );
};

const Chapter: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const [num, ...rest] = text.split(" · ");
  const o = interpolate(f, [0, 6, 80, 95], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 70, top: 56, opacity: o, fontFamily: "Oswald", fontWeight: 700, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>
      <div style={{ fontSize: 34, color: RED, letterSpacing: 6 }}>CHAPTER {num}</div>
      <div style={{ fontSize: 58, color: "#fff", letterSpacing: 2 }}>{rest.join(" · ")}</div>
    </div>
  );
};

const BigCenter: React.FC<{ lines: string[]; sub?: string; color?: string; size?: number }> = ({ lines, sub, color = "#fff", size = 130 }) => {
  const f = useCurrentFrame();
  const k = pop(f, 0);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,0,0,0.65), rgba(0,0,0,0.2))" }} />
      <div style={{ position: "relative", scale: `${1.25 - 0.25 * k}`, opacity: k, padding: "0 90px" }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: "Anton", fontSize: size, lineHeight: 1.05, color: i === lines.length - 1 ? color : "#fff", letterSpacing: 4, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>{l}</div>
        ))}
        {sub ? <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 52, color: "#ddd", letterSpacing: 6, marginTop: 18 }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- graphics ----------
const Backdrop: React.FC<{ img: string; blur?: number; dim?: number }> = ({ img, blur = 10, dim = 0.45 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={src(img)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${blur}px) brightness(${dim})`, scale: `${1.1 + f / 3000}` }} />
    </AbsoluteFill>
  );
};

const Plaque: React.FC<{ n: string; size?: number }> = ({ n, size = 1 }) => (
  <div style={{ width: 520 * size, height: 300 * size, borderRadius: 26 * size, background: BRASS, display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 30px 80px rgba(0,0,0,0.8), inset 0 4px 10px rgba(255,255,255,0.5), inset 0 -6px 12px rgba(0,0,0,0.4)" }}>
    <div style={{ fontFamily: "Anton", fontSize: 230 * size, color: "#2A1C08", letterSpacing: 10 * size, textShadow: "0 2px 0 rgba(255,240,200,0.6)" }}>{n}</div>
  </div>
);

const Room: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop img="A18" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ scale: `${0.9 + 0.12 * pop(f) + f / 2500}` }}><Plaque n="217" /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Flip: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [at - 4, at + 8], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const back = r > 90;
  return (
    <AbsoluteFill>
      <Backdrop img="A17" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", perspective: 1600 }}>
        <div style={{ transform: `rotateY(${back ? r - 180 : r}deg)` }}><Plaque n={back ? "237" : "217"} /></div>
        <div style={{ marginTop: 50, fontFamily: "Oswald", fontWeight: 700, fontSize: 62, color: back ? RED : "#fff", letterSpacing: 4, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>
          {back ? "KUBRICK'S FILM (1980)" : "STEPHEN KING'S NOVEL (1977)"}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Flip2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop img="A17" />
      <AbsoluteFill style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 120 }}>
        {[["217", "THE NOVEL", "#fff"], ["237", "THE FILM", RED]].map(([n, t, c], i) => (
          <div key={n} style={{ textAlign: "center", opacity: pop(f, i * 8), scale: `${0.8 + 0.2 * pop(f, i * 8)}` }}>
            <Plaque n={n} size={0.8} />
            <div style={{ marginTop: 34, fontFamily: "Oswald", fontWeight: 700, fontSize: 60, color: c, letterSpacing: 4 }}>{t}</div>
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Versus: React.FC<{ reveal: number[] }> = ({ reveal }) => {
  const f = useCurrentFrame();
  const row = (label: string, verdict: string, ok: boolean, a: number, b: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 40, opacity: pop(f, a), marginBottom: 50 }}>
      <div style={{ fontFamily: "Anton", fontSize: 86, color: "#fff", width: 820, textAlign: "right", letterSpacing: 3 }}>{label}</div>
      <div style={{ fontFamily: "Anton", fontSize: 86, color: ok ? GREEN : RED, opacity: pop(f, b), scale: `${1.3 - 0.3 * pop(f, b)}`, letterSpacing: 3 }}>{verdict}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Backdrop img="ARC:stanley" dim={0.35} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 52, color: AMBER, letterSpacing: 8, marginBottom: 60 }}>FILMED AT THE STANLEY?</div>
        {row("1980 KUBRICK FILM", "✗ NO", false, reveal[0], reveal[1])}
        {row("1997 TV ADAPTATION", "✓ YES", true, reveal[2], reveal[3])}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Graphic: React.FC<{ s: Shot }> = ({ s }) => {
  switch (s.v) {
    case "G:room": return <Room />;
    case "G:flip": return <Flip at={s.flipAt ?? 90} />;
    case "G:flip2": return <Flip2 />;
    case "G:versus": return <Versus reveal={s.reveal ?? [0, 30, 60, 90]} />;
    case "G:date": return (<><Backdrop img="A01" /><BigCenter lines={[s.text ?? ""]} size={180} /></>);
    case "G:question": return (<><Backdrop img="A34" blur={4} dim={0.5} /><BigCenter lines={["WOULD YOU SPEND", "THE NIGHT IN", "ROOM 217?"]} color={RED} size={140} /></>);
    case "G:text": return (<><Backdrop img="A12" /><BigCenter lines={[s.text ?? ""]} color={s.text?.includes("≠") ? AMBER : "#fff"} size={120} /></>);
    default: return null;
  }
};

const Title: React.FC = () => (
  <BigCenter lines={["THE STANLEY HOTEL"]} sub="THE REAL HAUNTING BEHIND THE SHINING" size={150} />
);

const Subscribe: React.FC = () => {
  const f = useCurrentFrame();
  const k = pop(f, 10);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, display: "flex", justifyContent: "center", opacity: k, scale: `${0.8 + 0.2 * k}` }}>
      <div style={{ fontFamily: "Anton", fontSize: 84, color: "#fff", background: RED, padding: "10px 44px", letterSpacing: 4, boxShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>
        SUBSCRIBE · HALLOWEEN NIGHT VIBE
      </div>
    </div>
  );
};

const EndCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 200, dur - 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o }}>
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.55)" }} />
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontFamily: "Anton", fontSize: 150, color: "#fff", letterSpacing: 8, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>HALLOWEEN NIGHT VIBE</div>
        <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 50, color: RED, letterSpacing: 8 }}>HISTORY · MYSTERY · FOLKLORE</div>
      </div>
    </AbsoluteFill>
  );
};

export const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const graphic = s.v.startsWith("G:");
  return (
    <AbsoluteFill>
      {graphic ? <Graphic s={s} /> : <Still s={s} />}
      {s.fx.includes("fog") ? <Fog /> : null}
      {s.fx.includes("flicker") ? <Flicker /> : null}
      <Grade />
      {graphic ? null : <Badge v={s.v} />}
      {s.title ? <Title /> : null}
      {s.date ? <DateSlam text={s.date} /> : null}
      {s.label ? <Label text={s.label} /> : null}
      {s.stamp ? <Stamp text={s.stamp} /> : null}
      {s.chapter ? <Chapter text={s.chapter} /> : null}
      {s.subscribe ? <Subscribe /> : null}
      {s.end ? <EndCard dur={s.dur} /> : null}
      {s.fx.includes("flash") ? <Flash /> : null}
    </AbsoluteFill>
  );
};

export const Stanley: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = data.totalFrames;
  const black = Math.max(interpolate(frame, [0, 0.6 * fps], [1, 0], { extrapolateRight: "clamp" }),
    interpolate(frame, [T - 1.5 * fps, T - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {shots.map((s) => (
        <Sequence key={s.id} name={`${s.id} ${s.v}`} from={s.from} durationInFrames={s.dur} layout="none">
          <ShotView s={s} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: black, pointerEvents: "none" }} />
      <Audio src={staticFile("stanley-hotel/soundtrack.mp3")} />
    </AbsoluteFill>
  );
};
