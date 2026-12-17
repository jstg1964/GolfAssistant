const EARTH_RADIUS_METERS = 6371008.8;
const METERS_TO_YARDS = 1.0936132983377078;

function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

export function distanceInYards(from, to) {
  const latitude1 = toRadians(from.latitude);
  const latitude2 = toRadians(to.latitude);
  const latitudeDelta = latitude2 - latitude1;
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(longitudeDelta / 2) ** 2;
  const centralAngle = 2 * Math.atan2(
    Math.sqrt(Math.min(1, haversine)),
    Math.sqrt(Math.max(0, 1 - haversine))
  );

  return EARTH_RADIUS_METERS * centralAngle * METERS_TO_YARDS;
}
