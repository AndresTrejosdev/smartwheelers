import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Snackbar } from 'react-native-paper';
import { useScooter } from '../../contexts/ScooterContext';
import LockButton from '../../components/LockButton';
import StatusCard from '../../components/StatusCard';
import LoadingOverlay from '../../components/LoadingOverlay';
import { format } from 'date-fns';
export default function ControlScreen() {
  const { scooter, loading, error, updateLock, refetch } = useScooter();
  const [refreshing, setRefreshing] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState('');
  const [showSnack, setShowSnack] = React.useState(false);
  const handleRefresh = async () => { setRefreshing(true); refetch(); setTimeout(()=>setRefreshing(false),1000); };
  const handleLock = async (locked: boolean) => {
    try { await updateLock(locked); setSnackbar('Scooter '+(locked?'locked':'unlocked')+' successfully'); setShowSnack(true); }
    catch (err: any) { setSnackbar(err?.message??'Failed'); setShowSnack(true); }
  };
  if (loading && !scooter) return <LoadingOverlay message='Loading scooter data...' />;
  const motionWarning = scooter?.locked && scooter?.motion_detected;
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh}/>}>
        <View style={styles.header}>
          <Text style={styles.title}>Scooter Control</Text>
          <Text style={styles.subtitle}>Manage your scooter remotely</Text>
        </View>
        <View style={styles.lockSection}><LockButton locked={scooter?.locked??true} onToggle={handleLock}/></View>
        <StatusCard icon='battery-high' title='Battery Level' value={scooter?.battery??0+'%'} subtitle={'Range: '+Math.round((scooter?.battery??0)*0.5)+' km'} color='#4CAF50'/>
        <StatusCard icon='map-marker' title='Location' value={(scooter?.location?.lat?.toFixed(6)??'N/A')+', '+(scooter?.location?.lng?.toFixed(6)??'N/A')} subtitle={'Updated: '+(scooter?.timestamp?format(scooter.timestamp,'HH:mm:ss'):'Never')} color='#1565C0'/>
        <StatusCard icon='motion-sensor' title='Motion Detection' value={scooter?.motion_detected?'Motion Detected':'Stationary'} subtitle={motionWarning?'⚠️ Unauthorized movement!':undefined} color={motionWarning?'#D32F2F':'#6B7280'}/>
        <StatusCard icon='speedometer' title='Current Speed' value={(scooter?.speed?.toFixed(1)??'0')+' km/h'} color='#FF9800'/>
      </ScrollView>
      <Snackbar visible={showSnack} onDismiss={() => setShowSnack(false)} duration={3000} action={{label:'OK',onPress:()=>setShowSnack(false)}}>{snackbar}</Snackbar>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F5F7FA'},
  scroll:{flex:1},
  content:{padding:16},
  header:{marginBottom:24},
  title:{fontSize:28,fontWeight:'bold',color:'#1A1A2E',marginBottom:4},
  subtitle:{fontSize:16,color:'#6B7280'},
  lockSection:{marginBottom:32},
});
