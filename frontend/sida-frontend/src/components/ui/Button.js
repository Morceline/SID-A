import React from "react";

export default function Button({
  children,
  disabled,
  style,
  className,
  ...props
}) {
  return (
    <button
      disabled={disabled}
      {...props}
      className={className}
      style={{
        width: "100%",
        padding: "clamp(12px, 3.5vw, 14px)",
        border: "none",
        borderRadius: "clamp(8px, 2.5vw, 10px)",
        fontWeight: "700",
        fontSize: "clamp(0.9375rem, 3vw, 16px)",
        cursor: disabled ? "not-allowed" : "pointer",
        color: "white",
        background:
          "linear-gradient(90deg, #2d5f4d 0%, #3a6b7c 100%)",
        opacity: disabled ? 0.7 : 1,
        transition: "0.2s",
        boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        ...style
      }}
    >
      {children}
    </button>
  );
}