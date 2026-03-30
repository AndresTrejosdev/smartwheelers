import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
interface Props { icon: string; title: string; value: string; subtitle?: string; color?: string; }
export default function StatusCard({ icon, title, value, subtitle, color='#1565C0' }: Props) {
  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        <View style={[styles.iconContainer,{backgroundColor:color+'15'}]}>
          <MaterialCommunityIcons name={icon as any} size={28} color={color}/>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.value}>{value}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </Card.Content>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom:12, borderRadius:16, ...Platform.select({ios:{shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.1,shadowRadius:4},android:{elevation:2}}) },
  content: { flexDirection:'row', alignItems:'center', gap:16 },
  iconContainer: { width:56, height:56, borderRadius:28, alignItems:'center', justifyContent:'center' },
  textContainer: { flex:1 },
  title: { fontSize:12, color:'#6B7280', marginBottom:4 },
  value: { fontSize:18, fontWeight:'600', color:'#1A1A2E' },
  subtitle: { fontSize:12, color:'#6B7280', marginTop:2 },
});
