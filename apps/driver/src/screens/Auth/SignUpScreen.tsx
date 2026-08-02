import {
  splitFullName,
} from '@/lib/driverProfile';
import { syncDriverToBackend } from '@/services/syncDriverToBackend';
import { colors } from '@/theme/colors';
import type { VehicleType } from '@/types/driver';
import { useAuth, useSignUp } from '@clerk/clerk-expo';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const VEHICLE_TYPES: VehicleType[] = ['Car', 'Bike', 'Scooter'];

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

export default function SignUpScreen({ navigation }: Props) {
  const { isLoaded, signUp, setActive } = useSignUp();
  const { getToken } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Car');
  const [licensePlate, setLicensePlate] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return (
      fullName.trim().length > 1 &&
      email.includes('@') &&
      phone.trim().length >= 7 &&
      licensePlate.trim().length >= 2 &&
      password.trim().length >= 6 &&
      !submitting &&
      isLoaded
    );
  }, [fullName, email, phone, licensePlate, password, submitting, isLoaded]);

  const onSignUp = async () => {
    if (!isLoaded || !signUp || !canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      const { firstName, lastName } = splitFullName(fullName);

      await signUp.create({
        emailAddress: email.trim().toLowerCase(),
        password,
        firstName,
        lastName,
        unsafeMetadata: {
          phone: phone.trim(),
          vehicleType,
          licensePlate: licensePlate.trim().toUpperCase(),
          role: 'driver',
        },
      });

      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setPendingVerification(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const onVerify = async () => {
    if (!isLoaded || !signUp || submitting) return;

    if (!code.trim()) {
      setError('Enter the verification code from your email.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const attempt = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      });

      if (attempt.status !== 'complete' || !attempt.createdSessionId) {
        setError('Verification incomplete. Check the code and try again.');
        return;
      }

      await setActive({ session: attempt.createdSessionId });

      const token = await getToken();
      if (token) {
        await syncDriverToBackend(token, {
          vehicleType,
          licensePlate: licensePlate.trim().toUpperCase(),
          phone: phone.trim(),
          fullName: fullName.trim(),
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>KitchNazo Driver</Text>
        <Text style={styles.title}>
          {pendingVerification ? 'Verify your email' : 'Create your driver account'}
        </Text>
        <Text style={styles.subtitle}>
          {pendingVerification
            ? `Enter the one-time code we sent to ${email.trim().toLowerCase()}.`
            : 'Your Clerk account role is stored as driver.'}
        </Text>

        {!pendingVerification ? (
          <>
            <Field
              label="Full Name"
              value={fullName}
              onChangeText={setFullName}
              autoComplete="name"
            />
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Field
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
            />

            <Text style={styles.label}>Vehicle Type</Text>
            <View style={styles.vehicleRow}>
              {VEHICLE_TYPES.map((type) => {
                const active = vehicleType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    style={[styles.vehicleChip, active && styles.vehicleChipActive]}
                    activeOpacity={0.85}
                    onPress={() => setVehicleType(type)}>
                    <Text
                      style={[
                        styles.vehicleText,
                        active && styles.vehicleTextActive,
                      ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Field
              label="License Plate Number"
              value={licensePlate}
              onChangeText={setLicensePlate}
              autoCapitalize="characters"
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="new-password"
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.submit, !canSubmit && styles.submitDisabled]}
              activeOpacity={0.85}
              disabled={!canSubmit}
              onPress={() => void onSignUp()}>
              {submitting ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.submitText}>Create Driver Account</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Field
              label="Verification code"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.submit, submitting && styles.submitDisabled]}
              activeOpacity={0.85}
              disabled={submitting || !isLoaded}
              onPress={() => void onVerify()}>
              {submitting ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.submitText}>Verify Email</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={styles.switchAuth}
          onPress={() => navigation.navigate('SignIn')}>
          <Text style={styles.switchAuthText}>
            Already have an account?{' '}
            <Text style={styles.switchAuthLink}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'number-pad';
  autoComplete?: 'name' | 'email' | 'tel' | 'new-password' | 'off';
};

function Field({
  label,
  value,
  onChangeText,
  secureTextEntry,
  autoCapitalize = 'sentences',
  keyboardType = 'default',
  autoComplete,
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        placeholderTextColor={colors.slateSoft}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        autoComplete={autoComplete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 40,
    gap: 6,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.brand,
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.slate,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: colors.slateMuted,
    lineHeight: 22,
    marginBottom: 18,
  },
  field: {
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.slate,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.slate,
  },
  vehicleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  vehicleChip: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingVertical: 12,
    alignItems: 'center',
  },
  vehicleChipActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  vehicleText: {
    fontWeight: '700',
    color: colors.slateMuted,
  },
  vehicleTextActive: {
    color: colors.white,
  },
  error: {
    color: colors.danger,
    fontWeight: '600',
    marginVertical: 8,
  },
  submit: {
    marginTop: 12,
    backgroundColor: colors.brand,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 16,
  },
  switchAuth: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchAuthText: {
    fontSize: 14,
    color: colors.slateMuted,
  },
  switchAuthLink: {
    color: colors.brand,
    fontWeight: '800',
  },
});
