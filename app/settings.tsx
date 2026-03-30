import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, List, Avatar, Text, Switch, Button, Portal, Dialog, Divider } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { updateUserNotificationPreferences } from '../services/firestoreService';
import Constants from 'expo-constants';
export default function SettingsScreen() {
  const router = useRouter();
  const { user, userProfile, logout } = useAuth();
  const [showLogout, setShowLogout] = useState(false);
  const [saving, setSaving] = useState(false);
  const [motionAlerts, setMotionAlerts] = useState(userProfile?.notification_prefs?.motion_alerts??true);
  const [geofenceAlerts, setGeofenceAlerts] = useState(userProfile?.notification_prefs?.geofence_alerts??true);
  const [batteryAlerts, setBatteryAlerts] = useState(userProfile?.notification_prefs?.battery_alerts??true);
  const handleLogout = async () => { setShowLogout(false); try { await logout(); router.replace('/auth/login'); } catch {} };
  const handlePref = async (type: string, value: boolean) => {
    if (!user) return;
    if (type==='motion') setMotionAlerts(value);
    if (type==='geofence') setGeofenceAlerts(value);
    if (type==='battery') setBatteryAlerts(value);
    setSaving(true);
    try {
      await updateUserNotificationPreferences(user.uid, {
        motion_alerts: type==='motion'?value:motionAlerts,
        geofence_alerts: type==='geofence'?value:geofenceAlerts,
        battery_alerts: type==='battery'?value:batteryAlerts,
      });
    } catch {
      if (type==='motion') setMotionAlerts(!value);
      if (type==='geofence') setGeofenceAlerts(!value);
      if (type==='battery') setBatteryAlerts(!value);
    } finally { setSaving(false); }
  };
  const initials = user?.displayName?.split(' ').map(n=>n[0]).join('').toUpperCase()||'U';
  return (
    <View style={styles.container}>
      <Appbar.Header><Appbar.BackAction onPress={() => router.back()}/><Appbar.Content title='Settings'/></Appbar.Header>
      <ScrollView style={styles.scroll}>
        <View style={styles.userSection}>
          <Avatar.Text size={80} label={initials} style={styles.avatar}/>
          <Text style={styles.userName}>{user?.displayName??'User'}</Text>
          <Text style={styles.userEmail}>{user?.email??''}</Text>
        </View>
        <Divider/>
        <List.Section>
          <List.Subheader>Scooter Information</List.Subheader>
          <List.Item title='Scooter ID' description={userProfile?.scooter_id??'Not linked'} left={p => <List.Icon {...p} icon='scooter'/>}/>
        </List.Section>
        <Divider/>
        <List.Section>
          <List.Subheader>Notification Preferences</List.Subheader>
          <List.Item title='Motion Alerts' description='Notify when unauthorized movement detected' left={p=><List.Icon {...p} icon='motion-sensor'/>} right={() => <Switch value={motionAlerts} onValueChange={v=>handlePref('motion',v)} disabled={saving}/>}/>
          <List.Item title='Geofence Alerts' description='Notify when scooter exits geofence' left={p=><List.Icon {...p} icon='map-marker-radius'/>} right={() => <Switch value={geofenceAlerts} onValueChange={v=>handlePref('geofence',v)} disabled={saving}/>}/>
          <List.Item title='Battery Alerts' description='Notify when battery is low' left={p=><List.Icon {...p} icon='battery-alert'/>} right={() => <Switch value={batteryAlerts} onValueChange={v=>handlePref('battery',v)} disabled={saving}/>}/>
        </List.Section>
        <Divider/>
        <List.Section>
          <List.Subheader>About</List.Subheader>
          <List.Item title='Version' description={Constants.expoConfig?.version??'1.0.0'} left={p=><List.Icon {...p} icon='information'/>}/>
        </List.Section>
        <Divider/>
        <View style={styles.logoutSection}>
          <Button mode='outlined' icon='logout' style={styles.logoutBtn} textColor='#D32F2F' onPress={() => setShowLogout(true)}>Logout</Button>
        </View>
      </ScrollView>
      <Portal>
        <Dialog visible={showLogout} onDismiss={() => setShowLogout(false)}>
          <Dialog.Title>Confirm Logout</Dialog.Title>
          <Dialog.Content><Text>Are you sure you want to logout?</Text></Dialog.Content>
          <Dialog.Actions><Button onPress={() => setShowLogout(false)}>Cancel</Button><Button onPress={handleLogout} textColor='#D32F2F'>Logout</Button></Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F5F7FA'},
  scroll:{flex:1},
  userSection:{alignItems:'center',padding:32,backgroundColor:'#FFF'},
  avatar:{marginBottom:16,backgroundColor:'#1565C0'},
  userName:{fontSize:24,fontWeight:'bold',color:'#1A1A2E',marginBottom:4},
  userEmail:{fontSize:14,color:'#6B7280'},
  logoutSection:{padding:16},
  logoutBtn:{borderRadius:12,borderColor:'#D32F2F'},
});
