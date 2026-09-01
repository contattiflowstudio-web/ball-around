/** Utility per link di navigazione esterni e calcolo distanze. */

export function googleMapsUrl(lat: number, lng: number, label?: string) {
  const dest = label ? `${encodeURIComponent(label)}&destination_place_id=` : "";
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}${dest ? `&destination=${dest}` : ""}`;
}

export function appleMapsUrl(lat: number, lng: number, label?: string) {
  const q = label ? `&q=${encodeURIComponent(label)}` : "";
  return `https://maps.apple.com/?daddr=${lat},${lng}${q}&dirflg=d`;
}

/** Distanza in km (formula haversine). */
export function distanzaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
