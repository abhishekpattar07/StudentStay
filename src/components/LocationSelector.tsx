'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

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

  const dynamicCities = useMemo(() => {
    const counts = new Map<string, number>();
    properties.forEach((p) => {
      counts.set(p.city, (counts.get(p.city) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([city, count]) => ({
      city,
      count,
    }));
  }, [properties]);

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('Location is not supported by this browser.');
      return;
    }
    setGeoStatus('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      () => {
        setGeoStatus('Location detected! Showing all nearby stays.');
        onChange('All India');
        setOpen(false);
      },
      () => {
        setGeoStatus('Permission denied. You can type any Indian city below.');
      }
    );
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#EDE4DA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#202124] shadow-sm transition hover:border-[#F58220]"
      >
        <MapPin className="h-3.5 w-3.5 text-[#F58220]" />
        <span>{selectedLocation || 'All India'}</span>
        <ChevronDown className="h-3.5 w-3.5 text-[#727272]" />
      </button>

      {open && (
        <div className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border border-[#EDE4DA] bg-white p-3.5 shadow-xl">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold text-[#202124]">
              Select Any Indian City
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close location picker"
              className="text-[#727272] hover:text-[#202124]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[#EDE4DA] bg-[#FFF8F0] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#F58220]" />
            <input
              type="text"
              placeholder="Type city, state, locality, or PIN..."
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customInput.trim()) {
                  onChange(customInput.trim());
                  setOpen(false);
                }
              }}
              className="w-full bg-transparent text-xs outline-none"
            />
          </div>

          {customInput.trim() && (
            <button
              type="button"
              onClick={() => {
                onChange(customInput.trim());
                setOpen(false);
              }}
              className="mt-2 w-full rounded-xl bg-[#F58220] px-3 py-1.5 text-left text-xs font-semibold text-white"
            >
              Search in &ldquo;{customInput.trim()}&rdquo;
            </button>
          )}

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            className="mt-2 flex w-full items-center gap-1.5 rounded-xl bg-[#FCEBDD]/80 px-3 py-2 text-xs font-semibold text-[#E66E0B] hover:bg-[#FCEBDD]"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>Use Current Location</span>
          </button>

          {geoStatus && (
            <p className="mt-1.5 text-[11px] text-[#727272]">{geoStatus}</p>
          )}

          <div className="mt-3 border-t border-[#EDE4DA] pt-2">
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#727272]">
              Active Cities
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onChange('All India');
                  setOpen(false);
                }}
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  selectedLocation === 'All India'
                    ? 'bg-[#F58220] text-white'
                    : 'bg-[#FFF8F0] text-[#202124] hover:bg-[#FCEBDD]'
                }`}
              >
                All India ({properties.length})
              </button>
              {dynamicCities.map(({ city, count }) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    onChange(city);
                    setOpen(false);
                  }}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    selectedLocation === city
                      ? 'bg-[#F58220] text-white'
                      : 'bg-[#FFF8F0] text-[#202124] hover:bg-[#FCEBDD]'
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
