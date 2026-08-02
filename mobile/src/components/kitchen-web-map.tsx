import type { Kitchen } from '@/constants/kitchen-catalog';
import { useMemo, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

type Coordinate = {
  latitude: number;
  longitude: number;
};

type KitchenWebMapProps = {
  kitchens: Kitchen[];
  center: Coordinate;
  radiusKm: number;
  selectedKitchenId?: string | null;
  apiKey: string;
  onSelectKitchen?: (kitchenId: string) => void;
  onOpenKitchen?: (kitchenId: string) => void;
  onMapReady?: () => void;
  onMapError?: (message: string) => void;
};

function buildMapHtml(
  kitchens: Kitchen[],
  center: Coordinate,
  radiusKm: number,
  selectedKitchenId: string | null | undefined,
  apiKey: string,
) {
  const markers = kitchens.map((kitchen) => ({
    id: kitchen.id,
    name: kitchen.name,
    isOpen: kitchen.isOpen,
    lat: kitchen.location.latitude,
    lng: kitchen.location.longitude,
  }));

  const zoom =
    radiusKm <= 10 ? 12 : radiusKm <= 25 ? 11 : radiusKm <= 50 ? 10 : 9;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #E8E4DF; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const CENTER = ${JSON.stringify(center)};
    const MARKERS = ${JSON.stringify(markers)};
    const SELECTED_ID = ${JSON.stringify(selectedKitchenId ?? null)};
    const ZOOM = ${zoom};

    function glowIcon(isOpen) {
      const color = isOpen ? '#22c55e' : '#ef4444';
      const glow = isOpen ? 'rgba(34,197,94,0.65)' : 'rgba(239,68,68,0.65)';
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">' +
        '<circle cx="18" cy="18" r="14" fill="' + glow + '" />' +
        '<circle cx="18" cy="18" r="8" fill="' + color + '" stroke="#ffffff" stroke-width="2.5" />' +
        '</svg>';
      return {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
        scaledSize: new google.maps.Size(36, 36),
        anchor: new google.maps.Point(18, 18),
      };
    }

    function post(type, payload) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type, payload: payload || {} }));
      }
    }

    function initMap() {
      const map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: CENTER.latitude, lng: CENTER.longitude },
        zoom: ZOOM,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        clickableIcons: false,
      });

      const info = new google.maps.InfoWindow();

      MARKERS.forEach(function (kitchen) {
        const marker = new google.maps.Marker({
          position: { lat: kitchen.lat, lng: kitchen.lng },
          map: map,
          title: kitchen.name,
          icon: glowIcon(kitchen.isOpen),
          zIndex: kitchen.id === SELECTED_ID ? 999 : 1,
        });

        marker.addListener('click', function () {
          info.setContent(
            '<div style="font-family:sans-serif;padding:4px 2px;min-width:140px">' +
              '<div style="font-weight:800;font-size:14px;color:#1A1A1A;margin-bottom:4px">' + kitchen.name + '</div>' +
              '<div style="font-size:12px;color:' + (kitchen.isOpen ? '#16a34a' : '#dc2626') + ';font-weight:700;margin-bottom:8px">' +
                (kitchen.isOpen ? 'Open now' : 'Closed') +
              '</div>' +
              '<button id="view-menu-btn" style="background:#E85D04;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-weight:700;font-size:12px;width:100%">' +
                'View Menu' +
              '</button>' +
            '</div>'
          );
          info.open({ map: map, anchor: marker });
          post('selectKitchen', { id: kitchen.id });

          google.maps.event.addListenerOnce(info, 'domready', function () {
            var btn = document.getElementById('view-menu-btn');
            if (btn) {
              btn.addEventListener('click', function () {
                post('openKitchen', { id: kitchen.id });
              });
            }
          });
        });
      });

      post('mapReady', {});
    }

    window.initMap = initMap;
    window.gm_authFailure = function () {
      post('authFailure', {});
      document.getElementById('map').innerHTML =
        '<div style="padding:24px;font-family:sans-serif;color:#5C5C5C;text-align:center">' +
        '<p style="font-weight:700;color:#1A1A1A">Map could not load</p>' +
        '<p>Check that the Google Maps JavaScript API is enabled for this API key.</p>' +
        '</div>';
    };
  </script>
  <script async defer src="https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap"></script>
</body>
</html>`;
}

export function KitchenWebMap({
  kitchens,
  center,
  radiusKm,
  selectedKitchenId,
  apiKey,
  onSelectKitchen,
  onOpenKitchen,
  onMapReady,
  onMapError,
}: KitchenWebMapProps) {
  const readyRef = useRef(false);

  const html = useMemo(
    () => buildMapHtml(kitchens, center, radiusKm, selectedKitchenId, apiKey),
    // Rebuild when the important inputs change; selected id alone shouldn't remount the whole map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      apiKey,
      center.latitude,
      center.longitude,
      radiusKm,
      kitchens.map((k) => `${k.id}:${k.isOpen}`).join('|'),
    ],
  );

  const mapKey = `${center.latitude.toFixed(4)}-${center.longitude.toFixed(4)}-${radiusKm}-${kitchens.length}`;

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type: string;
        payload?: { id?: string };
      };

      if (data.type === 'mapReady' && !readyRef.current) {
        readyRef.current = true;
        onMapReady?.();
      }

      if (data.type === 'authFailure') {
        onMapError?.(
          'Google Maps could not authenticate. Enable Maps JavaScript API for this key.',
        );
      }

      if (data.type === 'selectKitchen' && data.payload?.id) {
        onSelectKitchen?.(data.payload.id);
      }

      if (data.type === 'openKitchen' && data.payload?.id) {
        onOpenKitchen?.(data.payload.id);
      }
    } catch {
      // Ignore malformed messages.
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        key={mapKey}
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        onMessage={onMessage}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        setSupportMultipleWindows={false}
        androidLayerType={Platform.OS === 'android' ? 'hardware' : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#E8E4DF',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
