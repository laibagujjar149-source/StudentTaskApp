import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
  Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { loginUser } from '../storage/storage';
import { useTheme } from '../context/ThemeContext';

export default function LoginScreen({ navigation }) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'At least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await loginUser(email.trim(), password);
    setLoading(false);
    if (result.success) {
      navigation.replace('Home');
    } else {
      Alert.alert('Login Failed', result.message);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#6C5CE7' }} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {/* Top gradient header */}
          <LinearGradient colors={['#6C5CE7', '#A29BFE']} style={styles.header}>
            <View style={styles.logoWrap}>
              <Ionicons name="school" size={54} color="white" />
            </View>
            <Text style={styles.appName}>Student Task App</Text>
            <Text style={styles.tagline}>Organize · Focus · Succeed 🎓</Text>
          </LinearGradient>

          {/* White card form */}
          <View style={[styles.card, { backgroundColor: theme.background }]}>
            <Text style={[styles.heading, { color: theme.text }]}>Welcome Back!</Text>
            <Text style={[styles.subHeading, { color: theme.subText }]}>
              Login to continue
            </Text>

            {/* Email */}
            <Text style={[styles.label, { color: theme.text }]}>Email Address</Text>
            <View style={[
              styles.inputBox,
              { backgroundColor: theme.inputBg, borderColor: errors.email ? theme.danger : theme.border },
            ]}>
              <Ionicons name="mail-outline" size={20} color={theme.subText} style={styles.icon} />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="you@example.com"
                placeholderTextColor={theme.subText}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {errors.email ? <Text style={[styles.err, { color: theme.danger }]}>{errors.email}</Text> : null}

            {/* Password */}
            <Text style={[styles.label, { color: theme.text }]}>Password</Text>
            <View style={[
              styles.inputBox,
              { backgroundColor: theme.inputBg, borderColor: errors.password ? theme.danger : theme.border },
            ]}>
              <Ionicons name="lock-closed-outline" size={20} color={theme.subText} style={styles.icon} />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Min 6 characters"
                placeholderTextColor={theme.subText}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.subText} />
              </TouchableOpacity>
            </View>
            {errors.password ? <Text style={[styles.err, { color: theme.danger }]}>{errors.password}</Text> : null}

            {/* Login Button */}
            <TouchableOpacity onPress={handleLogin} disabled={loading} style={{ marginTop: 10 }}>
              <LinearGradient
                colors={['#6C5CE7', '#A29BFE']}
                style={styles.btn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading
                  ? <ActivityIndicator color="white" />
                  : <><Ionicons name="log-in-outline" size={20} color="white" /><Text style={styles.btnText}> Login</Text></>
                }
              </LinearGradient>
            </TouchableOpacity>

            {/* Go to Signup */}
            <View style={styles.bottomRow}>
              <Text style={[styles.smallText, { color: theme.subText }]}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={[styles.link, { color: theme.primary }]}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 55,
  },
  logoWrap: {
    width: 95,
    height: 95,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  appName: { fontSize: 26, fontWeight: '800', color: 'white', marginBottom: 4 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  card: {
    flex: 1,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    marginTop: -28,
    paddingHorizontal: 26,
    paddingTop: 34,
    paddingBottom: 40,
  },
  heading: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  subHeading: { fontSize: 14, marginBottom: 26 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 6 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15 },
  err: { fontSize: 12, marginTop: 4, marginLeft: 2 },
  btn: {
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: { color: 'white', fontSize: 17, fontWeight: '700' },
  bottomRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  smallText: { fontSize: 14 },
  link: { fontSize: 14, fontWeight: '700' },
});