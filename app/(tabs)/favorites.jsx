import {
  View, Text, FlatList, Image, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getFavorites, removeFavorite } from '../../utils/storage';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    setLoading(true);
    const favs = await getFavorites();
    setFavorites(favs);
    setLoading(false);
  };

  const handleRemove = (productId, productTitle) => {
    Alert.alert(
      'Hapus Favorit',
      `Hapus "${productTitle.substring(0, 30)}..." dari favorit?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus', style: 'destructive',
          onPress: async () => {
            const updated = await removeFavorite(productId);
            setFavorites(updated);
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/product/${item.id}`)}
      activeOpacity={0.85}
    >
      <Image source={{ uri: item.image }} style={styles.img} resizeMode="contain" />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.price}>${item.price?.toFixed(2)}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color="#F5A623" />
          <Text style={styles.ratingText}>{item.rating?.rate?.toFixed(1)} ({item.rating?.count})</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(item.id, item.title)}>
        <Ionicons name="heart-dislike-outline" size={20} color="#E53935" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favorit Saya</Text>
        <Text style={styles.headerCount}>{favorites.length} item</Text>
      </View>

      {favorites.length === 0 && !loading ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={72} color="#ddd" />
          <Text style={styles.emptyTitle}>Belum ada favorit</Text>
          <Text style={styles.emptySubtitle}>Tambahkan produk ke favorit dari halaman detail</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.push('/(tabs)/home')}>
            <Text style={styles.shopBtnText}>Mulai Belanja</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  header: {
    backgroundColor: '#FF6B35', paddingTop: 54,
    paddingHorizontal: 20, paddingBottom: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerCount: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 12,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 2,
  },
  img: { width: 70, height: 70, borderRadius: 10, backgroundColor: '#F5F5F5' },
  info: { flex: 1, marginLeft: 12, marginRight: 8 },
  title: { fontSize: 13, fontWeight: '600', color: '#1A1A2E', lineHeight: 18, marginBottom: 6 },
  price: { fontSize: 16, fontWeight: '800', color: '#FF6B35', marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 12, color: '#888' },
  removeBtn: { padding: 6 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E', marginTop: 8 },
  emptySubtitle: { fontSize: 14, color: '#999', textAlign: 'center', paddingHorizontal: 40 },
  shopBtn: {
    marginTop: 8, backgroundColor: '#FF6B35', paddingHorizontal: 28,
    paddingVertical: 12, borderRadius: 24,
  },
  shopBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
