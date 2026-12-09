"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapLeadPin {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lon: number;
  phone: string | null;
  phoneNormalized: string | null;
  email: string | null;
  website: string | null;
  source: string;
}

interface LeadMapViewerProps {
  leads: MapLeadPin[];
  center: { lat: number; lon: number; label: string };
  selectedPinId: string | null;
  onSelectPin: (id: string) => void;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildNumberedPinIcon(indexNumber: number, isActive: boolean, hasEmail: boolean) {
  const bg = isActive
    ? "linear-gradient(135deg, #DB2777 0%, #F97316 100%)"
    : hasEmail
      ? "#059669"
      : "#061124";
  const ring = isActive ? "0 0 0 4px rgba(236, 72, 153, 0.28), 0 6px 14px rgba(6,17,36,0.35)" : "0 4px 10px rgba(6,17,36,0.28)";
  const size = isActive ? 32 : 26;

  return L.divIcon({
    className: "gys-map-pin-wrapper",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${bg};
      color:#ffffff;
      border:2px solid #ffffff;
      display:flex;
      align-items:center;
      justify-content:center;
      font-family:ui-sans-serif,system-ui,sans-serif;
      font-size:${isActive ? 12 : 11}px;
      font-weight:700;
      box-shadow:${ring};
      cursor:pointer;
      transition:transform 0.15s ease;
    ">${indexNumber}</div>`,
  });
}

export default function LeadMapViewer({
  leads,
  center,
  selectedPinId,
  onSelectPin,
}: LeadMapViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectPinRef = useRef(onSelectPin);
  onSelectPinRef.current = onSelectPin;

  // Initialize Leaflet map once with OpenStreetMap raster tiles ($0)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [center.lat, center.lon],
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    return () => {
      markersByIdRef.current.clear();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Recenter when city changes with zero leads plotted yet
  useEffect(() => {
    const map = mapRef.current;
    if (!map || leads.length > 0) return;
    map.setView([center.lat, center.lon], 12, { animate: true });
  }, [center.lat, center.lon, leads.length]);

  // Render all discovered leads as clickable pointers & fit map bounds cleanly
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    if (leads.length === 0) return;

    const latLngs: L.LatLngExpression[] = [];

    leads.forEach((lead, idx) => {
      if (!Number.isFinite(lead.lat) || !Number.isFinite(lead.lon)) return;
      const pos: L.LatLngExpression = [lead.lat, lead.lon];
      latLngs.push(pos);

      const isActive = lead.id === selectedPinId;
      const marker = L.marker(pos, {
        icon: buildNumberedPinIcon(idx + 1, isActive, Boolean(lead.email)),
        zIndexOffset: isActive ? 1000 : idx,
      });

      const phoneLine = lead.phoneNormalized || lead.phone;
      const popupHtml = `
        <div style="min-width:190px;max-width:250px;font-family:ui-sans-serif,system-ui,sans-serif;line-height:1.4;">
          <div style="font-weight:700;font-size:13px;color:#061124;margin-bottom:2px;">${idx + 1}. ${escapeHtml(lead.name)}</div>
          <div style="font-size:11px;color:#DB2777;font-weight:600;margin-bottom:4px;">${escapeHtml(lead.category)}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:6px;">${escapeHtml(lead.address)}</div>
          ${phoneLine ? `<div style="font-size:11px;color:#061124;font-family:monospace;">📞 ${escapeHtml(phoneLine)}</div>` : ""}
          ${lead.email ? `<div style="font-size:11px;color:#059669;font-family:monospace;">✉️ ${escapeHtml(lead.email)}</div>` : ""}
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on("click", () => {
        onSelectPinRef.current(lead.id);
      });

      marker.addTo(layer);
      markersByIdRef.current.set(lead.id, marker);
    });

    if (latLngs.length === 1) {
      map.setView(latLngs[0], 15, { animate: true });
    } else if (latLngs.length > 1) {
      map.fitBounds(L.latLngBounds(latLngs), { padding: [36, 36], maxZoom: 15 });
    }
  }, [leads]);

  // Update active pin highlight & pan cleanly when selectedPinId changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    leads.forEach((lead, idx) => {
      const marker = markersByIdRef.current.get(lead.id);
      if (!marker) return;
      const isActive = lead.id === selectedPinId;
      marker.setIcon(buildNumberedPinIcon(idx + 1, isActive, Boolean(lead.email)));
      marker.setZIndexOffset(isActive ? 1000 : idx);
      if (isActive) {
        marker.openPopup();
        map.panTo([lead.lat, lead.lon], { animate: true });
      }
    });
  }, [selectedPinId, leads]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[380px] sm:h-[440px] z-0"
      aria-label="Interactive OpenStreetMap showing all discovered leads"
    />
  );
}
