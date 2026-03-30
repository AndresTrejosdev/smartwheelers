import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Appbar, Text, Button, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useNotifications } from '../contexts/NotificationContext';
import NotificationItem from '../components/NotificationItem';
export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, loading, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const [refreshing, setRefreshing] = React.useState(false);
  const handleRefresh = () => { setRefreshing(true); setTimeout(()=>setRefreshing(false),500); };
  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()}/>
        <Appbar.Content title='Notifications'/>
        {notifications.length>0 && <Appbar.Action icon='check-all' onPress={markAllAsRead}/>}
      </Appbar.Header>
      {loading ? (
        <View style={styles.center}><ActivityIndicator size='large' color='#1565C0'/></View>
      ) : notifications.length===0 ? (
        <View style={styles.center}>
          <MaterialCommunityIcons name='bell-off' size={64} color='#9CA3AF'/>
          <Text style={styles.emptyTitle}>No notifications</Text>
          <Text style={styles.emptySub}>You will receive alerts for motion, geofence and battery events</Text>
        </View>
      ) : (
        <>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh}/>}>
            {notifications.map(n => <NotificationItem key={n.id} notification={n} onPress={(notif) => { if(!notif.read) markAsRead(notif.id); }}/>)}
          </ScrollView>
          <View style={styles.footer}>
            <Button mode='outlined' icon='delete' style={styles.clearBtn} onPress={clearAll}>Clear All</Button>
          </View>
        </>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F5F7FA'},
  scroll:{flex:1},
  scrollContent:{padding:16},
  center:{flex:1,justifyContent:'center',alignItems:'center',padding:32},
  emptyTitle:{fontSize:20,fontWeight:'600',color:'#1A1A2E',marginTop:16,marginBottom:8},
  emptySub:{fontSize:14,color:'#6B7280',textAlign:'center'},
  footer:{padding:16,backgroundColor:'#FFF',borderTopWidth:1,borderTopColor:'#E5E7EB'},
  clearBtn:{borderRadius:12},
});
