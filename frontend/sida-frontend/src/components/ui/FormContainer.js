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
        padding: "20px",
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
          maxWidth: "430px"
        }}
      >

        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          
          <h1
            style={{
              color: "white",
              fontSize: "54px",
              fontWeight: "800",
              marginBottom: "10px"
            }}
          >
            SID-A
          </h1>

          <div
            style={{
              width: "90px",
              height: "4px",
              margin: "0 auto 16px",
              borderRadius: "999px",
              background: "white"
            }}
          />

          <h2
            style={{
              color: "white",
              fontWeight: "500"
            }}
          >
            {title}
          </h2>

          {subtitle && (
            <p style={{ color: "#ddd" }}>
              {subtitle}
            </p>
          )}

        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px"
          }}
        >
          {children}
        </div>

      </div>
    </div>
  );
}