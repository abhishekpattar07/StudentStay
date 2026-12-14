'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowRight, MapPin } from 'lucide-react';
import { College, Property } from '@/types/studentstay';
import { getLowestMonthlyCost } from '@/lib/intelligence';

interface PropertyMapProps {
  properties: Property[];
  selectedCollege?: College;
  onSelectProperty: (id: string) => void;
}

export default function PropertyMap({
  properties,
  selectedCollege,
  onSelectProperty,
}: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<L.Map | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(
    properties[0]?.id ?? null
  );

  useEffect(() => {
    if (!mapRef.current) return;

    if (instanceRef.current) {
      instanceRef.current.remove();
      instanceRef.current = null;
    }

    const centerLat = selectedCollege?.lat ?? properties[0]?.lat ?? 16.8302;
    const centerLng = selectedCollege?.lng ?? properties[0]?.lng ?? 75.71;

    const map = L.map(mapRef.current).setView(
      [centerLat, centerLng],
      selectedCollege ? 13 : properties.length === 1 ? 14 : 6
    );
    instanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    if (selectedCollege) {
      const collegeIcon = L.divIcon({
        className: 'custom-college-pin',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: `<div style="transform:translate(-50%,-50%);display:inline-block;width:max-content;background:#202124;color:#fff;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.2);">🎓 ${selectedCollege.shortName}</div>`,
      });
      L.marker([selectedCollege.lat, selectedCollege.lng], {
        icon: collegeIcon,
      }).addTo(map);
    }

    properties.forEach((p) => {
      const lowest = getLowestMonthlyCost(p);
      const isSelected = p.id === focusedId;
      const priceIcon = L.divIcon({
        className: 'custom-price-pin',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: `<div style="transform:translate(-50%,-50%);display:inline-block;width:max-content;background:${
          isSelected ? '#202124' : '#F58220'
        };color:#fff;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;border:2px solid #fff;white-space:nowrap;box-shadow:0 4px 12px rgba(245,130,32,0.35);cursor:pointer;">₹${lowest.toLocaleString(
          'en-IN'
        )}</div>`,
      });

      const marker = L.marker([p.lat, p.lng], { icon: priceIcon }).addTo(map);
      marker.on('click', () => {
        setFocusedId(p.id);
      });
    });

    return () => {
      map.remove();
      instanceRef.current = null;
    };
  }, [properties, selectedCollege, focusedId]);

  const focusedProperty =
    properties.find((p) => p.id === focusedId) ?? properties[0];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#EDE4DA] bg-white shadow-sm">
      <div ref={mapRef} className="h-[460px] w-full" />

      {focusedProperty && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#EDE4DA] bg-white/95 p-3 shadow-xl backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={focusedProperty.photos[0]}
              alt={focusedProperty.name}
              className="h-14 w-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <div className="truncate font-heading text-sm font-bold text-[#202124]">
                {focusedProperty.name}
              </div>
              <div className="flex items-center gap-1 truncate text-[11px] text-[#727272]">
                <MapPin className="h-3 w-3 shrink-0 text-[#F58220]" />
                <span className="truncate">
                  {focusedProperty.locality}, {focusedProperty.city}
                </span>
              </div>
              <div className="mt-0.5 text-xs font-extrabold text-[#F58220]">
                ₹{getLowestMonthlyCost(focusedProperty).toLocaleString('en-IN')}
                /mo
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectProperty(focusedProperty.id)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F58220] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#E66E0B]"
          >
            <span>View</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
