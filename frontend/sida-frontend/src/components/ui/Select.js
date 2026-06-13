import React from "react";

function Select({ options = [], style, ...props }) {
  return (
    <select
      {...props}
      className="focus:border-[#2d5f4d]/60 focus:ring-2 focus:ring-[#2d5f4d]/20"
      style={{
        width: "100%",
        padding: "clamp(12px, 3.5vw, 14px)",
        borderRadius: "clamp(8px, 2.5vw, 10px)",
        border: "2px solid rgba(226, 232, 240, 0.8)",
        background: "rgba(255,255,255,0.95)",
        color: "#1e293b",
        fontSize: "clamp(0.9375rem, 3vw, 15px)",
        fontWeight: "500",
        outline: "none",
        boxSizing: "border-box",
        transition: "all 0.2s ease",
        ...style
      }}
    >
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="text-slate-800 font-medium bg-white"
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default Select;