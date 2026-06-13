const statusMap = {
  em_transito: { label: "Em trânsito", color: "#2563eb" },
  carregando: { label: "Carregando", color: "#f59e0b" },
  aguardando_partida: { label: "Aguardando partida", color: "#6b7280" },
  entregue: { label: "Entregue", color: "#16a34a" },
  ativo: { label: "Ativo", color: "#22c55e" },
  inativo: { label: "Inativo", color: "#ef4444" },
  em_operacao: { label: "Em operação", color: "#0ea5e9" },
  disponivel: { label: "Disponível", color: "#10b981" },
  manutencao: { label: "Manutenção", color: "#f59e0b" },
  programada: { label: "Programada", color: "#8b5cf6" },
  concluida: { label: "Concluída", color: "#16a34a" },
  em_andamento: { label: "Em andamento", color: "#2563eb" },
};

const normalize = (status) =>
  String(status || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "_");

function StatusBadge({ status }) {
  const item = statusMap[normalize(status)] || { label: status || "Sem status", color: "#64748b" };

  return (
    <span
      style={{
        background: item.color,
        color: "white",
        padding: "8px 12px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: "700",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
      }}
    >
      {item.label}
    </span>
  );
}

export default StatusBadge;
