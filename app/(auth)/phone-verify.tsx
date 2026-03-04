import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '@/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';

export default function PhoneVerifyScreen() {
  const insets = useSafeAreaInsets();
  const { signInWithOtp, verifyOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address');
      return;
    }
    setLoading(true);
    setError('');
    const { error: err } = await signInWithOtp(email.trim().toLowerCase());
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setStep('otp');
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 6) {
      setError('Enter the code');
      return;
    }
    setLoading(true);
    setError('');
    const { error: err } = await verifyOtp(email.trim().toLowerCase(), otp);
    setLoading(false);
    if (err) {
      setError(err.message);
    }
    // Auth state change will handle navigation
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing.lg },
        ]}
      >
        <Pressable
          onPress={() => (step === 'otp' ? setStep('email') : router.back())}
          style={styles.backButton}
        >
          <IconSymbol name="chevron.left" size={24} color={Colors.dark.text} />
        </Pressable>

        {step === 'email' ? (
          <Animated.View
            key="email"
            entering={FadeInUp.duration(400).springify()}
            style={styles.content}
          >
            <View style={styles.header}>
              <Text style={styles.title}>{"What's your\nemail?"}</Text>
              <Text style={styles.subtitle}>
                {"We'll email you a code to sign in."}
              </Text>
            </View>

            <TextInput
              style={styles.emailField}
              placeholder="you@example.com"
              placeholderTextColor={Colors.dark.textTertiary}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoFocus
              selectionColor={Brand.orange}
              cursorColor={Brand.orange}
            />

            {error ? (
              <Animated.Text entering={FadeInDown.duration(200)} style={styles.error}>
                {error}
              </Animated.Text>
            ) : null}

            <Button
              size="lg"
              onPress={handleSendOtp}
              loading={loading}
              disabled={!email.includes('@')}
              style={styles.button}
            >
              Send Code
            </Button>
          </Animated.View>
        ) : (
          <Animated.View
            key="otp"
            entering={FadeInUp.duration(400).springify()}
            style={styles.content}
          >
            <View style={styles.header}>
              <Text style={styles.title}>Enter the code</Text>
              <Text style={styles.subtitle}>Sent to {email}</Text>
            </View>

            <View style={styles.otpContainer}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.otpBox,
                    otp.length === i && styles.otpBoxActive,
                    otp.length > i && styles.otpBoxFilled,
                  ]}
                >
                  <Text style={styles.otpDigit}>{otp[i] || ''}</Text>
                </View>
              ))}
              <TextInput
                style={styles.otpHiddenInput}
                value={otp}
                onChangeText={(text) => {
                  setOtp(text.replace(/\D/g, '').slice(0, 6));
                  setError('');
                }}
                keyboardType="number-pad"
                autoFocus
                maxLength={6}
                caretHidden
              />
            </View>

            {error ? (
              <Animated.Text entering={FadeInDown.duration(200)} style={styles.error}>
                {error}
              </Animated.Text>
            ) : null}

            <Button
              size="lg"
              onPress={handleVerifyOtp}
              loading={loading}
              disabled={otp.length < 6 || loading}
              style={styles.button}
            >
              Verify
            </Button>

            <Pressable onPress={handleSendOtp} style={styles.resend}>
              <Text style={styles.resendText}>{"Didn't get a code? Resend"}</Text>
            </Pressable>
          </Animated.View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.dark.background },
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    paddingHorizontal: Spacing['3xl'],
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -Spacing.sm,
    marginBottom: Spacing.lg,
  },
  content: {
    flex: 1,
    gap: Spacing['2xl'],
  },
  header: {
    gap: Spacing.sm,
  },
  title: {
    ...Typography.largeTitle,
    color: '#FFFFFF',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
  },
  emailField: {
    height: 56,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.dark.surface,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.dark.border,
    ...Typography.body,
    color: Colors.dark.text,
    fontSize: 18,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
    position: 'relative',
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Colors.dark.surface,
    borderWidth: 1.5,
    borderColor: Colors.dark.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxActive: {
    borderColor: Brand.orange,
  },
  otpBoxFilled: {
    borderColor: Colors.dark.textTertiary,
  },
  otpDigit: {
    ...Typography.title,
    color: Colors.dark.text,
    fontSize: 24,
  },
  otpHiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  error: {
    ...Typography.subhead,
    color: Colors.dark.danger,
    textAlign: 'center',
  },
  button: {
    width: '100%',
  },
  resend: {
    alignSelf: 'center',
    padding: Spacing.sm,
  },
  resendText: {
    ...Typography.subhead,
    color: Brand.orange,
  },
});
