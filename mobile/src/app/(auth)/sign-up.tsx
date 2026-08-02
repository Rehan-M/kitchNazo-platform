import { useAuth, useSignUp } from '@clerk/clerk-expo';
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
import { AuthScreenLayout } from '@/components/auth-screen-layout';
import { DeliveryAddressAutocomplete } from '@/components/delivery-address-autocomplete';
import { formatApiError } from '@/lib/api-client';
import { upsertCustomerProfile } from '@/lib/customer-profile-api';

export default function SignUpScreen() {
  const { signUp, setActive, isLoaded } = useSignUp();
  const { getToken } = useAuth();
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [code, setCode] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSignUp = async () => {
    if (!isLoaded || isSubmitting) {
      return;
    }

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !address.trim()
    ) {
      Alert.alert(
        'Missing fields',
        'Please enter your name, email, password, and delivery address.',
      );
      return;
    }

    if (latitude == null || longitude == null) {
      Alert.alert(
        'Select an address',
        'Pick your delivery address from the Google suggestions so we can place you on the map.',
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await signUp.create({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        emailAddress: email.trim(),
        password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setPendingVerification(true);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to create account.';
      Alert.alert('Sign up failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onVerify = async () => {
    if (!isLoaded || isSubmitting) {
      return;
    }

    if (!code.trim()) {
      Alert.alert('Missing code', 'Enter the verification code from your email.');
      return;
    }

    setIsSubmitting(true);

    try {
      const attempt = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      });

      if (attempt.status === 'complete') {
        await setActive({ session: attempt.createdSessionId });

        try {
          await upsertCustomerProfile(getToken, {
            address: address.trim(),
            latitude: latitude ?? undefined,
            longitude: longitude ?? undefined,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
          });
        } catch (profileError) {
          Alert.alert(
            'Account created',
            `Signed up, but address could not be saved yet: ${formatApiError(profileError)}. You can update it later on your profile.`,
          );
        }

        router.replace('/(tabs)');
        return;
      }

      Alert.alert(
        'Verification incomplete',
        'Please check the code and try again.',
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Verification failed.';
      Alert.alert('Verification failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Create account"
      subtitle="Join KitcheNazo and start ordering"
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerHref="/(auth)/sign-in"
      scrollEnabled={false}>
      <View style={styles.form}>
        {!pendingVerification ? (
          <>
            <Text style={styles.label}>First name</Text>
            <TextInput
              autoCapitalize="words"
              autoComplete="given-name"
              placeholder="First name"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
            />

            <Text style={styles.label}>Last name</Text>
            <TextInput
              autoCapitalize="words"
              autoComplete="family-name"
              placeholder="Last name"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="you@example.com"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              secureTextEntry
              placeholder="Create a password"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
            />

            <Text style={styles.label}>Delivery address</Text>
            {/* High z-index so Places dropdown overlays fields below without layout jump */}
            <View style={styles.placesWrap}>
              <DeliveryAddressAutocomplete
                placeholder="123 King St W, Hamilton, ON"
                onSelect={({ address: nextAddress, latitude: lat, longitude: lng }) => {
                  setAddress(nextAddress);
                  setLatitude(lat);
                  setLongitude(lng);
                }}
              />
            </View>
            {latitude != null && longitude != null ? (
              <Text style={styles.selectedHint}>
                Selected · {address}
              </Text>
            ) : (
              <Text style={styles.hint}>
                Choose a suggestion from the list so we can center kitchens near
                you.
              </Text>
            )}

            <TouchableOpacity
              style={[styles.button, isSubmitting && styles.buttonDisabled]}
              activeOpacity={0.85}
              disabled={isSubmitting || !isLoaded}
              onPress={onSignUp}>
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Create Account</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.verificationText}>
              Enter the verification code sent to {email}
            </Text>

            <Text style={styles.label}>Verification code</Text>
            <TextInput
              keyboardType="number-pad"
              placeholder="123456"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              value={code}
              onChangeText={setCode}
            />

            <TouchableOpacity
              style={[styles.button, isSubmitting && styles.buttonDisabled]}
              activeOpacity={0.85}
              disabled={isSubmitting || !isLoaded}
              onPress={onVerify}>
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Verify Email</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        {!isLoaded ? (
          <Text style={styles.loadingHint}>Connecting to auth…</Text>
        ) : null}
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 12,
    width: '100%',
    overflow: 'visible',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B6B6B',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  input: {
    backgroundColor: '#FFF9F5',
    borderWidth: 1,
    borderColor: '#F0E6DE',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
  },
  placesWrap: {
    zIndex: 40,
    elevation: 40,
    marginBottom: 4,
  },
  hint: {
    fontSize: 12,
    color: '#8A8A8A',
    lineHeight: 17,
    marginTop: -4,
  },
  selectedHint: {
    fontSize: 12,
    color: '#E85D04',
    lineHeight: 17,
    marginTop: -4,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#E85D04',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  verificationText: {
    fontSize: 15,
    color: '#6B6B6B',
    lineHeight: 22,
    marginBottom: 4,
  },
  loadingHint: {
    textAlign: 'center',
    fontSize: 13,
    color: '#8A8A8A',
  },
});
