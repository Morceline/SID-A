import React from "react";
export default function Input({
  label,
  error,
  style,
  ...props
}) {
  return (
    <div style={{ width: "100%" }}>
      {label && (
        <label
          style={{
            display: "block",
            color: "white",
            marginBottom: "clamp(10px, 3vw, 16px)",
            fontWeight: "600",
            fontSize: "clamp(0.875rem, 2.5vw, 1rem)"
          }}
        >
          {label}
        </label>
      )}

      <input
        {...props}
        style={{
          width: "100%",
          padding: "clamp(12px, 3.5vw, 14px)",
          borderRadius: "clamp(8px, 2.5vw, 10px)",
          border: "2px solid rgba(255,255,255,0.25)",
          background: "rgba(255,255,255,0.92)",
          color: "#222",
          fontSize: "clamp(0.9375rem, 3vw, 15px)",
          outline: "none",
          boxSizing: "border-box",
          ...style
        }}
      />

      {error && (
        <p
          style={{
            color: "#ffb3b3",
            marginTop: "clamp(4px, 1.5vw, 6px)",
            fontSize: "clamp(0.75rem, 2vw, 13px)"
          }}
        >
          {error}
        </p>
      )}

    </div>
  );
}