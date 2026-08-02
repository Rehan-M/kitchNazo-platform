import { fetchGroupOrder, formatApiError } from '@/lib/group-order-api';
import { useGroupOrderStore } from '@/store/useGroupOrderStore';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function JoinGroupOrderScreen() {
  const router = useRouter();
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const setGroupSession = useGroupOrderStore((state) => state.setSession);
  const setParticipantName = useGroupOrderStore(
    (state) => state.setParticipantName,
  );

  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);

  const handleJoinGroupOrder = async () => {
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      Alert.alert(
        'Enter code',
        'Ask your friend for the 6-character group order code.',
      );
      return;
    }

    if (!isSignedIn) {
      router.push('/(auth)/sign-in');
      return;
    }

    setJoining(true);
    try {
      const session = await fetchGroupOrder(getToken, code);
      setGroupSession(session);
      const defaultName =
        user?.firstName?.trim() || user?.fullName?.trim() || 'Guest';
      setParticipantName(defaultName);
      setJoinCode('');
      router.replace({
        pathname: '/kitchen/[id]',
        params: { id: session.kitchenId, groupCode: session.groupOrderCode },
      });
    } catch (error) {
      Alert.alert('Could not join', formatApiError(error));
    } finally {
      setJoining(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.85}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Join Group Order</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>Enter invite code</Text>
        <Text style={styles.subtitle}>
          Ask the host for their 6-character group order code, then join their
          kitchen menu to add your items.
        </Text>

        <TextInput
          value={joinCode}
          onChangeText={(value) => setJoinCode(value.toUpperCase())}
          placeholder="e.g. AB12CD"
          placeholderTextColor="#8A8A8A"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={6}
          style={styles.codeInput}
        />

        <TouchableOpacity
          style={[styles.joinButton, joining && styles.joinButtonDisabled]}
          activeOpacity={0.85}
          disabled={joining}
          onPress={() => void handleJoinGroupOrder()}>
          {joining ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.joinButtonText}>Join Group Order</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6DE',
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 12,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E85D04',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  headerSpacer: {
    width: 64,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#6B6B6B',
    marginBottom: 24,
  },
  codeInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 4,
    textAlign: 'center',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  joinButton: {
    backgroundColor: '#E85D04',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  joinButtonDisabled: {
    opacity: 0.6,
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
