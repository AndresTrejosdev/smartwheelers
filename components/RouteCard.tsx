import React from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Route, calculateRouteDistance, calculateRouteDuration } from '../models/Route';
import { formatDistance, formatDuration } from '../services/locationService';
interface Props { route: Route; onPress: (route: Route) => void; }
export default function RouteCard({ route, onPress }: Props) {
  const distance = calculateRouteDistance(route.points);
  const duration = calculateRouteDuration(route);
  return (
    <Pressable onPress={() => onPress(route)}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.date}>{format(route.start_time,'MMM dd, yyyy')}</Text>
          <Text style={styles.time}>{format(route.start_time,'HH:mm')} - {format(route.end_time,'HH:mm')}</Text>
          <View style={styles.stats}>
            <View style={styles.stat}><MaterialCommunityIcons name='map-marker-distance' size={20} color='#1565C0'/><Text style={styles.statValue}>{formatDistance(distance)}</Text></View>
            <View style={styles.stat}><MaterialCommunityIcons name='clock-outline' size={20} color='#1565C0'/><Text style={styles.statValue}>{formatDuration(duration)}</Text></View>
            <View style={styles.stat}><MaterialCommunityIcons name='map' size={20} color='#1565C0'/><Text style={styles.statValue}>{route.points.length} pts</Text></View>
          </View>
        </Card.Content>
      </Card>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom:12, borderRadius:16, ...Platform.select({ios:{shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.1,shadowRadius:4},android:{elevation:2}}) },
  date: { fontSize:16, fontWeight:'600', color:'#1A1A2E', marginBottom:4 },
  time: { fontSize:14, color:'#6B7280', marginBottom:12 },
  stats: { flexDirection:'row', gap:16 },
  stat: { flexDirection:'row', alignItems:'center', gap:4 },
  statValue: { fontSize:14, color:'#1A1A2E' },
});
