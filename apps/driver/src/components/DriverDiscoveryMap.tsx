import type { KitchenMarker } from '@/types/kitchen';
import { useMemo, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

type Coordinate = {
  latitude: number;
  longitude: number;
};

type DriverDiscoveryMapProps = {
  kitchens: KitchenMarker[];
  driverLocation: Coordinate;
  apiKey: string;
  onMapReady?: () => void;
  onMapError?: (message: string) => void;
};

function buildMapHtml(
  kitchens: KitchenMarker[],
  driverLocation: Coordinate,
  apiKey: string,
) {
  const markers = kitchens.map((kitchen) => ({
    id: kitchen.id,
    name: kitchen.name,
    isOpen: kitchen.isOpen,
    lat: kitchen.latitude,
    lng: kitchen.longitude,
  }));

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
    const CENTER = ${JSON.stringify(driverLocation)};
    const MARKERS = ${JSON.stringify(markers)};

    function kitchenIcon(isOpen) {
      return {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 11,
        fillColor: isOpen ? '#22c55e' : '#ef4444',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2.5,
      };
    }

    function driverIcon() {
      return {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 12,
        fillColor: '#2563EB',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3,
      };
    }

    function post(type, payload) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: type, payload: payload || {} }));
      }
    }

    function initMap() {
      var map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: CENTER.latitude, lng: CENTER.longitude },
        zoom: 13,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        clickableIcons: false,
      });

      new google.maps.Marker({
        position: { lat: CENTER.latitude, lng: CENTER.longitude },
        map: map,
        title: 'You',
        icon: driverIcon(),
        zIndex: 1000,
      });

      var bounds = new google.maps.LatLngBounds();
      bounds.extend({ lat: CENTER.latitude, lng: CENTER.longitude });

      MARKERS.forEach(function (kitchen) {
        if (typeof kitchen.lat !== 'number' || typeof kitchen.lng !== 'number') return;
        if (!isFinite(kitchen.lat) || !isFinite(kitchen.lng)) return;

        new google.maps.Marker({
          position: { lat: kitchen.lat, lng: kitchen.lng },
          map: map,
          title: kitchen.name,
          icon: kitchenIcon(kitchen.isOpen),
          zIndex: 100,
        });

        bounds.extend({ lat: kitchen.lat, lng: kitchen.lng });
      });

      if (MARKERS.length > 0) {
        map.fitBounds(bounds, 72);
        var listener = google.maps.event.addListenerOnce(map, 'bounds_changed', function () {
          if (map.getZoom() > 15) map.setZoom(15);
        });
      }

      post('mapReady', { kitchenCount: MARKERS.length });
    }

    window.initMap = initMap;
    window.gm_authFailure = function () {
      post('authFailure', {});
      document.getElementById('map').innerHTML =
        '<div style="padding:24px;font-family:sans-serif;color:#5C5C5C;text-align:center">' +
        '<p style="font-weight:700;color:#1A1A1A">Map could not load</p>' +
        '<p>Enable Maps JavaScript API for this Google API key.</p>' +
        '</div>';
    };
  </script>
  <script async defer src="https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap"></script>
</body>
</html>`;
}

/**
 * WebView Google Maps — works in Expo Go (native react-native-maps tiles do not).
 */
export function DriverDiscoveryMap({
  kitchens,
  driverLocation,
  apiKey,
  onMapReady,
  onMapError,
}: DriverDiscoveryMapProps) {
  const readyRef = useRef(false);

  const kitchenSignature = kitchens
    .map((k) => `${k.id}:${k.isOpen}:${k.latitude.toFixed(4)},${k.longitude.toFixed(4)}`)
    .join('|');

  const html = useMemo(
    () => buildMapHtml(kitchens, driverLocation, apiKey),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apiKey, driverLocation.latitude, driverLocation.longitude, kitchenSignature],
  );

  const mapKey = `${driverLocation.latitude.toFixed(4)}-${driverLocation.longitude.toFixed(4)}-${kitchenSignature}`;

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type: string;
      };

      if (data.type === 'mapReady' && !readyRef.current) {
        readyRef.current = true;
        onMapReady?.();
      }

      if (data.type === 'authFailure') {
        onMapError?.(
          'Google Maps auth failed. Enable Maps JavaScript API for this key.',
        );
      }
    } catch {
      // ignore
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#E8E4DF',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
