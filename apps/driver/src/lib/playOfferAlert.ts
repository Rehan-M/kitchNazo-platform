import { Platform, Vibration } from 'react-native';

/**
 * Alert the driver when a new delivery offer arrives.
 *
 * Note: `expo-av` / `ExponentAV` is not available in Expo Go for this SDK,
 * so we use a distinctive vibration pattern (works in Expo Go + emulators).
 * After a custom native build with expo-av, you can swap in Audio.Sound here.
 */
export async function playOfferAlert(): Promise<void> {
  try {
    if (Platform.OS === 'android') {
      // pattern: wait, vibrate, pause, vibrate, pause, vibrate
      Vibration.vibrate([0, 450, 180, 450, 180, 650]);
    } else {
      Vibration.vibrate([0, 400, 200, 400]);
    }
  } catch (err) {
    console.warn('[playOfferAlert] vibration unavailable', err);
  }
}
