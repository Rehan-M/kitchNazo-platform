import * as SecureStore from 'expo-secure-store';

/**
 * Clerk Expo token cache backed by expo-secure-store.
 */
export const tokenCache = {
  async getToken(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Ignore SecureStore write failures (e.g. web / restricted environments).
    }
  },
};
