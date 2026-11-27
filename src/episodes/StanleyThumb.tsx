import { AbsoluteFill, Img, staticFile } from "remotion";

// 1280x720 thumbnail: ghostly chambermaid corridor (AI reconstruction) + big brass "217" plaque + hook text.
export const StanleyThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Img src={staticFile("stanley-hotel/img/A16.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(1.35) contrast(1.15) saturate(1.1)", scale: "1.15", transformOrigin: "60% 45%" }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0) 65%)" }} />
    <div style={{ position: "absolute", left: 50, top: 60, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontFamily: "Anton", fontSize: 76, color: "#fff", lineHeight: 1, letterSpacing: 2, textShadow: "0 4px 18px #000" }}>THE REAL</div>
      <div style={{ fontFamily: "Anton", fontSize: 76, color: "#fff", lineHeight: 1, letterSpacing: 2, textShadow: "0 4px 18px #000" }}>"SHINING" HOTEL</div>
      <div style={{ marginTop: 26, width: 380, height: 210, borderRadius: 20, background: "linear-gradient(180deg, #F3D58A 0%, #C99A3B 45%, #7A5A1E 100%)",
        display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.9), 0 0 60px rgba(245,166,35,0.45)" }}>
        <div style={{ fontFamily: "Anton", fontSize: 170, color: "#2A1C08", letterSpacing: 8 }}>217</div>
      </div>
      <div style={{ marginTop: 22, fontFamily: "Anton", fontSize: 58, color: "#fff", background: "#E0302E", padding: "4px 18px", alignSelf: "flex-start" }}>WHO IS IN THIS ROOM?</div>
    </div>
  </AbsoluteFill>
);
