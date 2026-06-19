import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
  Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { saveUser, getUsers } from '../storage/storage';
import { useTheme } from '../context/ThemeContext';

export default function SignupScreen({ navigation }) {
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = 'Full name is required';
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'At least 6 characters';
    if (password !== confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);

    const users = await getUsers();
    const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      setErrors({ email: 'Email already registered' });
      setLoading(false);
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      createdAt: new Date().toISOString(),
    };

    const ok = await saveUser(newUser);
    setLoading(false);

    if (ok) {
      Alert.alert('🎉 Account Created!', 'Please login with your new account.', [
        { text: 'Login', onPress: () => navigation.replace('Login') },
      ]);
    } else {
      Alert.alert('Error', 'Could not create account. Try again.');
    }
  };

  // Reusable field
  const Field = ({ label, value, onChange, placeholder, icon, secure, keyboard, errKey, right, onRight }) => (
    <View style={{ marginBottom: 16 }}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <View style={[
        styles.inputBox,
        { backgroundColor: theme.inputBg, borderColor: errors[errKey] ? theme.danger : theme.border },
      ]}>
        <Ionicons name={icon} size={20} color={theme.subText} style={styles.icon} />
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder={placeholder}
          placeholderTextColor={theme.subText}
          value={value}
          onChangeText={onChange}
          secureTextEntry={secure}
          keyboardType={keyboard || 'default'}
          autoCapitalize="none"
        />
        {right && (
          <TouchableOpacity onPress={onRight}>
            <Ionicons name={right} size={20} color={theme.subText} />
          </TouchableOpacity>
        )}
      </View>
      {errors[errKey] ? <Text style={[styles.err, { color: theme.danger }]}>{errors[errKey]}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#6C5CE7' }} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
          {/* Header */}
          <LinearGradient colors={['#6C5CE7', '#FD79A8']} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.logoWrap}>
              <Ionicons name="person-add" size={44} color="white" />
            </View>
            <Text style={styles.appName}>Create Account</Text>
            <Text style={styles.tagline}>Join students worldwide 🌍</Text>
          </LinearGradient>

          {/* Form */}
          <View style={[styles.card, { backgroundColor: theme.background }]}>
            <Field label="Full Name" value={name} onChange={setName}
              placeholder="Your full name" icon="person-outline" errKey="name" />
            <Field label="Email Address" value={email} onChange={setEmail}
              placeholder="you@example.com" icon="mail-outline" keyboard="email-address" errKey="email" />
            <Field label="Password" value={password} onChange={setPassword}
              placeholder="Min 6 characters" icon="lock-closed-outline"
              secure={!showPw} errKey="password"
              right={showPw ? 'eye-off-outline' : 'eye-outline'}
              onRight={() => setShowPw(!showPw)} />
            <Field label="Confirm Password" value={confirm} onChange={setConfirm}
              placeholder="Repeat password" icon="shield-checkmark-outline"
              secure={!showPw} errKey="confirm" />

            <TouchableOpacity onPress={handleSignup} disabled={loading} style={{ marginTop: 8 }}>
              <LinearGradient
                colors={['#6C5CE7', '#FD79A8']}
                style={styles.btn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading
                  ? <ActivityIndicator color="white" />
                  : <><Ionicons name="checkmark-circle-outline" size={20} color="white" /><Text style={styles.btnText}> Create Account</Text></>
                }
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.bottomRow}>
              <Text style={[styles.smallText, { color: theme.subText }]}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.replace('Login')}>
                <Text style={[styles.link, { color: theme.primary }]}>Login</Text>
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
    paddingTop: 20,
    paddingBottom: 50,
  },
  backBtn: { position: 'absolute', top: 20, left: 20, padding: 8 },
  logoWrap: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  appName: { fontSize: 24, fontWeight: '800', color: 'white', marginBottom: 4 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  card: {
    flex: 1,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    marginTop: -26,
    paddingHorizontal: 26,
    paddingTop: 32,
    paddingBottom: 40,
  },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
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
  err: { fontSize: 12, marginTop: 4 },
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