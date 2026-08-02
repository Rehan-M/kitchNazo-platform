import { useAuth, useUser } from '@clerk/clerk-expo';
import { Link } from 'expo-router';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthSessionButton } from '@/components/auth-session-button';

export default function Index() {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E85D04" />
      </View>
    );
  }

  const displayName =
    user?.firstName?.trim() ||
    user?.fullName?.split(' ')[0] ||
    user?.primaryEmailAddress?.emailAddress?.split('@')[0] ||
    'there';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.card}>
          {isSignedIn ? (
            <>
              <Text style={styles.greeting}>Welcome, {displayName}!</Text>
              <Text style={styles.subtitle}>
                Your KitcheNazo account is ready. Browse local kitchens or manage
                your profile.
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.greeting}>Welcome to KitcheNazo</Text>
              <Text style={styles.subtitle}>
                Discover local kitchens and order your favorites. Sign in to
                save your profile and track orders.
              </Text>
            </>
          )}
        </View>

        <Link href="/(tabs)" asChild>
          <TouchableOpacity style={styles.primaryButton} activeOpacity={0.85}>
            <Text style={styles.primaryButtonText}>Browse Kitchens</Text>
          </TouchableOpacity>
        </Link>

        {isSignedIn ? (
          <Link href="/(tabs)/profile" asChild>
            <TouchableOpacity style={styles.secondaryButton} activeOpacity={0.85}>
              <Text style={styles.secondaryButtonText}>My Profile</Text>
            </TouchableOpacity>
          </Link>
        ) : (
          <Link href="/(auth)/sign-up" asChild>
            <TouchableOpacity style={styles.secondaryButton} activeOpacity={0.85}>
              <Text style={styles.secondaryButtonText}>Create Account</Text>
            </TouchableOpacity>
          </Link>
        )}

        <AuthSessionButton variant="text" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9F5',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF9F5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 8,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B6B6B',
    lineHeight: 24,
  },
  primaryButton: {
    backgroundColor: '#E85D04',
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#E85D04',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  secondaryButtonText: {
    color: '#E85D04',
    fontSize: 16,
    fontWeight: '700',
  },
});
