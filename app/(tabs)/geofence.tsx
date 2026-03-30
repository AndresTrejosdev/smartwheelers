import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Button, Text, Switch, Snackbar, Card } from 'react-native-paper';
import Slider from '@react-native-community/slider';
import { useScooter } from '../../contexts/ScooterContext';
import { Geofence } from '../../models/Scooter';
import LoadingOverlay from '../../components/LoadingOverlay';
import WebMapFallback from '../../components/WebMapFallback';
let MapView: any=null, Circle: any=null, Marker: any=null, PROVIDER_GOOGLE: any=null;
if (Platform.OS!=='web') { const m=require('react-native-maps'); MapView=m.default; Circle=m.Circle; Marker=m.Marker; PROVIDER_GOOGLE=m.PROVIDER_GOOGLE; }
export default function GeofenceScreen() {
  const { scooter, loading, updateGeofence } = useScooter();
  const mapRef = useRef<any>(null);
  const [enabled, setEnabled] = useState(false);
  const [centerLat, setCenterLat] = useState(4.8133);
  const [centerLng, setCenterLng] = useState(-75.6961);
  const [radius, setRadius] = useState(1000);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState('');
  const [showSnack, setShowSnack] = useState(false);
  useEffect(() => {
    if (scooter?.geofence) { setEnabled(scooter.geofence.enabled); setCenterLat(scooter.geofence.center_lat||scooter.location.lat); setCenterLng(scooter.geofence.center_lng||scooter.location.lng); setRadius(scooter.geofence.radius); }
    else if (scooter?.location) { setCenterLat(scooter.location.lat); setCenterLng(scooter.location.lng); }
  }, [scooter]);
  const handleSave = async () => {
    setSaving(true);
    try { await updateGeofence({ enabled, center_lat:centerLat, center_lng:centerLng, radius }); setSnackbar('Geofence saved!'); setShowSnack(true); }
    catch (err: any) { setSnackbar(err?.message??'Failed'); setShowSnack(true); }
    finally { setSaving(false); }
  };
  if (loading && !scooter) return <LoadingOverlay message='Loading...' />;
  if (Platform.OS==='web') return <WebMapFallback message='Geofence configuration is available on iOS and Android.' />;
  return (
    <View style={styles.container}>
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={styles.map} initialRegion={{ latitude:centerLat, longitude:centerLng, latitudeDelta:0.02, longitudeDelta:0.02 }} onPress={(e: any) => { setCenterLat(e.nativeEvent.coordinate.latitude); setCenterLng(e.nativeEvent.coordinate.longitude); }}>
        {centerLat&&centerLng&&<><Marker coordinate={{latitude:centerLat,longitude:centerLng}} title='Geofence Center' pinColor='#1565C0'/><Circle center={{latitude:centerLat,longitude:centerLng}} radius={radius} strokeColor='rgba(21,101,192,0.5)' fillColor='rgba(21,101,192,0.15)' strokeWidth={2}/></>}
        {scooter?.location?.lat&&<Marker coordinate={{latitude:scooter.location.lat,longitude:scooter.location.lng}} title='Scooter' pinColor='#4CAF50'/>}
      </MapView>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.switchRow}>
            <View><Text style={styles.switchLabel}>Enable Geofence</Text><Text style={styles.switchSub}>Alert when scooter exits boundary</Text></View>
            <Switch value={enabled} onValueChange={setEnabled}/>
          </View>
          <Text style={styles.label}>Radius: {radius}m</Text>
          <Slider style={styles.slider} minimumValue={100} maximumValue={5000} step={100} value={radius} onValueChange={setRadius} minimumTrackTintColor='#1565C0' maximumTrackTintColor='#E5E7EB' thumbTintColor='#1565C0'/>
          <Text style={styles.coords}>Center: {centerLat?.toFixed(6)}, {centerLng?.toFixed(6)}</Text>
          <View style={styles.buttons}>
            <Button mode='outlined' icon='crosshairs-gps' style={styles.btn} onPress={() => { if(scooter?.location){setCenterLat(scooter.location.lat);setCenterLng(scooter.location.lng);} }}>Current Location</Button>
            <Button mode='contained' icon='content-save' style={styles.btn} loading={saving} disabled={saving} onPress={handleSave}>Save Geofence</Button>
          </View>
        </Card.Content>
      </Card>
      <Snackbar visible={showSnack} onDismiss={() => setShowSnack(false)} duration={3000} action={{label:'OK',onPress:()=>setShowSnack(false)}}>{snackbar}</Snackbar>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{flex:1}, map:{flex:1},
  card:{position:'absolute',bottom:0,left:0,right:0,borderTopLeftRadius:24,borderTopRightRadius:24,...Platform.select({ios:{shadowColor:'#000',shadowOffset:{width:0,height:-2},shadowOpacity:0.1,shadowRadius:8},android:{elevation:8}})},
  switchRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:24},
  switchLabel:{fontSize:16,fontWeight:'600',color:'#1A1A2E',marginBottom:4},
  switchSub:{fontSize:12,color:'#6B7280'},
  label:{fontSize:14,fontWeight:'600',color:'#1A1A2E',marginBottom:8},
  slider:{width:'100%',height:40,marginBottom:16},
  coords:{fontSize:12,color:'#6B7280',marginBottom:16},
  buttons:{gap:8},
  btn:{borderRadius:12},
});
