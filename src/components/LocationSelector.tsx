'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { isPubliclyVisibleProperty } from '@/lib/intelligence';

interface LocationSelectorProps {
  selectedLocation: string;
  onChange: (location: string) => void;
}

export function LocationSelector({
  selectedLocation,
  onChange,
}: LocationSelectorProps) {
  const { properties } = useApp();
  const [open, setOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [geoStatus, setGeoStatus] = useState('');

  const visible = useMemo(
    () => properties.filter(isPubliclyVisibleProperty),
    [properties]
  );

  const dynamicCities = useMemo(() => {
    const counts = new Map<string, number>();
    visible.forEach((p) => {
      counts.set(p.city, (counts.get(p.city) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([city, count]) => ({
      city,
      count,
    }));
  }, [visible]);

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('Location is not supported by this browser.');
      return;
    }
    setGeoStatus('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      () => {
        setGeoStatus('Location detected! Showing available stays.');
        onChange('All India');
        setOpen(false);
      },
      () => {
        setGeoStatus(
          'Permission denied. Type any Indian city, locality, or PIN below.'
        );
      }
    );
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E9EAE6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#242824] shadow-xs transition hover:border-[#174B3B]"
      >
        <MapPin className="h-3.5 w-3.5 text-[#E87932]" />
        <span>{selectedLocation || 'All India'}</span>
        <ChevronDown className="h-3.5 w-3.5 text-[#777F79]" />
      </button>

      {open && (
        <div className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border border-[#E9EAE6] bg-white p-3.5 shadow-xl">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold text-[#242824]">
              Select Any Indian City
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close location picker"
              className="text-[#777F79] hover:text-[#242824]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#174B3B]" />
            <input
              type="text"
              placeholder="City, state, locality, or PIN..."
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customInput.trim()) {
                  onChange(customInput.trim());
                  setOpen(false);
                }
              }}
              className="w-full bg-transparent text-xs text-[#242824] outline-none"
            />
          </div>

          {customInput.trim() && (
            <button
              type="button"
              onClick={() => {
                onChange(customInput.trim());
                setOpen(false);
              }}
              className="mt-2 w-full rounded-xl bg-[#E87932] px-3 py-1.5 text-left text-xs font-semibold text-white hover:bg-[#C65D24]"
            >
              Search in &ldquo;{customInput.trim()}&rdquo;
            </button>
          )}

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            className="mt-2 flex w-full items-center gap-1.5 rounded-xl bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#242824] transition hover:text-[#174B3B]"
          >
            <LocateFixed className="h-3.5 w-3.5 text-[#174B3B]" />
            <span>Use Current Location</span>
          </button>

          {geoStatus && (
            <p className="mt-1.5 text-[11px] text-[#777F79]">{geoStatus}</p>
          )}

          <div className="mt-3 border-t border-[#E9EAE6] pt-2">
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#777F79]">
              Active Cities
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onChange('All India');
                  setOpen(false);
                }}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  selectedLocation === 'All India'
                    ? 'bg-[#174B3B] text-white'
                    : 'bg-[#FAF7F0] text-[#242824] hover:bg-[#E9EAE6]'
                }`}
              >
                All India ({visible.length})
              </button>
              {dynamicCities.map(({ city, count }) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    onChange(city);
                    setOpen(false);
                  }}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    selectedLocation === city
                      ? 'bg-[#174B3B] text-white'
                      : 'bg-[#FAF7F0] text-[#242824] hover:bg-[#E9EAE6]'
                  }`}
                >
                  {city} ({count})
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
