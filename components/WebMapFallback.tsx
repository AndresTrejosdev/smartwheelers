import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Card } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
export default function WebMapFallback({ message }: { message?: string }) {
  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <MaterialCommunityIcons name='map-outline' size={64} color='#9CA3AF' />
          <Text style={styles.title}>Map Not Available on Web</Text>
          <Text style={styles.subtitle}>{message ?? 'Please use the mobile app to view the map.'}</Text>
          <Text style={styles.info}>Download Expo Go and scan the QR code to preview on your mobile device.</Text>
        </Card.Content>
      </Card>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F7FA', padding: 24 },
  card: { maxWidth: 400, width: '100%', borderRadius: 16 },
  content: { alignItems: 'center', padding: 32, gap: 16 },
  title: { fontSize: 20, fontWeight: '600', color: '#1A1A2E', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center' },
  info: { fontSize: 14, color: '#9CA3AF', textAlign: 'center' },
});
