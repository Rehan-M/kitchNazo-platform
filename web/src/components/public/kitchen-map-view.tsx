import type { Kitchen } from '@/constants/kitchen-catalog';
import { filterKitchensByRadius, radiusToMapZoom, type LatLng } from '@/lib/geo';
import { GoogleMap, InfoWindow, Marker, OverlayView, useJsApiLoader } from '@react-google-maps/api';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

const RADIUS_OPTIONS_KM = [10, 25, 50, 100] as const;

const MAP_CONTAINER_STYLE = {
  width: '100%',
  height: '100%',
};

const MAP_OPTIONS: google.maps.MapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: true,
};

function buildGlowMarkerIcon(isOpen: boolean): google.maps.Icon {
  const color = isOpen ? '#22c55e' : '#ef4444';
  const glow = isOpen ? 'rgba(34,197,94,0.65)' : 'rgba(239,68,68,0.65)';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
      <defs>
        <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <circle cx="18" cy="18" r="14" fill="${glow}" filter="url(#glow)" />
      <circle cx="18" cy="18" r="8" fill="${color}" stroke="#ffffff" stroke-width="2.5" />
    </svg>
  `.trim();

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: new google.maps.Size(36, 36),
    anchor: new google.maps.Point(18, 18),
  };
}

type KitchenMapViewProps = {
  kitchens: Kitchen[];
  userLocation: LatLng;
  radiusKm: number;
  onRadiusChange: (radiusKm: number) => void;
  onUserLocationChange: (location: LatLng) => void;
  /** When true, map stretches edge-to-edge with no rounded card frame. */
  fullBleed?: boolean;
  /** Called whenever the filtered map kitchen list changes. */
  onVisibleKitchensChange?: (kitchens: Kitchen[]) => void;
};

export function KitchenMapView({
  kitchens,
  userLocation,
  radiusKm,
  onRadiusChange,
  onUserLocationChange,
  fullBleed = false,
  onVisibleKitchensChange,
}: KitchenMapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'kitchenazo-storefront-map',
    googleMapsApiKey: apiKey,
  });

  const [selectedKitchen, setSelectedKitchen] = useState<Kitchen | null>(null);
  const [hoveredKitchen, setHoveredKitchen] = useState<Kitchen | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const visibleKitchens = useMemo(
    () => filterKitchensByRadius(kitchens, userLocation, radiusKm),
    [kitchens, userLocation, radiusKm],
  );

  useEffect(() => {
    onVisibleKitchensChange?.(visibleKitchens);
  }, [visibleKitchens, onVisibleKitchensChange]);

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onUserLocationChange({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        // Keep Hamilton default when permission is denied or unavailable.
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }, [onUserLocationChange]);

  useEffect(() => {
    if (!map) return;
    map.panTo(userLocation);
    map.setZoom(radiusToMapZoom(radiusKm));
  }, [map, userLocation, radiusKm]);

  const onLoad = useCallback((loadedMap: google.maps.Map) => {
    setMap(loadedMap);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const toolbar = (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
        fullBleed ? 'px-4 py-3 sm:px-6 lg:px-8' : ''
      }`}
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">Live map</p>
        <p className="text-sm text-neutral-600">
          {visibleKitchens.length} kitchen{visibleKitchens.length === 1 ? '' : 's'} within{' '}
          {radiusKm} km
        </p>
      </div>

      <div className="inline-flex flex-wrap gap-2 rounded-xl border border-[#F0E6DE] bg-white p-1 shadow-sm">
        {RADIUS_OPTIONS_KM.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onRadiusChange(option)}
            className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              radiusKm === option
                ? 'bg-[#E85D04] text-white'
                : 'text-neutral-600 hover:bg-[#FFF9F5] hover:text-[#E85D04]'
            }`}
          >
            {option} km
          </button>
        ))}
      </div>
    </div>
  );

  const legend = (
    <div
      className={`flex flex-wrap items-center gap-4 border-t border-[#F0E6DE] bg-white px-4 py-3 text-xs text-neutral-600 sm:px-6 lg:px-8`}
    >
      <span className="inline-flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
        Open
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
        Closed
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-blue-600" />
        You
      </span>
    </div>
  );

  if (!apiKey) {
    return (
      <div className="flex min-h-[420px] items-center justify-center bg-white p-8 text-center">
        <p className="text-sm text-neutral-600">
          Add <code className="font-mono text-xs">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to enable
          the live map.
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-[420px] items-center justify-center bg-red-50 p-8 text-center">
        <p className="text-sm font-medium text-red-700">Unable to load Google Maps.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-[420px] items-center justify-center bg-white">
        <p className="text-sm text-neutral-500">Loading map…</p>
      </div>
    );
  }

  const mapCanvas = (
    <div
      className={
        fullBleed
          ? 'h-[min(70vh,720px)] w-full min-h-[480px]'
          : 'h-[360px] w-full sm:h-[420px] lg:h-[480px]'
      }
    >
      <GoogleMap
        mapContainerStyle={MAP_CONTAINER_STYLE}
        center={userLocation}
        zoom={radiusToMapZoom(radiusKm)}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={MAP_OPTIONS}
      >
        <Marker
          position={userLocation}
          icon={{
            path: google.maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#2563eb',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
          }}
          title="Your location"
        />

        {visibleKitchens.map((kitchen) => (
          <Marker
            key={kitchen.id}
            position={{
              lat: kitchen.location.latitude,
              lng: kitchen.location.longitude,
            }}
            icon={buildGlowMarkerIcon(kitchen.isOpen)}
            onMouseOver={() => setHoveredKitchen(kitchen)}
            onMouseOut={() =>
              setHoveredKitchen((current) => (current?.id === kitchen.id ? null : current))
            }
            onClick={() => {
              setHoveredKitchen(null);
              setSelectedKitchen(kitchen);
            }}
          />
        ))}

        {hoveredKitchen && hoveredKitchen.id !== selectedKitchen?.id ? (
          <OverlayView
            position={{
              lat: hoveredKitchen.location.latitude,
              lng: hoveredKitchen.location.longitude,
            }}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: 'translate(-50%, calc(-100% - 40px))',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
                background: '#111827',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 700,
                lineHeight: 1.2,
                padding: '8px 12px',
                borderRadius: 8,
                boxShadow: '0 8px 20px rgba(0,0,0,0.25)',
                zIndex: 1000,
              }}
            >
              {hoveredKitchen.name}
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  marginLeft: 8,
                  background: hoveredKitchen.isOpen ? '#34d399' : '#f87171',
                  verticalAlign: 'middle',
                }}
              />
            </div>
          </OverlayView>
        ) : null}

        {selectedKitchen ? (
          <InfoWindow
            position={{
              lat: selectedKitchen.location.latitude,
              lng: selectedKitchen.location.longitude,
            }}
            onCloseClick={() => setSelectedKitchen(null)}
          >
            <div className="min-w-[180px] space-y-3 p-1">
              <div>
                <p className="font-bold text-[#1A1A1A]">{selectedKitchen.name}</p>
                <p
                  className={`mt-1 text-xs font-bold uppercase tracking-wide ${
                    selectedKitchen.isOpen ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {selectedKitchen.isOpen ? 'Open' : 'Closed'}
                </p>
              </div>
              <Link
                href={`/kitchen/${selectedKitchen.id}`}
                className="inline-flex w-full items-center justify-center rounded-lg bg-[#E85D04] px-3 py-2 text-xs font-bold text-white"
              >
                View Menu
              </Link>
            </div>
          </InfoWindow>
        ) : null}
      </GoogleMap>
    </div>
  );

  if (fullBleed) {
    return (
      <div className="w-full bg-white">
        {toolbar}
        {mapCanvas}
        {legend}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {toolbar}
      <div className="overflow-hidden rounded-2xl border border-[#F0E6DE] bg-white shadow-sm">
        {mapCanvas}
        {legend}
      </div>
    </div>
  );
}
