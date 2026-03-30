import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
export default function LoadingOverlay({ message = 'Loading...' }: { message?: string }) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size='large' color='#1565C0' />
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.95)', justifyContent: 'center', alignItems: 'center', zIndex: 9999 },
  content: { alignItems: 'center', gap: 16 },
  text: { fontSize: 16, color: '#6B7280' },
});
import { StyleSheet } from 'react-native';
