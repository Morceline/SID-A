import React from 'react';
import imgBackground from "../../assets/backgrounds/bg-amazonia.png";

export default function FormContainer({ title, children }) {
  return (
    <div className="min-h-screen w-full relative flex flex-col items-center justify-center p-4 md:p-6 bg-gray-900">
      {/* Imagem de Fundo Isolada */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <img
          src={imgBackground}
          alt="Logística Fluvial Amazônica"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Botão de Ajuda Flutuante com dimensões explícitas */}
      <button type="button" className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full bg-[#2d5f4d]/90 flex items-center justify-center shadow-lg hover:bg-[#2d5f4d] transition-colors border border-white/20">
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>

      {/* Caixa de Conteúdo Centralizada */}
      <div className="relative z-10 w-full max-w-md bg-transparent flex flex-col justify-center">
        <div className="text-center mb-6">
          <h1 className="text-6xl font-bold text-white tracking-[-1.5px] mb-2 select-none block w-full">
            SID-A
          </h1>
          
          <div
            className="h-[2px] w-24 mx-auto mb-6 rounded-full block"
            style={{
              backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 100%)"
            }}
          />
          
          {title && <h2 className="text-xl font-medium text-white tracking-wide block w-full">{title}</h2>}
        </div>

        {/* Formulário injetado */}
        <div className="w-full block">
          {children}
        </div>
      </div>
    </div>
  );
}