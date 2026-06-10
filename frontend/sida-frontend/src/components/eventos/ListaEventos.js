import React, { useState, useEffect } from "react";

function ListaEventos() {
  const [eventos, setEventos] = useState([]);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws");

    ws.onmessage = (event) => {
      setEventos((prev) => [
        ...prev,
        {
          data: new Date().toLocaleTimeString(),
          descricao: event.data
        }
      ]);
    };

    return () => ws.close();
  }, []);

  return (
    <div className="w-full flex flex-col gap-3 max-h-[400px] overflow-y-auto p-2">
      {eventos.length === 0 ? (
        <p className="text-white/50 text-sm text-center py-4">Nenhum evento registrado no momento.</p>
      ) : (
        eventos.map((evento, index) => (
          <div 
            key={index} 
            className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/5 flex flex-col gap-1 transition-all hover:bg-white/15"
          >
            <span className="text-xs text-amber-400 font-semibold tracking-wider">{evento.data}</span>
            <p className="text-sm text-white font-medium leading-relaxed">{evento.descricao}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default ListaEventos;