import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';

export default function LoginScreen() {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [errors, setErrors] = useState<{ mobile?: string; otp?: string }>({});
  const { sendOTP, login, isLoading } = useAuth();
  const router = useRouter();

  const validateMobile = (number: string) => {
    if (!number) return 'Mobile number is required';
    if (!/^\d+$/.test(number)) return 'Mobile number must contain only digits';
    if (number.length !== 10) return 'Mobile number must be 10 digits';
    return '';
  };

  const validateOTP = (code: string) => {
    if (!code) return 'OTP is required';
    if (!/^\d+$/.test(code)) return 'OTP must contain only digits';
    if (code.length !== 6) return 'OTP must be 6 digits';
    return '';
  };

  const handleSendOTP = async () => {
    const mobileError = validateMobile(mobile);
    if (mobileError) {
      setErrors({ mobile: mobileError });
      return;
    }
    setErrors({});

    const success = await sendOTP(mobile);
    if (success) {
      setOtpSent(true);
      Alert.alert('Success', 'OTP sent successfully! (Use 123456)');
    } else {
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    }
  };

  const handleLogin = async () => {
    const mobileError = validateMobile(mobile);
    const otpError = validateOTP(otp);
    
    const newErrors: { mobile?: string; otp?: string } = {};
    if (mobileError) newErrors.mobile = mobileError;
    if (otpError) newErrors.otp = otpError;
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    const success = await login(mobile, otp);
    if (success) {
      router.replace('/dashboard');
    } else {
      Alert.alert('Error', 'Invalid OTP. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              style={[styles.input, errors.mobile && styles.inputError]}
              placeholder="Enter 10-digit mobile number"
              value={mobile}
              onChangeText={setMobile}
              keyboardType="phone-pad"
              maxLength={10}
              editable={!isLoading}
            />
            {errors.mobile && <Text style={styles.errorText}>{errors.mobile}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>OTP</Text>
            <TextInput
              style={[styles.input, (!otpSent || errors.otp) && styles.inputError]}
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={6}
              editable={otpSent && !isLoading}
            />
            {errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}
            {!otpSent && <Text style={styles.helperText}>Enter mobile number first to receive OTP</Text>}
          </View>

          <TouchableOpacity
            style={[styles.button, !mobile && styles.buttonDisabled]}
            onPress={handleSendOTP}
            disabled={!mobile || isLoading}
          >
            <Text style={styles.buttonText}>{isLoading ? 'Sending...' : 'Send OTP'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.loginButton, (!otpSent || !otp) && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={!otpSent || !otp || isLoading}
          >
            <Text style={styles.buttonText}>{isLoading ? 'Signing in...' : 'Login'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    color: '#666',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  inputError: {
    borderColor: '#ff4444',
    backgroundColor: '#fff5f5',
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 4,
  },
  helperText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  loginButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
