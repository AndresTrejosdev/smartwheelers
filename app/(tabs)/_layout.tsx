import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Appbar, Badge } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNotifications } from '../../contexts/NotificationContext';
export default function TabsLayout() {
  const router = useRouter();
  const { unreadCount } = useNotifications();
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor:'#1565C0', tabBarInactiveTintColor:'#6B7280', tabBarStyle:{ backgroundColor:'#FFF', borderTopWidth:1, borderTopColor:'#E5E7EB', height:60, paddingBottom:8, paddingTop:8 }, tabBarLabelStyle:{ fontSize:12, fontWeight:'600' }, header: () => (
      <Appbar.Header>
        <Appbar.Content title='SmartWheelers' />
        <Appbar.Action icon={() => (<><MaterialCommunityIcons name='bell' size={24} color='#1A1A2E'/>{unreadCount>0&&<Badge style={{position:'absolute',top:-4,right:-4,backgroundColor:'#D32F2F'}} size={16}>{unreadCount>9?'9+':unreadCount}</Badge>}</>)} onPress={() => router.push('/notifications')}/>
        <Appbar.Action icon='cog' onPress={() => router.push('/settings')}/>
      </Appbar.Header>
    )}}
    >
      <Tabs.Screen name='map' options={{ title:'Map', tabBarIcon:({color,size}) => <MaterialCommunityIcons name='map' size={size} color={color}/> }}/>
      <Tabs.Screen name='control' options={{ title:'Control', tabBarIcon:({color,size}) => <MaterialCommunityIcons name='lock' size={size} color={color}/> }}/>
      <Tabs.Screen name='geofence' options={{ title:'Geofence', tabBarIcon:({color,size}) => <MaterialCommunityIcons name='map-marker-radius' size={size} color={color}/> }}/>
      <Tabs.Screen name='routes' options={{ title:'Routes', tabBarIcon:({color,size}) => <MaterialCommunityIcons name='routes' size={size} color={color}/> }}/>
    </Tabs>
  );
}
