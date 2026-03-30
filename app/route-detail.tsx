import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Appbar, Card, Text, ActivityIndicator } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { getRoute } from '../services/firestoreService';
import { Route, calculateRouteDistance, calculateRouteDuration } from '../models/Route';
import { formatDistance, formatDuration } from '../services/locationService';
import WebMapFallback from '../components/WebMapFallback';
let MapView: any=null, Polyline: any=null, Marker: any=null, PROVIDER_GOOGLE: any=null;
if (Platform.OS!=='web') { const m=require('react-native-maps'); MapView=m.default; Polyline=m.Polyline; Marker=m.Marker; PROVIDER_GOOGLE=m.PROVIDER_GOOGLE; }
export default function RouteDetailScreen() {
  const router = useRouter();
  const { routeId } = useLocalSearchParams<{routeId:string}>();
  const [route, setRoute] = useState<Route|null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  useEffect(() => {
    if (!routeId) { setError('No route ID'); setLoading(false); return; }
    getRoute(routeId).then(r => { if(r) setRoute(r); else setError('Route not found'); }).catch(e => setError(e?.message)).finally(() => setLoading(false));
  }, [routeId]);
  const Header = () => <Appbar.Header><Appbar.BackAction onPress={() => router.back()}/><Appbar.Content title='Route Details'/></Appbar.Header>;
  if (loading) return <View style={styles.container}><Header/><View style={styles.center}><ActivityIndicator size='large' color='#1565C0'/><Text style={styles.loadingText}>Loading route...</Text></View></View>;
  if (error||!route) return <View style={styles.container}><Header/><View style={styles.center}><MaterialCommunityIcons name='alert-circle' size={64} color='#D32F2F'/><Text style={styles.errorText}>{error??'Route not found'}</Text></View></View>;
  if (Platform.OS==='web') return <View style={styles.container}><Header/><WebMapFallback message='Route visualization available on iOS and Android.'/></View>;
  const coords = route.points.map(p => ({ latitude:p.lat, longitude:p.lng }));
  const start = route.points[0];
  const end = route.points[route.points.length-1];
  return (
    <View style={styles.container}>
      <Header/>
      <MapView provider={PROVIDER_GOOGLE} style={styles.map} initialRegion={{ latitude:start?.lat??4.8133, longitude:start?.lng??-75.6961, latitudeDelta:0.02, longitudeDelta:0.02 }}>
        {coords.length>1 && <Polyline coordinates={coords} strokeColor='#1565C0' strokeWidth={4}/>}
        {start && <Marker coordinate={{latitude:start.lat,longitude:start.lng}} title='Start' pinColor='#4CAF50'/>}
        {end && <Marker coordinate={{latitude:end.lat,longitude:end.lng}} title='End' pinColor='#F44336'/>}
      </MapView>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.statsRow}>
            <View style={styles.stat}><MaterialCommunityIcons name='map-marker-distance' size={24} color='#1565C0'/><Text style={styles.statLabel}>Distance</Text><Text style={styles.statValue}>{formatDistance(calculateRouteDistance(route.points))}</Text></View>
            <View style={styles.stat}><MaterialCommunityIcons name='clock-outline' size={24} color='#1565C0'/><Text style={styles.statLabel}>Duration</Text><Text style={styles.statValue}>{formatDuration(calculateRouteDuration(route))}</Text></View>
            <View style={styles.stat}><MaterialCommunityIcons name='map' size={24} color='#1565C0'/><Text style={styles.statLabel}>Points</Text><Text style={styles.statValue}>{route.points.length}</Text></View>
          </View>
          <View style={styles.timeRow}>
            <View><Text style={styles.timeLabel}>Start</Text><Text style={styles.timeValue}>{format(route.start_time,'MMM dd, yyyy HH:mm')}</Text></View>
            <View><Text style={styles.timeLabel}>End</Text><Text style={styles.timeValue}>{format(route.end_time,'HH:mm')}</Text></View>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F5F7FA'},
  map:{flex:1},
  center:{flex:1,justifyContent:'center',alignItems:'center',padding:32},
  loadingText:{marginTop:16,fontSize:16,color:'#6B7280'},
  errorText:{marginTop:16,fontSize:16,color:'#D32F2F',textAlign:'center'},
  card:{position:'absolute',bottom:16,left:16,right:16,borderRadius:16,...Platform.select({ios:{shadowColor:'#000',shadowOffset:{width:0,height:4},shadowOpacity:0.1,shadowRadius:8},android:{elevation:4}})},
  statsRow:{flexDirection:'row',justifyContent:'space-around',marginBottom:20},
  stat:{alignItems:'center',gap:4},
  statLabel:{fontSize:12,color:'#6B7280'},
  statValue:{fontSize:16,fontWeight:'600',color:'#1A1A2E'},
  timeRow:{flexDirection:'row',justifyContent:'space-between',paddingTop:16,borderTopWidth:1,borderTopColor:'#E5E7EB'},
  timeLabel:{fontSize:12,color:'#6B7280',marginBottom:4},
  timeValue:{fontSize:14,color:'#1A1A2E'},
});
