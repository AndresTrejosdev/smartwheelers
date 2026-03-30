import React from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { AppNotification, getNotificationIcon, getNotificationColor } from '../models/Notification';
interface Props { notification: AppNotification; onPress: (n: AppNotification) => void; }
export default function NotificationItem({ notification, onPress }: Props) {
  const icon = getNotificationIcon(notification.type);
  const color = getNotificationColor(notification.type);
  return (
    <Pressable onPress={() => onPress(notification)}>
      <Card style={[styles.card, !notification.read&&styles.unread]}>
        <Card.Content style={styles.content}>
          <View style={[styles.iconContainer,{backgroundColor:color+'15'}]}>
            <MaterialCommunityIcons name={icon as any} size={24} color={color}/>
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>{notification.title}</Text>
            <Text style={styles.body} numberOfLines={2}>{notification.body}</Text>
            <Text style={styles.time}>{formatDistanceToNow(notification.timestamp,{addSuffix:true})}</Text>
          </View>
          {!notification.read && <View style={styles.dot}/>}
        </Card.Content>
      </Card>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom:8, borderRadius:12, ...Platform.select({ios:{shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.08,shadowRadius:2},android:{elevation:1}}) },
  unread: { backgroundColor:'#E3F2FD' },
  content: { flexDirection:'row', alignItems:'flex-start', gap:12 },
  iconContainer: { width:48, height:48, borderRadius:24, alignItems:'center', justifyContent:'center' },
  textContainer: { flex:1 },
  title: { fontSize:14, fontWeight:'600', color:'#1A1A2E', marginBottom:4 },
  body: { fontSize:13, color:'#6B7280', marginBottom:4 },
  time: { fontSize:11, color:'#9CA3AF' },
  dot: { width:8, height:8, borderRadius:4, backgroundColor:'#1565C0', marginTop:4 },
});
