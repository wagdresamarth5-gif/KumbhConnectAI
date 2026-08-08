"use client";

import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

type CrowdLocation = {
  _id: string;
  name: string;
  latitude: number;
  longitude: number;
  crowdLevel: "low" | "medium" | "high";
  peopleCount: number;
  description: string;
};

type Props = {
  locations: CrowdLocation[];
};

export default function CrowdMap({
  locations,
}: Props) {
  const getColor = (
    crowdLevel: "low" | "medium" | "high"
  ) => {
    if (crowdLevel === "high") {
      return "#ef4444";
    }

    if (crowdLevel === "medium") {
      return "#f97316";
    }

    return "#22c55e";
  };

  const getRadius = (peopleCount: number) => {
    if (peopleCount >= 7000) {
      return 24;
    }

    if (peopleCount >= 3500) {
      return 19;
    }

    return 15;
  };

  return (
    <MapContainer
      center={[20.0059, 73.7907]}
      zoom={12}
      scrollWheelZoom
      className="h-[650px] w-full rounded-2xl"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {locations.map((location) => (
        <CircleMarker
          key={location._id}
          center={[
            location.latitude,
            location.longitude,
          ]}
          radius={getRadius(location.peopleCount)}
          pathOptions={{
            color: getColor(location.crowdLevel),
            fillColor: getColor(location.crowdLevel),
            fillOpacity: 0.65,
            weight: 3,
          }}
        >
          <Popup>
            <div className="min-w-[180px]">
              <strong>{location.name}</strong>

              <br />

              Crowd: {location.crowdLevel}

              <br />

              People:{" "}
              {location.peopleCount.toLocaleString()}

              <br />

              {location.description}
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}