import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fetchProductById } from '../../utils/api';
import { isFavorite, addFavorite, removeFavorite } from '../../utils/storage';

const CATEGORY_LABELS = {
  "electronics": "Elektronik",
  "jewelery": "Perhiasan",
  "men's clothing": "Pakaian Pria",
  "women's clothing": "Pakaian Wanita",
};

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      const result = await fetchProductById(id);
      if (result.success) {
        setProduct(result.data);
        const fav = await isFavorite(result.data.id);
        setFavorite(fav);
      } else {
        setError('Gagal memuat detail produk.');
      }
      setLoading(false);
    };
    load();
  }, [id]);

  const toggleFavorite = async () => {
    if (!product) return;
    if (favorite) {
      await removeFavorite(product.id);
      setFavorite(false);
      Alert.alert('Dihapus', 'Produk dihapus dari favorit.');
    } else {
      await addFavorite(product);
      setFavorite(true);
      Alert.alert('Ditambahkan', 'Produk ditambahkan ke favorit!');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Memuat detail...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={64} color="#ddd" />
        <Text style={styles.errorText}>{error || 'Produk tidak ditemukan'}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const stars = Math.round(product.rating?.rate || 0);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="contain" />
          <TouchableOpacity style={styles.favBtn} onPress={toggleFavorite}>
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={24} color={favorite ? '#E53935' : '#888'} />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {/* Category */}
          <Text style={styles.category}>
            {CATEGORY_LABELS[product.category] || product.category}
          </Text>

          {/* Title */}
          <Text style={styles.title}>{product.title}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Ionicons
                key={i} name={i < stars ? 'star' : 'star-outline'}
                size={16} color="#F5A623"
              />
            ))}
            <Text style={styles.ratingText}>
              {product.rating?.rate?.toFixed(1)} ({product.rating?.count} ulasan)
            </Text>
          </View>

          {/* Price */}
          <Text style={styles.price}>${product.price?.toFixed(2)}</Text>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Description */}
          <Text style={styles.descLabel}>Deskripsi Produk</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* API Info Badge */}
          <View style={styles.apiBadge}>
            <Ionicons name="cloud-outline" size={14} color="#2196F3" />
            <Text style={styles.apiText}>Data diambil dari Fake Store API</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.favAction, favorite && styles.favActionActive]}
          onPress={toggleFavorite}
        >
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? '#E53935' : '#888'} />
          <Text style={[styles.favActionText, favorite && { color: '#E53935' }]}>
            {favorite ? 'Difavoritkan' : 'Favorit'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cartBtn}
          onPress={() => Alert.alert('Keranjang', 'Produk ditambahkan ke keranjang!')}
        >
          <Ionicons name="cart-outline" size={20} color="#fff" />
          <Text style={styles.cartBtnText}>Tambah ke Keranjang</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#888', marginTop: 8 },
  errorText: { color: '#888', fontSize: 14 },
  backBtn: { backgroundColor: '#FF6B35', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20 },
  backBtnText: { color: '#fff', fontWeight: '700' },
  imageContainer: { backgroundColor: '#F8F8F8', alignItems: 'center', padding: 24, position: 'relative' },
  productImage: { width: '100%', height: 260 },
  favBtn: {
    position: 'absolute', top: 16, right: 16,
    backgroundColor: '#fff', width: 42, height: 42,
    borderRadius: 21, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, elevation: 3,
  },
  body: { padding: 20 },
  category: { fontSize: 12, fontWeight: '700', color: '#FF6B35', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#1A1A2E', lineHeight: 26, marginBottom: 12 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
  ratingText: { fontSize: 13, color: '#888', marginLeft: 6 },
  price: { fontSize: 28, fontWeight: '800', color: '#FF6B35', marginBottom: 16 },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginBottom: 16 },
  descLabel: { fontSize: 14, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
  description: { fontSize: 14, color: '#666', lineHeight: 22, marginBottom: 16 },
  apiBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E3F2FD', padding: 10, borderRadius: 8,
  },
  apiText: { fontSize: 12, color: '#2196F3' },
  bottomBar: {
    flexDirection: 'row', padding: 16, gap: 12,
    borderTopWidth: 1, borderTopColor: '#F0F0F0', backgroundColor: '#fff',
  },
  favAction: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  favActionActive: { borderColor: '#FFCDD2', backgroundColor: '#FFF5F5' },
  favActionText: { fontSize: 13, fontWeight: '600', color: '#888' },
  cartBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#FF6B35', borderRadius: 12, paddingVertical: 13,
  },
  cartBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
