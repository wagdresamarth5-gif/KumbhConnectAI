"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

import L, { LatLngTuple } from "leaflet";
import { useEffect } from "react";

import "leaflet/dist/leaflet.css";

type MapProps = {
  pickup: LatLngTuple | null;
  destination: LatLngTuple | null;
  route: LatLngTuple[];
};

const pickupIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:32px;
      height:32px;
      border-radius:50%;
      background:#22c55e;
      border:4px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,.5);
    "></div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const destinationIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:32px;
      height:32px;
      border-radius:50%;
      background:#ef4444;
      border:4px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,.5);
    "></div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function FitMap({
  pickup,
  destination,
  route,
}: MapProps) {
  const map = useMap();

  useEffect(() => {
    const points: LatLngTuple[] = [];

    if (pickup) {
      points.push(pickup);
    }

    if (destination) {
      points.push(destination);
    }

    if (route.length > 0) {
      points.push(...route);
    }

    if (points.length > 1) {
      const bounds = L.latLngBounds(points);

      map.fitBounds(bounds, {
        padding: [40, 40],
      });
    }
  }, [pickup, destination, route, map]);

  return null;
}

export default function MapComponent({
  pickup,
  destination,
  route,
}: MapProps) {
  const nashikCenter: LatLngTuple = [
    19.9975,
    73.7898,
  ];

  return (
    <MapContainer
      center={nashikCenter}
      zoom={12}
      scrollWheelZoom
      className="h-[450px] w-full rounded-2xl"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {pickup && (
        <Marker
          position={pickup}
          icon={pickupIcon}
        >
          <Popup>
            Pickup Location
          </Popup>
        </Marker>
      )}

      {destination && (
        <Marker
          position={destination}
          icon={destinationIcon}
        >
          <Popup>
            Destination
          </Popup>
        </Marker>
      )}

      {route.length > 0 && (
        <Polyline
          positions={route}
          pathOptions={{
            weight: 6,
          }}
        />
      )}

      <FitMap
        pickup={pickup}
        destination={destination}
        route={route}
      />
    </MapContainer>
  );
}