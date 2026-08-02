import { useAuth, useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthSessionButton } from '@/components/auth-session-button';
import {
  fetchCustomerProfile,
  type CustomerProfile,
} from '@/lib/customer-profile-api';

function getInitials(firstName?: string | null, lastName?: string | null) {
  const first = firstName?.charAt(0) ?? '';
  const last = lastName?.charAt(0) ?? '';
  const initials = `${first}${last}`.trim();
  return initials || '?';
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const { user } = useUser();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isSignedIn) {
        setProfile(null);
        return;
      }
      try {
        const row = await fetchCustomerProfile(getToken);
        if (!cancelled) setProfile(row);
      } catch {
        if (!cancelled) setProfile(null);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [getToken, isSignedIn]);

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E85D04" />
      </View>
    );
  }

  if (!isSignedIn) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.signedOutContent}>
          <Text style={styles.title}>Account</Text>
          <Text style={styles.subtitle}>
            Sign in to view your profile, order history, and saved details.
          </Text>
          <View style={styles.signedOutCard}>
            <AuthSessionButton style={styles.signedOutButton} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User';
  const email =
    user?.primaryEmailAddress?.emailAddress ?? 'No email on file';
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      })
    : '—';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Account</Text>
        <Text style={styles.subtitle}>
          Manage your KitcheNazo profile and session.
        </Text>

        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(user?.firstName, user?.lastName)}
            </Text>
          </View>
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Details</Text>
          <ProfileRow label="First name" value={user?.firstName ?? '—'} />
          <ProfileRow label="Last name" value={user?.lastName ?? '—'} />
          <ProfileRow label="Email" value={email} />
          <ProfileRow
            label="Delivery address"
            value={profile?.address?.trim() || 'Not set yet'}
          />
          <ProfileRow label="Member since" value={memberSince} />
          <ProfileRow
            label="User ID"
            value={user?.id ? `${user.id.slice(0, 18)}…` : '—'}
          />
        </View>

        <Pressable
          onPress={() => router.push('/help')}
          style={({ pressed }) => [styles.helpCard, pressed && styles.helpPressed]}>
          <Text style={styles.helpTitle}>Help Agent</Text>
          <Text style={styles.helpSubtitle}>
            Ask role-aware questions about orders, kitchens, and deliveries.
          </Text>
        </Pressable>

        <AuthSessionButton variant="text" style={styles.signOutButton} />
      </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B6B6B',
    lineHeight: 22,
    marginBottom: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF1E8',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#E85D04',
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 4,
  },
  email: {
    fontSize: 15,
    color: '#6B6B6B',
    textAlign: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  row: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6DE',
    gap: 4,
  },
  rowLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8A8A8A',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  rowValue: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  signOutButton: {
    marginTop: 8,
  },
  helpCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0E6DE',
  },
  helpPressed: {
    opacity: 0.85,
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  helpSubtitle: {
    fontSize: 14,
    color: '#6B6B6B',
    lineHeight: 20,
  },
  signedOutContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  signedOutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0E6DE',
    alignItems: 'center',
  },
  signedOutButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
});
