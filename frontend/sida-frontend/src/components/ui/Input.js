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
            marginBottom: "16px",
            fontWeight: "600"
          }}
        >
          {label}
        </label>
      )}

      <input
        {...props}
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: "10px",
          border: "2px solid rgba(255,255,255,0.25)",
          background: "rgba(255,255,255,0.92)",
          color: "#222",
          fontSize: "15px",
          outline: "none",
          boxSizing: "border-box",
          ...style
        }}
      />

      {error && (
        <p
          style={{
            color: "#ffb3b3",
            marginTop: "6px",
            fontSize: "13px"
          }}
        >
          {error}
        </p>
      )}

    </div>
  );
}