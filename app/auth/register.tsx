import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Appbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const validate = () => {
    if (!name||!email||!password||!confirm) { setError('All fields required'); return false; }
    if (password.length<6) { setError('Password min 6 characters'); return false; }
    if (password!==confirm) { setError('Passwords do not match'); return false; }
    return true;
  };
  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true); setError('');
    try { await register({ name, email, password }); router.replace('/(tabs)/map'); }
    catch (err: any) { setError(err?.message ?? 'Registration failed'); }
    finally { setLoading(false); }
  };
  return (
    <View style={styles.container}>
      <Appbar.Header><Appbar.BackAction onPress={() => router.back()}/><Appbar.Content title='Create Account'/></Appbar.Header>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS==='ios'?'padding':'height'}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps='handled'>
          <Text style={styles.heading}>Join SmartWheelers</Text>
          <TextInput label='Full Name' value={name} onChangeText={setName} mode='outlined' style={styles.input} disabled={loading}/>
          <TextInput label='Email' value={email} onChangeText={setEmail} mode='outlined' keyboardType='email-address' autoCapitalize='none' style={styles.input} disabled={loading}/>
          <TextInput label='Password' value={password} onChangeText={setPassword} mode='outlined' secureTextEntry={!showPass} right={<TextInput.Icon icon={showPass?'eye-off':'eye'} onPress={() => setShowPass(!showPass)}/>} style={styles.input} disabled={loading}/>
          <TextInput label='Confirm Password' value={confirm} onChangeText={setConfirm} mode='outlined' secureTextEntry={!showPass} style={styles.input} disabled={loading}/>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button mode='contained' onPress={handleRegister} loading={loading} disabled={loading} style={styles.btn} contentStyle={styles.btnContent}>Register</Button>
          <View style={styles.loginRow}><Text style={styles.loginText}>Already have an account? </Text><Button mode='text' onPress={() => router.back()} compact>Login</Button></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{ flex:1, backgroundColor:'#F5F7FA' },
  flex:{ flex:1 },
  scroll:{ flexGrow:1, padding:24 },
  heading:{ fontSize:28, fontWeight:'bold', color:'#1A1A2E', marginBottom:32 },
  input:{ marginBottom:16 },
  error:{ color:'#D32F2F', marginBottom:16, textAlign:'center' },
  btn:{ marginBottom:16, borderRadius:12 },
  btnContent:{ paddingVertical:8 },
  loginRow:{ flexDirection:'row', justifyContent:'center', alignItems:'center' },
  loginText:{ color:'#6B7280' },
});
