import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

type UserDetails = {
  id: number;
  name: string;
  email: string;
  phone: string;
  company?: {
    name: string;
  };
};

export default function UserDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const userId = Array.isArray(id) ? id[0] : id;
    if (!userId) return;

    const loadUser = async () => {
      try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`);
        const data = await response.json();
        setUserDetails(data);
      } catch (error) {
        console.warn('Failed to load user details', error);
      }
    };

    const checkFavoriteStatus = async () => {
      try {
        const stored = await SecureStore.getItemAsync('favorite_users');
        const ids: string[] = stored ? JSON.parse(stored) : [];
        setIsFavorite(ids.includes(String(userId)));
      } catch (error) {
        console.warn('Failed to read favorite status', error);
      }
    };

    loadUser();
    checkFavoriteStatus();
  }, [id]);

  const toggleFavorite = async () => {
    const userId = Array.isArray(id) ? id[0] : id;
    if (!userId) return;

    try {
      const stored = await SecureStore.getItemAsync('favorite_users');
      const ids: string[] = stored ? JSON.parse(stored) : [];

      let updated: string[];
      if (isFavorite) {
        updated = ids.filter((x) => x !== String(userId));
        setIsFavorite(false);
      } else {
        updated = [...ids, String(userId)];
        setIsFavorite(true);
      }

      await SecureStore.setItemAsync('favorite_users', JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to toggle favorite', error);
    }
  };

  if (!userDetails) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <Text style={styles.name}>{userDetails.name}</Text>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{userDetails.email}</Text>

        <Text style={styles.label}>Phone</Text>
        <Text style={styles.value}>{userDetails.phone}</Text>

        <Text style={styles.label}>Company</Text>
        <Text style={styles.value}>{userDetails.company?.name ?? 'N/A'}</Text>

        <TouchableOpacity
          style={[styles.favoriteButton, isFavorite ? styles.favoriteButtonRemove : styles.favoriteButtonAdd]}
          activeOpacity={0.85}
          onPress={toggleFavorite}>
          <Text style={[styles.favoriteText, isFavorite ? styles.favoriteTextRemove : styles.favoriteTextAdd]}>
            {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  root: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#f9f9f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
    color: '#11181C',
    textAlign: 'center',
  },
  label: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#687076',
  },
  value: {
    fontSize: 16,
    color: '#11181C',
    marginTop: 2,
  },
  favoriteButton: {
    marginTop: 24,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  favoriteButtonAdd: {
    backgroundColor: '#e6f9f0',
  },
  favoriteButtonRemove: {
    backgroundColor: '#ffecef',
  },
  favoriteText: {
    fontSize: 16,
    fontWeight: '600',
  },
  favoriteTextAdd: {
    color: '#0f9d58',
  },
  favoriteTextRemove: {
    color: '#d93025',
  },
});

