import React from "react";

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    // Fundo desfocado (Backdrop) 
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-5 animate-fadeIn"
    >
      {/* Caixa Interna do Modal - Bloqueia propagação para não fechar ao clicar nos campos */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl w-full max-w-[500px] p-6 shadow-2xl border border-slate-100 flex flex-col gap-4 animate-scaleUp"
      >
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 className="margin-0 font-bold text-lg text-slate-900">{title}</h3>
          <button 
            type="button"
            onClick={onClose}
            className="background-none border-none text-2xl font-light cursor-pointer text-slate-400 hover:text-slate-600 transition-colors leading-none"
          >
            &times;
          </button>
        </div>
        
        <div className="text-slate-700 text-sm leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Modal;