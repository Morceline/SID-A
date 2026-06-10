function PainelInfo({
  origem,
  destino,
  carga,
  peso,
  distancia,
  eta
}) {

  return (

    <div>

      {origem && <p><strong>Origem:</strong> {origem}</p>}

      {destino && <p><strong>Destino:</strong> {destino}</p>}

      {carga && <p><strong>Carga:</strong> {carga}</p>}

      {peso && <p><strong>Peso:</strong> {peso}</p>}

      {distancia && <p><strong>Distância:</strong> {distancia}</p>}

      {eta && <p><strong>ETA:</strong> {eta}</p>

}

    </div>

  );
}

export default PainelInfo;