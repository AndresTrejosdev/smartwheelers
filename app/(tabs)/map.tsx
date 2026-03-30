import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { FAB, Chip, Text, Snackbar } from 'react-native-paper';
import { useScooter } from '../../contexts/ScooterContext';
import BatteryIndicator from '../../components/BatteryIndicator';
import LoadingOverlay from '../../components/LoadingOverlay';
import WebMapFallback from '../../components/WebMapFallback';
import { format } from 'date-fns';
let MapView: any=null, Marker: any=null, Circle: any=null, PROVIDER_GOOGLE: any=null;
if (Platform.OS!=='web') { const m=require('react-native-maps'); MapView=m.default; Marker=m.Marker; Circle=m.Circle; PROVIDER_GOOGLE=m.PROVIDER_GOOGLE; }
export default function MapScreen() {
  const { scooter, loading, error } = useScooter();
  const mapRef = useRef<any>(null);
  const [showError, setShowError] = useState(false);
  useEffect(() => { if (error) setShowError(true); }, [error]);
  useEffect(() => {
    if (scooter?.location?.lat && scooter?.location?.lng && mapRef.current) {
      mapRef.current.animateToRegion({ latitude: scooter.location.lat, longitude: scooter.location.lng, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 1000);
    }
  }, [scooter?.location?.lat, scooter?.location?.lng]);
  if (loading) return <LoadingOverlay message='Loading scooter location...' />;
  if (Platform.OS==='web') return <WebMapFallback message='Real-time GPS tracking is available on iOS and Android.' />;
  const markerColor = scooter?.locked ? '#F44336' : '#4CAF50';
  return (
    <View style={styles.container}>
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={styles.map} initialRegion={{ latitude: scooter?.location?.lat??4.8133, longitude: scooter?.location?.lng??-75.6961, latitudeDelta:0.01, longitudeDelta:0.01 }}>
        {scooter?.location?.lat && scooter?.location?.lng && <Marker coordinate={{ latitude: scooter.location.lat, longitude: scooter.location.lng }} title='My Scooter' description={scooter.locked?'Locked':'Unlocked'} pinColor={markerColor}/>}
        {scooter?.geofence?.enabled && scooter?.geofence?.center_lat && scooter?.geofence?.center_lng && <Circle center={{ latitude: scooter.geofence.center_lat, longitude: scooter.geofence.center_lng }} radius={scooter.geofence.radius} strokeColor='rgba(21,101,192,0.5)' fillColor='rgba(21,101,192,0.15)' strokeWidth={2}/>}
      </MapView>
      <View style={styles.topLeft}><BatteryIndicator level={scooter?.battery??0} size='small'/></View>
      <View style={styles.topRight}><Chip icon={scooter?.locked?'lock':'lock-open'} style={[styles.chip,{backgroundColor:scooter?.locked?'#FFEBEE':'#E8F5E9'}]} textStyle={{color:scooter?.locked?'#D32F2F':'#2E7D32',fontWeight:'600'}}>{scooter?.locked?'Locked':'Unlocked'}</Chip></View>
      {scooter?.speed!==undefined && scooter.speed>0 && <View style={styles.bottomLeft}><Chip icon='speedometer' style={[styles.chip,{backgroundColor:'rgba(255,255,255,0.9)'}]} textStyle={{fontWeight:'600'}}>{scooter.speed.toFixed(1)} km/h</Chip></View>}
      <View style={styles.bottomCenter}><Text style={styles.timestamp}>Last updated: {scooter?.timestamp?format(scooter.timestamp,'HH:mm:ss'):'N/A'}</Text></View>
      <FAB icon='crosshairs-gps' style={styles.fab} onPress={() => { if (scooter?.location?.lat && mapRef.current) mapRef.current.animateToRegion({ latitude: scooter.location.lat, longitude: scooter.location.lng, latitudeDelta:0.01, longitudeDelta:0.01 }, 1000); }}/>
      <Snackbar visible={showError} onDismiss={() => setShowError(false)} duration={4000} action={{label:'Dismiss',onPress:()=>setShowError(false)}}>{error??'Error loading scooter data'}</Snackbar>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{flex:1}, map:{flex:1},
  topLeft:{position:'absolute',top:Platform.OS==='ios'?60:20,left:16},
  topRight:{position:'absolute',top:Platform.OS==='ios'?60:20,right:16},
  bottomLeft:{position:'absolute',bottom:100,left:16},
  bottomCenter:{position:'absolute',bottom:20,left:0,right:0,alignItems:'center'},
  chip:{...Platform.select({ios:{shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.1,shadowRadius:4},android:{elevation:2}})},
  timestamp:{backgroundColor:'rgba(255,255,255,0.9)',paddingHorizontal:16,paddingVertical:8,borderRadius:20,fontSize:12,color:'#6B7280'},
  fab:{position:'absolute',right:16,bottom:80},
});
