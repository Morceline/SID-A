import React from "react";
export default function FormContainer({
  children,
  title,
  subtitle,
  background
}) {
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: `url(${background})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "clamp(12px, 4vw, 20px)",
        position: "relative"
      }}
    >

      {/* Overlay escuro */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.55), rgba(0,0,0,0.75))"
        }}
      />

      {/* Conteúdo */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: "clamp(300px, 90vw, 430px)"
        }}
      >

        <div style={{ textAlign: "center", marginBottom: "clamp(18px, 5vw, 28px)" }}>

          <h1
            style={{
              color: "white",
              fontSize: "clamp(32px, 10vw, 54px)",
              fontWeight: "800",
              marginBottom: "clamp(6px, 2vw, 10px)",
              letterSpacing: "0.02em"
            }}
          >
            SID-A
          </h1>

          <div
            style={{
              width: "clamp(60px, 15vw, 90px)",
              height: "4px",
              margin: "0 auto clamp(10px, 3vw, 16px)",
              borderRadius: "999px",
              background: "white"
            }}
          />

          <h2
            style={{
              color: "white",
              fontWeight: "500",
              fontSize: "clamp(1.25rem, 4vw, 1.5rem)"
            }}
          >
            {title}
          </h2>

          {subtitle && (
            <p style={{ color: "#ddd", fontSize: "clamp(0.875rem, 2.5vw, 1rem)" }}>
              {subtitle}
            </p>
          )}

        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "clamp(14px, 4vw, 18px)"
          }}
        >
          {children}
        </div>

      </div>
    </div>
  );
}