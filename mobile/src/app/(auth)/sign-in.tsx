import { useSignIn } from '@clerk/clerk-expo';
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

type VerificationStep = 'first' | 'second';

async function startEmailCodeVerification(
  signIn: NonNullable<ReturnType<typeof useSignIn>['signIn']>,
  step: VerificationStep,
) {
  if (step === 'second') {
    await signIn.prepareSecondFactor({ strategy: 'email_code' });
    return;
  }

  const emailFactor = signIn.supportedFirstFactors?.find(
    (factor) => factor.strategy === 'email_code',
  );

  if (!emailFactor || !('emailAddressId' in emailFactor)) {
    throw new Error('Email verification is not available for this account.');
  }

  await signIn.prepareFirstFactor({
    strategy: 'email_code',
    emailAddressId: emailFactor.emailAddressId,
  });
}

export default function SignInScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verificationStep, setVerificationStep] =
    useState<VerificationStep>('second');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const completeSignIn = async (sessionId: string | null) => {
    if (!sessionId) {
      throw new Error('No session was created. Please try again.');
    }

    await setActive({ session: sessionId });
    router.replace('/(tabs)');
  };

  const handleIncompleteSignIn = async () => {
    if (!signIn) {
      return false;
    }

    if (signIn.status === 'needs_second_factor') {
      const supportsEmailCode = signIn.supportedSecondFactors?.some(
        (factor) => factor.strategy === 'email_code',
      );

      if (supportsEmailCode) {
        await startEmailCodeVerification(signIn, 'second');
        setVerificationStep('second');
        setPendingVerification(true);
        return true;
      }
    }

    if (signIn.status === 'needs_first_factor') {
      const supportsEmailCode = signIn.supportedFirstFactors?.some(
        (factor) => factor.strategy === 'email_code',
      );

      if (supportsEmailCode) {
        await startEmailCodeVerification(signIn, 'first');
        setVerificationStep('first');
        setPendingVerification(true);
        return true;
      }
    }

    if (signIn.status === 'needs_new_password') {
      Alert.alert(
        'Password reset required',
        'Your account needs a new password. Use Forgot password in Clerk or reset it from the Clerk dashboard.',
      );
      return true;
    }

    return false;
  };

  const onSignIn = async () => {
    if (!isLoaded || !signIn || isSubmitting) {
      return;
    }

    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const attempt = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (attempt.status === 'complete') {
        await completeSignIn(attempt.createdSessionId);
        return;
      }

      const handled = await handleIncompleteSignIn();

      if (!handled) {
        Alert.alert(
          'Sign in incomplete',
          'This account needs an extra verification step that is not supported yet. Try verifying your email from the sign-up screen or contact support.',
        );
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in.';
      Alert.alert('Sign in failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onVerifyCode = async () => {
    if (!isLoaded || !signIn || isSubmitting) {
      return;
    }

    if (!code.trim()) {
      Alert.alert('Missing code', 'Enter the verification code from your email.');
      return;
    }

    setIsSubmitting(true);

    try {
      const attempt =
        verificationStep === 'second'
          ? await signIn.attemptSecondFactor({
              strategy: 'email_code',
              code: code.trim(),
            })
          : await signIn.attemptFirstFactor({
              strategy: 'email_code',
              code: code.trim(),
            });

      if (attempt.status === 'complete') {
        await completeSignIn(attempt.createdSessionId);
        return;
      }

      const handled = await handleIncompleteSignIn();

      if (!handled) {
        Alert.alert(
          'Verification incomplete',
          'Please check the code and try again.',
        );
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Verification failed.';
      Alert.alert('Verification failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onResendCode = async () => {
    if (!isLoaded || !signIn || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      await startEmailCodeVerification(signIn, verificationStep);
      Alert.alert('Code sent', 'A new verification code was sent to your email.');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to resend code.';
      Alert.alert('Could not resend code', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenLayout
      title="Sign in"
      subtitle="Enter your email and password to continue"
      footerText="New to KitcheNazo?"
      footerLinkText="Create an account"
      footerHref="/(auth)/sign-up">
      <View style={styles.form}>
        {!pendingVerification ? (
          <>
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
              placeholder="Your password"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
            />

            <TouchableOpacity
              style={[styles.button, isSubmitting && styles.buttonDisabled]}
              activeOpacity={0.85}
              disabled={isSubmitting || !isLoaded}
              onPress={onSignIn}>
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Sign In</Text>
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
              onPress={onVerifyCode}>
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Verify & Sign In</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              activeOpacity={0.85}
              disabled={isSubmitting || !isLoaded}
              onPress={onResendCode}>
              <Text style={styles.linkButtonText}>Resend code</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              activeOpacity={0.85}
              disabled={isSubmitting}
              onPress={() => {
                setPendingVerification(false);
                setCode('');
              }}>
              <Text style={styles.linkButtonText}>Back to sign in</Text>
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
  linkButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  linkButtonText: {
    color: '#E85D04',
    fontSize: 14,
    fontWeight: '700',
  },
  loadingHint: {
    textAlign: 'center',
    fontSize: 13,
    color: '#8A8A8A',
  },
});
