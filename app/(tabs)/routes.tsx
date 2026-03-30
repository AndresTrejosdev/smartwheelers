import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Snackbar, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { startOfMonth, endOfDay, format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { getRoutes } from '../../services/firestoreService';
import { Route } from '../../models/Route';
import RouteCard from '../../components/RouteCard';
export default function RoutesScreen() {
  const router = useRouter();
  const { userProfile } = useAuth();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [showSnack, setShowSnack] = useState(false);
  const startDate = startOfMonth(new Date());
  const endDate = endOfDay(new Date());
  const load = async () => {
    if (!userProfile?.scooter_id) return;
    try { const r = await getRoutes(userProfile.scooter_id, startDate, endDate); setRoutes(r); setError(null); }
    catch (err: any) { setError(err?.message??'Failed'); setShowSnack(true); }
    finally { setLoading(false); setRefreshing(false); }
  };
  useEffect(() => { load(); }, [userProfile?.scooter_id]);
  const handleRefresh = () => { setRefreshing(true); load(); };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Route History</Text>
        <Text style={styles.subtitle}>{format(startDate,'MMM dd')} - {format(endDate,'MMM dd, yyyy')}</Text>
      </View>
      {loading ? (
        <View style={styles.center}><ActivityIndicator size='large' color='#1565C0'/><Text style={styles.loadingText}>Loading routes...</Text></View>
      ) : routes.length===0 ? (
        <View style={styles.center}><MaterialCommunityIcons name='map-marker-off' size={64} color='#9CA3AF'/><Text style={styles.emptyTitle}>No routes found</Text><Text style={styles.emptySub}>Routes appear here when your scooter moves</Text></View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh}/>}>
          {routes.map(r => <RouteCard key={r.id} route={r} onPress={(route) => router.push({pathname:'/route-detail',params:{routeId:route.id}})}/>)}
        </ScrollView>
      )}
      <Snackbar visible={showSnack} onDismiss={() => setShowSnack(false)} duration={3000} action={{label:'Retry',onPress:load}}>{error}</Snackbar>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F5F7FA'},
  header:{padding:16,backgroundColor:'#FFF'},
  title:{fontSize:28,fontWeight:'bold',color:'#1A1A2E',marginBottom:4},
  subtitle:{fontSize:14,color:'#6B7280'},
  scroll:{flex:1},
  scrollContent:{padding:16},
  center:{flex:1,justifyContent:'center',alignItems:'center',padding:32},
  loadingText:{marginTop:16,fontSize:16,color:'#6B7280'},
  emptyTitle:{fontSize:20,fontWeight:'600',color:'#1A1A2E',marginTop:16,marginBottom:8},
  emptySub:{fontSize:14,color:'#6B7280',textAlign:'center'},
});
