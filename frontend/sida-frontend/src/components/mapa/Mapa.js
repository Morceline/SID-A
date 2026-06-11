import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Polyline, Popup, TileLayer } from "react-leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

// Ícones personalizados
const iconeNormal = new L.Icon({
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const iconeDesvio = new L.Icon({
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  className: "marker-desvio",
});

const iconeAtual = new L.Icon({
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  iconSize: [30, 50],
  iconAnchor: [15, 50],
  popupAnchor: [1, -45],
});

// Funções de distância Haversine
function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function calcularDistancia(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.asin(Math.sqrt(a));
  return R * c;
}

function distanciaPontoLinha(px, py, x1, y1, x2, y2) {
  const A = px - x1;
  const B = py - y1;
  const C = x2 - x1;
  const D = y2 - y1;
  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  let param = -1;
  if (lenSq !== 0) param = dot / lenSq;

  let xx, yy;
  if (param < 0) {
    xx = x1;
    yy = y1;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x1 + param * C;
    yy = y1 + param * D;
  }
  return calcularDistancia(px, py, xx, yy);
}

// Limite de desvio em km para considerar "fora da rota"
const LIMITE_DESVIO_KM = 5;

function Mapa({ origem, destino, eventos = [], mostrarDesvios = false }) {
  if (!origem || !destino) {
    return <div className="map-empty-state">Nenhuma rota definida.</div>;
  }

  const centro = [(origem[0] + destino[0]) / 2, (origem[1] + destino[1]) / 2];

  // Extrai posições dos eventos com dados de desvio
  const eventosValidos = eventos.filter((e) => e.lat != null && e.lon != null);

  // Detectar desvios de rota
  const posicoes = eventosValidos.map((e) => [e.lat, e.lon]);
  const posicoesComDesvio = eventosValidos.map((e) => {
    const dist = distanciaPontoLinha(e.lat, e.lon, origem[0], origem[1], destino[0], destino[1]);
    return { ...e, lat: e.lat, lon: e.lon, isDesvio: dist > LIMITE_DESVIO_KM };
  });

  const desvios = posicoesComDesvio.filter((e) => e.isDesvio);

  // Posição atual (último evento ou origem se não houver eventos)
  const posicaoAtual = posicoes.length > 0 ? posicoes[posicoes.length - 1] : origem;

  // Rota percorrida: da origem até a posição atual
  const rotaPercorrida = posicoes.length > 0 ? [origem, ...posicoes] : [origem];

  // Rota restante: da posição atual até o destino
  const rotaRestante = posicoes.length > 0 ? [posicaoAtual, destino] : [];

  // Linha reta (rota planejada)
  const linhaReta = [origem, destino];

  return (
    <MapContainer center={centro} zoom={5} className="leaflet-map">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      <Marker position={origem}>
        <Popup>Origem</Popup>
      </Marker>

      <Marker position={destino}>
        <Popup>Destino</Popup>
      </Marker>

      {/* Rota total (planejada) - linha tracejada */}
      <Polyline positions={linhaReta} pathOptions={{ color: "#2f6b57", weight: 3, dashArray: "8, 8", opacity: 0.5 }} />

      {/* Rota percorrida - linha sólida verde */}
      {rotaPercorrida.length > 1 && (
        <Polyline positions={rotaPercorrida} pathOptions={{ color: "#27ae60", weight: 5 }} />
      )}

      {/* Rota restante - linha sólida laranja */}
      {rotaRestante.length > 1 && (
        <Polyline positions={rotaRestante} pathOptions={{ color: "#f39c12", weight: 5, dashArray: "10, 5" }} />
      )}

      {/* Desvios de rota - linha vermelha */}
      {mostrarDesvios && desvios.length > 1 && (
        <Polyline
          positions={desvios.map((d) => [d.lat, d.lon])}
          pathOptions={{ color: "#e74c3c", weight: 5, dashArray: "5, 5" }}
        />
      )}

      {/* Marcadores de desvio */}
      {mostrarDesvios &&
        desvios.map((d, idx) => (
          <Marker key={`desvio-${idx}`} position={[d.lat, d.lon]} icon={iconeDesvio}>
            <Popup className="popup-desvio">Desvio detectado (~{Math.round(distanciaPontoLinha(d.lat, d.lon, origem[0], origem[1], destino[0], destino[1]))}km)</Popup>
          </Marker>
        ))}

      {/* Posição atual - marcador especial */}
      {posicoes.length > 0 && (
        <Marker position={posicaoAtual}>
          <Popup>Posição atual</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}

export default Mapa;
