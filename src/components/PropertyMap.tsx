'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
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

  const validProperties = useMemo(
    () =>
      properties.filter(
        (p) =>
          Number.isFinite(p.lat) &&
          Number.isFinite(p.lng) &&
          !(p.lat === 0 && p.lng === 0)
      ),
    [properties]
  );

  const [focusedId, setFocusedId] = useState<string | null>(
    validProperties[0]?.id ?? null
  );

  useEffect(() => {
    if (!mapRef.current || validProperties.length === 0) return;

    if (instanceRef.current) {
      instanceRef.current.remove();
      instanceRef.current = null;
    }

    const centerLat = selectedCollege?.lat ?? validProperties[0].lat;
    const centerLng = selectedCollege?.lng ?? validProperties[0].lng;

    const map = L.map(mapRef.current).setView(
      [centerLat, centerLng],
      selectedCollege ? 13 : validProperties.length === 1 ? 14 : 6
    );
    instanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    if (selectedCollege) {
      const collegeEl = document.createElement('div');
      collegeEl.style.cssText =
        'transform:translate(-50%,-50%);display:inline-block;width:max-content;background:#10372C;color:#fff;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 10px rgba(16,55,44,0.28);';
      collegeEl.textContent = `🎓 ${selectedCollege.shortName}`;

      const collegeIcon = L.divIcon({
        className: 'custom-college-pin',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: collegeEl,
      });
      L.marker([selectedCollege.lat, selectedCollege.lng], {
        icon: collegeIcon,
      }).addTo(map);
    }

    validProperties.forEach((p) => {
      const lowest = getLowestMonthlyCost(p);
      const isSelected = p.id === focusedId;
      const priceEl = document.createElement('div');
      priceEl.style.cssText = `transform:translate(-50%,-50%);display:inline-block;width:max-content;background:${
        isSelected ? '#174B3B' : '#E87932'
      };color:#fff;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;border:2px solid #fff;white-space:nowrap;box-shadow:0 4px 12px rgba(232,121,50,0.35);cursor:pointer;`;
      priceEl.textContent = `₹${lowest.toLocaleString('en-IN')}`;

      const priceIcon = L.divIcon({
        className: 'custom-price-pin',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: priceEl,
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
  }, [validProperties, selectedCollege, focusedId]);

  if (validProperties.length === 0) {
    return (
      <div className="flex h-[320px] flex-col items-center justify-center rounded-2xl border border-[#E9EAE6] bg-[#FAF7F0] p-6 text-center text-xs text-[#777F79]">
        <MapPin className="mb-2 h-6 w-6 text-[#E87932]" />
        <p className="font-semibold text-[#242824]">
          No map coordinates available for the current results.
        </p>
        <p className="mt-1">Switch to List view or broaden your filters.</p>
      </div>
    );
  }

  const focusedProperty =
    validProperties.find((p) => p.id === focusedId) ?? validProperties[0];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E9EAE6] bg-white shadow-sm">
      <div ref={mapRef} className="h-[460px] w-full" />

      {focusedProperty && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#E9EAE6] bg-white/95 p-3 shadow-xl backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={focusedProperty.photos[0]}
              alt={focusedProperty.name}
              className="h-14 w-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <div className="truncate font-heading text-sm font-bold text-[#242824]">
                {focusedProperty.name}
              </div>
              <div className="flex items-center gap-1 truncate text-[11px] text-[#777F79]">
                <MapPin className="h-3 w-3 shrink-0 text-[#E87932]" />
                <span className="truncate">
                  {focusedProperty.locality}, {focusedProperty.city}
                </span>
              </div>
              <div className="mt-0.5 text-xs font-extrabold text-[#174B3B]">
                ₹{getLowestMonthlyCost(focusedProperty).toLocaleString('en-IN')}
                /mo
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectProperty(focusedProperty.id)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E87932] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#C65D24]"
          >
            <span>View</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
