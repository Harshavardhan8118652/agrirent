import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import MyBookingsScreen from './my-bookings';
import OwnerBookingsScreen from './owner-bookings';

export default function BookingsScreen() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const loadRole = async () => {
      const savedRole = await AsyncStorage.getItem('user_role');
      setRole(savedRole);
    };

    loadRole();
  }, []);

  if (role === null) {
    return null;
  }

  if (role === 'farmer') {
    return <MyBookingsScreen />;
  }

  if (role === 'owner') {
    return <OwnerBookingsScreen />;
  }

  return null;
}