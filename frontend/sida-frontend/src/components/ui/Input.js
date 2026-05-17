export default function Input(props) {
  return (
    <input
      {...props}
      value={props.value || ""} // Garante que o React controle o estado
      style={{
        padding: '10px',
        borderRadius: '5px',
        border: '1px solid #ccc',
        width: '100%',
        ...props.style
      }}
    />
  );
}