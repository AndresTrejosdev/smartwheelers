import React, { useState } from 'react';
import { StyleSheet, Pressable, Platform } from 'react-native';
import { Text, ActivityIndicator, Portal, Dialog, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
interface Props { locked: boolean; onToggle: (locked: boolean) => Promise<void>; }
export default function LockButton({ locked, onToggle }: Props) {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const handleConfirm = async () => {
    setShowConfirm(false); setLoading(true);
    try { await onToggle(!locked); } catch {} finally { setLoading(false); }
  };
  const colors: [string,string] = locked?['#D32F2F','#F44336']:['#00C853','#4CAF50'];
  return (
    <>
      <Pressable onPress={() => setShowConfirm(true)} disabled={loading} style={({pressed}) => [styles.button, pressed&&styles.pressed]}>
        <LinearGradient colors={colors} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.gradient}>
          {loading ? <ActivityIndicator size='large' color='#FFF'/> : <><MaterialCommunityIcons name={locked?'lock':'lock-open'} size={48} color='#FFF'/><Text style={styles.text}>{locked?'UNLOCK SCOOTER':'LOCK SCOOTER'}</Text></>}
        </LinearGradient>
      </Pressable>
      <Portal>
        <Dialog visible={showConfirm} onDismiss={() => setShowConfirm(false)}>
          <Dialog.Title>Confirm Action</Dialog.Title>
          <Dialog.Content><Text>Are you sure you want to {locked?'unlock':'lock'} your scooter?</Text></Dialog.Content>
          <Dialog.Actions><Button onPress={() => setShowConfirm(false)}>Cancel</Button><Button onPress={handleConfirm}>Confirm</Button></Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}
const styles = StyleSheet.create({
  button: { width:'100%', borderRadius:16, overflow:'hidden', ...Platform.select({ios:{shadowColor:'#000',shadowOffset:{width:0,height:4},shadowOpacity:0.3,shadowRadius:8},android:{elevation:8}}) },
  pressed: { opacity:0.8, transform:[{scale:0.98}] },
  gradient: { paddingVertical:24, paddingHorizontal:32, alignItems:'center', gap:16 },
  text: { fontSize:20, fontWeight:'bold', color:'#FFF', letterSpacing:1 },
});
