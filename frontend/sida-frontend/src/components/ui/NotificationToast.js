import React from "react";

function NotificationToast({ message }) {
  if (!message) return null;

  return (
    <div
      className="fixed top-5 right-5 bg-gradient-to-r from-[#2d5f4d] to-[#3a6b7c] text-white font-semibold py-3 px-6 rounded-xl shadow-2xl z-[9999] border border-white/10 animate-slideIn flex items-center gap-3"
      style={{
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
      }}
    >
      <span className="text-lg">🔔</span>
      <span className="text-sm tracking-wide">{message}</span>
    </div>
  );
}

export default NotificationToast;