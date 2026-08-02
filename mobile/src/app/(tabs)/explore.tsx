import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function WelcomeScreen() {
  const [orderStatus, setOrderStatus] = useState('PREPARING');

  // ⚠️ PASTE YOUR TWO ACTUAL SUPABASE UUIDs HERE:
  const DRIVER_ID = 'a528f6c9-e7b7-40cd-a331-2821acdb0a99'; 
  const ORDER_ID = 'd4a6c95a-b420-40e7-9ea6-47fc6f7a78e4';

  const handleClaimDelivery = async () => {
    try {
      // Notice the 10.0.2.2 IP address so the phone can talk to your computer!
      const response = await fetch(`http://10.0.2.2:3000/drivers/${DRIVER_ID}/accept/${ORDER_ID}`, {
        method: 'PATCH',
      });

      if (response.ok) {
        setOrderStatus('OUT_FOR_DELIVERY');
      } else {
        Alert.alert('Error', 'Server rejected the request. Is the order in PREPARING state?');
      }
    } catch (error) {
      Alert.alert('Network Error', 'Could not connect to the NestJS server on 10.0.2.2');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>KitcheNazo</Text>
      <Text style={styles.subtitle}>Driver Portal</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Available Delivery Job</Text>
        <Text style={styles.cardText}>Order ID: {ORDER_ID.substring(0, 8)}...</Text>
        <Text style={styles.cardText}>Pickup: 456 Customer Ave, Hamilton</Text>

        {orderStatus === 'PREPARING' ? (
          <TouchableOpacity style={styles.button} onPress={handleClaimDelivery}>
            <Text style={styles.buttonText}>Claim Delivery</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.button, styles.buttonSuccess]}>
            <Text style={styles.buttonText}>Mark as Delivered</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.helperText}>Only visible to registered drivers.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' },
  title: { fontSize: 36, fontWeight: 'bold', color: '#111' },
  subtitle: { fontSize: 18, color: '#666', marginBottom: 40 },
  card: { backgroundColor: '#fff', padding: 24, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, width: '85%', alignItems: 'center' },
  cardTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  cardText: { fontSize: 16, color: '#444', marginBottom: 8 },
  button: { backgroundColor: '#e63946', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 30, marginTop: 20, width: '100%', alignItems: 'center' },
  buttonSuccess: { backgroundColor: '#2a9d8f' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  helperText: { marginTop: 12, fontSize: 12, color: '#999' }
});