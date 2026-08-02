import { colors } from '@/theme/colors';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type Props = {
  /** Compact kitchen/online meta shown under the welcome line. */
  subtitle?: string;
};

/**
 * Persistent map header — welcome + logout when signed in.
 */
export function DriverMapHeader({ subtitle }: Props) {
  const { isSignedIn, isLoaded, signOut } = useAuth();
  const { user } = useUser();
  const [busy, setBusy] = useState(false);

  const firstName =
    user?.firstName?.trim() ||
    user?.fullName?.trim()?.split(/\s+/)[0] ||
    'Driver';

  const onLogout = async () => {
    setBusy(true);
    try {
      await signOut();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.header}>
      <View style={styles.copy}>
        {!isLoaded ? (
          <Text style={styles.welcome}>Loading…</Text>
        ) : isSignedIn ? (
          <>
            <Text style={styles.welcome}>Welcome back, {firstName}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </>
        ) : (
          <Text style={styles.welcome}>Sign in to go online</Text>
        )}
      </View>

      {isLoaded ? (
        isSignedIn ? (
          <TouchableOpacity
            style={styles.logoutBtn}
            activeOpacity={0.85}
            disabled={busy}
            onPress={() => void onLogout()}>
            {busy ? (
              <ActivityIndicator size="small" color={colors.slate} />
            ) : (
              <Text style={styles.logoutText}>Logout</Text>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.loginBtn}>
            <Text style={styles.loginText}>Login</Text>
          </View>
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 52,
    left: 16,
    right: 16,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  welcome: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.slate,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.slateMuted,
  },
  logoutBtn: {
    minWidth: 84,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.slate,
  },
  loginBtn: {
    borderRadius: 12,
    backgroundColor: colors.brand,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  loginText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.white,
  },
});
