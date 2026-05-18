import React from "react";

export default function Button({
  children,
  className = "",
  type = "button",
  disabled = false,
  style,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      style={style}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 outline-none ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}