"use client";

import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import { useEffect } from "react";

import "leaflet/dist/leaflet.css";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type Props = {
  driverLocation: Coordinates | null;
  pickupCoordinates?: Coordinates | null;
  destinationCoordinates?: Coordinates | null;
};

const driverIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:46px;
      height:46px;
      display:flex;
      align-items:center;
      justify-content:center;
      background:#2563eb;
      border:4px solid white;
      border-radius:50%;
      font-size:24px;
      box-shadow:0 4px 12px rgba(0,0,0,.45);
    ">
      🚕
    </div>
  `,
  iconSize: [46, 46],
  iconAnchor: [23, 23],
});

const pickupIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:26px;
      height:26px;
      background:#22c55e;
      border:4px solid white;
      border-radius:50%;
      box-shadow:0 2px 8px rgba(0,0,0,.4);
    "></div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

const destinationIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:26px;
      height:26px;
      background:#ef4444;
      border:4px solid white;
      border-radius:50%;
      box-shadow:0 2px 8px rgba(0,0,0,.4);
    "></div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

function FollowDriver({
  driverLocation,
}: {
  driverLocation: Coordinates | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!driverLocation) {
      return;
    }

    map.setView(
      [
        driverLocation.latitude,
        driverLocation.longitude,
      ],
      15,
      {
        animate: true,
      }
    );
  }, [driverLocation, map]);

  return null;
}

export default function PassengerTrackingMap({
  driverLocation,
  pickupCoordinates,
  destinationCoordinates,
}: Props) {
  const defaultCenter: [number, number] = [
    19.9975,
    73.7898,
  ];

  return (
    <MapContainer
      center={defaultCenter}
      zoom={12}
      scrollWheelZoom
      className="h-[430px] w-full rounded-2xl"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {pickupCoordinates && (
        <Marker
          position={[
            pickupCoordinates.latitude,
            pickupCoordinates.longitude,
          ]}
          icon={pickupIcon}
        >
          <Popup>
            🟢 Pickup Location
          </Popup>
        </Marker>
      )}

      {destinationCoordinates && (
        <Marker
          position={[
            destinationCoordinates.latitude,
            destinationCoordinates.longitude,
          ]}
          icon={destinationIcon}
        >
          <Popup>
            🔴 Destination
          </Popup>
        </Marker>
      )}

      {driverLocation && (
        <Marker
          position={[
            driverLocation.latitude,
            driverLocation.longitude,
          ]}
          icon={driverIcon}
        >
          <Popup>
            🚕 Your Driver
          </Popup>
        </Marker>
      )}

      <FollowDriver
        driverLocation={driverLocation}
      />
    </MapContainer>
  );
}