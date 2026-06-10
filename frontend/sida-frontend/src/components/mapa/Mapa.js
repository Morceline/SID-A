import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Polyline, Popup, TileLayer } from "react-leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

function Mapa({ origem, destino }) {
  if (!origem || !destino) {
    return <div className="map-empty-state">Nenhuma rota definida.</div>;
  }

  const centro = [(origem[0] + destino[0]) / 2, (origem[1] + destino[1]) / 2];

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

      <Polyline positions={[origem, destino]} pathOptions={{ color: "#2f6b57", weight: 4, dashArray: "8, 8" }} />
    </MapContainer>
  );
}

export default Mapa;
