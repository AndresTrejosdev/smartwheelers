import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const handleLogin = async () => {
    if (!email || !password) { setError('Please enter email and password'); return; }
    setLoading(true); setError('');
    try { await login(email, password); router.replace('/(tabs)/map'); }
    catch (err: any) { setError(err?.message ?? 'Login failed'); }
    finally { setLoading(false); }
  };
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS==='ios'?'padding':'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps='handled'>
        <View style={styles.header}>
          <Text style={styles.title}>SmartWheelers</Text>
          <Text style={styles.subtitle}>GPS Anti-Theft Tracking</Text>
        </View>
        <TextInput label='Email' value={email} onChangeText={setEmail} mode='outlined' keyboardType='email-address' autoCapitalize='none' style={styles.input} disabled={loading}/>
        <TextInput label='Password' value={password} onChangeText={setPassword} mode='outlined' secureTextEntry={!showPassword} right={<TextInput.Icon icon={showPassword?'eye-off':'eye'} onPress={() => setShowPassword(!showPassword)}/>} style={styles.input} disabled={loading}/>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button mode='contained' onPress={handleLogin} loading={loading} disabled={loading} style={styles.btn} contentStyle={styles.btnContent}>Login</Button>
        <View style={styles.divider}><View style={styles.line}/><Text style={styles.or}>OR</Text><View style={styles.line}/></View>
        <Button mode='outlined' onPress={() => router.push('/auth/register')} style={styles.btn} contentStyle={styles.btnContent}>Create Account</Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#F5F7FA' },
  scroll: { flexGrow:1, justifyContent:'center', padding:24 },
  header: { alignItems:'center', marginBottom:48 },
  title: { fontSize:32, fontWeight:'bold', color:'#1565C0', marginBottom:8 },
  subtitle: { fontSize:16, color:'#6B7280' },
  input: { marginBottom:16 },
  error: { color:'#D32F2F', marginBottom:16, textAlign:'center' },
  btn: { marginBottom:16, borderRadius:12 },
  btnContent: { paddingVertical:8 },
  divider: { flexDirection:'row', alignItems:'center', marginVertical:24 },
  line: { flex:1, height:1, backgroundColor:'#E5E7EB' },
  or: { marginHorizontal:16, color:'#6B7280' },
});
