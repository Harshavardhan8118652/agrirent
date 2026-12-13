
import { useEffect, useState, useCallback } from 'react';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      const fetchBookings = async () => {
        try {
          const token = await AsyncStorage.getItem('access_token');

          if (!token) {
            console.log('No login token found');
            return;
          }

          const response = await fetch(
            'http://10.3.17.120:8000/bookings',
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) {
            const errorText = await response.text();
            console.log('BOOKINGS AUTH ERROR:', response.status, errorText);
            throw new Error(`Bookings request failed: ${response.status}`);
          }

          const data = await response.json();
          setBookings(data);

        } catch (error) {
          console.log('BOOKINGS ERROR:', error);
        }
      };

      fetchBookings();
    }, [])
  );

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        const response = await fetch(
          'http://10.3.17.120:8000/equipment'
        );

        const data = await response.json();
        setEquipment(data);

      } catch (error) {
        console.log('EQUIPMENT ERROR:', error);
      }
    };

    fetchEquipment();
  }, []);

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        📋 My Bookings
      </Text>

      <FlatList
        data={bookings}
        keyExtractor={(item) =>
          item.booking_id.toString()
        }
        renderItem={({ item }) => (

          <View style={styles.card}>

            <Text style={styles.info}>
              🆔 Booking ID: {item.booking_id}
            </Text>

            <Text style={styles.equipment}>
              🚜{' '}
              {equipment.find(
                (eq) =>
                  eq.equipment_id === item.equipment_id
              )?.name || 'Equipment'}
            </Text>

            <Text style={styles.info}>
              📅 {item.start_date} - {item.end_date}
            </Text>

            <Text style={styles.price}>
              💰 ₹{item.total_amount}
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() =>
                router.push({
                  pathname: '/booking-details',
                  params: {
                    bookingId: item.booking_id,
                    equipmentId: item.equipment_id,
                    equipmentName:
                      equipment.find(
                        (eq) =>
                          eq.equipment_id === item.equipment_id
                      )?.name || 'Equipment',
                    startDate: item.start_date,
                    endDate: item.end_date,
                    totalAmount: item.total_amount,
                    status: item.status,
                  },
                })
              }
            >
              <Text style={styles.buttonText}>
                View Details
              </Text>
            </TouchableOpacity>

            <Text style={styles.status}>
              {String(item.status).toLowerCase() === 'pending'
                ? '🟡 Pending'
                : String(item.status).toLowerCase() === 'accepted'
                ? '🟢 Accepted'
                : String(item.status).toLowerCase() === 'cancelled'
                ? '🔴 Cancelled'
                : String(item.status).toLowerCase() === 'completed'
                ? '🔵 Completed'
                : `⚪ ${item.status}`}
            </Text>

          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F5',
    padding: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
  },

  equipment: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  info: {
    fontSize: 16,
    marginBottom: 8,
  },

  price: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  status: {
    fontSize: 16,
    marginBottom: 12,
  },

  button: {
    backgroundColor: '#2E7D32',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
