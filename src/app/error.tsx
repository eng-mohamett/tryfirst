"use client";

import { useEffect, useState } from "react";

export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [somali, setSomali] = useState(false);
  useEffect(() => {
    try { setSomali(localStorage.getItem("tryfirst-language") === "so"); } catch {}
  }, []);
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#F7FAF8", color: "#102A43", fontFamily: "system-ui, sans-serif" }}>
      <section style={{ width: "min(100%, 420px)", background: "white", border: "1px solid #E3ECE6", borderRadius: 20, padding: 26 }}>
        <img src="/tryfirst-logo.svg" alt="TryFirst" style={{ width: 155, height: "auto" }} />
        <h1 style={{ fontSize: 23, margin: "18px 0 8px" }}>{somali ? "Boggu ma furmin" : "Page unavailable"}</h1>
        <p style={{ lineHeight: 1.5, margin: "0 0 20px", color: "#627586" }}>{somali ? "Fadlan mar kale isku day." : "The page could not be displayed. Please try again."}</p>
        <button type="button" onClick={reset} style={{ background: "#22C55E", color: "#0B1F3B", border: 0, borderRadius: 12, padding: "11px 16px", fontWeight: 700, cursor: "pointer" }}>{somali ? "Mar kale isku day" : "Try again"}</button>
        <p style={{ margin: "16px 0 0" }}><a href="/" style={{ color: "#13834B" }}>{somali ? "Bogga hore" : "Home"}</a></p>
      </section>
    </main>
  );
}
