let map, carMarker, routePath;
let routeData = [];
let currentIndex = 0;
let interval = null;
let speedMultiplier = 1000;
let totalDistance = 0;

// Replace with your OpenRouteService API Key
const ORS_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImViZDA1ZjEyYTdmZjQ2ZWRhYTlhYjNkYzZkM2ZmYTdmIiwiaCI6Im11cm11cjY0In0=";

// Define start and end coordinates
const start = [17.385044, 78.486671];
const end = [17.392900, 78.494700];

document.addEventListener("DOMContentLoaded", async () => {
  map = L.map("map").setView(start, 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  // Fetch actual driving route from ORS API
  const route = await fetchRoute(start, end);
  if (!route) return;

  routeData = route;
  const coords = route.map(p => [p.latitude, p.longitude]);

  // Draw route
  routePath = L.polyline(coords, { color: "#0078ff", weight: 4 }).addTo(map);
  map.fitBounds(routePath.getBounds());

  // Add start/end markers
  L.marker(coords[0]).addTo(map).bindPopup("Start Point").openPopup();
  L.marker(coords[coords.length - 1]).addTo(map).bindPopup("End Point");

  // Add car marker
  carMarker = L.marker(coords[0], {
    icon: L.icon({
      iconUrl: "https://i.ibb.co/Z6JB9DCr/car.png",
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    }),
    rotationAngle: 0,
  }).addTo(map);
});

// Fetch route that follows roads (OpenRouteService)
async function fetchRoute(start, end) {
  try {
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}&start=${start[1]},${start[0]}&end=${end[1]},${end[0]}`;
    const res = await fetch(url);
    const data = await res.json();

    return data.features[0].geometry.coordinates.map(c => ({
      latitude: c[1],
      longitude: c[0],
      timestamp: new Date().toISOString(),
    }));
  } catch (err) {
    console.error("Route fetch error:", err);
    alert("Unable to load driving route!");
  }
}

// Move Car
function moveCar() {
  if (currentIndex < routeData.length - 1) {
    const curr = routeData[currentIndex];
    const next = routeData[currentIndex + 1];
    const newPos = [next.latitude, next.longitude];

    const angle = getAngle([curr.latitude, curr.longitude], [next.latitude, next.longitude]);
    carMarker.setRotationAngle(angle);
    carMarker.setLatLng(newPos);
    map.panTo(newPos);

    document.getElementById("coords").innerText =
      `${next.latitude.toFixed(5)}, ${next.longitude.toFixed(5)}`;
    document.getElementById("timestamp").innerText = next.timestamp;

    if (currentIndex > 0) {
      const prev = routeData[currentIndex - 1];
      totalDistance += getDistance(prev.latitude, prev.longitude, next.latitude, next.longitude);
      document.getElementById("distance").innerText = `${totalDistance.toFixed(2)} km`;
    }

    document.getElementById("status").innerText = "Moving";
    currentIndex++;
  } else {
    clearInterval(interval);
    document.getElementById("status").innerText = "Completed";
  }
}

// Rotation calculation
function getAngle(a, b) {
  const dx = b[1] - a[1];
  const dy = b[0] - a[0];
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

// Distance (Haversine)
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Speed calculation (simple timestamp difference)
function calcSpeed(index) {
  const prev = routeData[index - 1];
  const curr = routeData[index];
  const dist = getDistance(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
  const t1 = new Date(prev.timestamp);
  const t2 = new Date(curr.timestamp);
  const hours = (t2 - t1) / 3600000;
  return dist / hours;
}

// Buttons
document.getElementById("play").addEventListener("click", () => {
  if (!interval) interval = setInterval(moveCar, speedMultiplier);
});

document.getElementById("pause").addEventListener("click", () => {
  clearInterval(interval);
  interval = null;
  document.getElementById("status").innerText = "Paused";
});

document.getElementById("reset").addEventListener("click", () => {
  clearInterval(interval);
  interval = null;
  currentIndex = 0;
  totalDistance = 0;
  document.getElementById("distance").innerText = "0.00 km";
  document.getElementById("status").innerText = "Stopped";
  carMarker.setLatLng([routeData[0].latitude, routeData[0].longitude]);
  map.panTo([routeData[0].latitude, routeData[0].longitude]);
});

document.getElementById("slow").addEventListener("click", () => setSpeed(2000, "slow"));
document.getElementById("normal").addEventListener("click", () => setSpeed(1000, "normal"));
document.getElementById("fast").addEventListener("click", () => setSpeed(400, "fast"));

function setSpeed(ms, id) {
  speedMultiplier = ms;
  document.querySelectorAll(".speed-controls button").forEach(b => b.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (interval) {
    clearInterval(interval);
    interval = setInterval(moveCar, speedMultiplier);
  }
}
