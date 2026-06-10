/* total viagens,
total alertas,
gráficos rápidos
*/
function SummaryCard({ title, count }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: "16px",
        padding: "20px",
        minWidth: "220px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.08)"
      }}
    >
      <p
        style={{
          color: "#666",
          marginBottom: "8px"
        }}
      >
        {title}
      </p>

      <h2
        style={{
          color: "#1f2937",
          fontSize: "32px"
        }}
      >
        {count}
      </h2>
    </div>
  );
}

export default SummaryCard;