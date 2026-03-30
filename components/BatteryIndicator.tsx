import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
interface Props { level: number; size?: 'small'|'medium'|'large'; showPercentage?: boolean; }
export default function BatteryIndicator({ level, size='medium', showPercentage=true }: Props) {
  const color = level>50?'#4CAF50':level>20?'#FF9800':'#F44336';
  const icon = level>80?'battery-high':level>50?'battery-medium':level>20?'battery-low':'battery-alert';
  const iconSize = size==='small'?16:size==='large'?32:24;
  const textSize = size==='small'?12:size==='large'?18:14;
  if (size==='small') return <Chip icon={() => <MaterialCommunityIcons name={icon} size={iconSize} color={color}/>} style={styles.chip} textStyle={{fontSize:textSize,fontWeight:'600'}}>{level}%</Chip>;
  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name={icon} size={iconSize} color={color}/>
      {showPercentage && <Text style={{fontSize:textSize,color,fontWeight:'600'}}>{level}%</Text>}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flexDirection:'row', alignItems:'center', gap:8 },
  chip: { backgroundColor:'rgba(255,255,255,0.9)' },
});
