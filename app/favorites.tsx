import React, { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

type User = {
  id: number;
  name: string;
  email: string;
};

export default function FavoritesScreen() {
  const router = useRouter();
  const [favoriteUsers, setFavoriteUsers] = useState<User[]>([]);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const stored = await SecureStore.getItemAsync('favorite_users');
        const favoriteIds: string[] = stored ? JSON.parse(stored) : [];

        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const allUsers: User[] = await response.json();
        const filtered = allUsers.filter((user) =>
          favoriteIds.includes(String(user.id))
        );
        setFavoriteUsers(filtered);
      } catch (error) {
        console.warn('Failed to load favorites', error);
      }
    };

    loadFavorites();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <FlatList
          data={favoriteUsers}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => router.push(('/user/' + item.id) as any)}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.email}>{item.email}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#f7f7f7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    color: '#11181C',
  },
  email: {
    fontSize: 14,
    color: '#687076',
  },
  separator: {
    height: 12,
  },
});
