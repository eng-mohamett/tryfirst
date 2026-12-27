"use client";

export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#F7FAF8", color: "#102A43", fontFamily: "system-ui, sans-serif" }}>
      <section style={{ width: "min(100%, 420px)", background: "white", border: "1px solid #E3ECE6", borderRadius: 20, padding: 26 }}>
        <img src="/tryfirst-logo.svg" alt="TryFirst" style={{ width: 155, height: "auto" }} />
        <h1 style={{ fontSize: 23, margin: "18px 0 8px" }}>Boggu ma furmin</h1>
        <p style={{ lineHeight: 1.5, margin: "0 0 8px" }}>Fadlan mar kale isku day.</p>
        <p style={{ lineHeight: 1.5, margin: "0 0 20px", color: "#627586" }}>The page could not be displayed. Please try again.</p>
        <button type="button" onClick={reset} style={{ background: "#22C55E", color: "#0B1F3B", border: 0, borderRadius: 12, padding: "11px 16px", fontWeight: 700, cursor: "pointer" }}>Mar kale isku day / Try again</button>
        <p style={{ margin: "16px 0 0" }}><a href="/" style={{ color: "#13834B" }}>Bogga hore / Home</a></p>
      </section>
    </main>
  );
}
