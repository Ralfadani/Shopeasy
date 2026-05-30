import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, TextInput, ActivityIndicator, RefreshControl, ScrollView,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fetchProducts, fetchCategories } from '../../utils/api';

const CATEGORY_LABELS = {
  "electronics": "Elektronik",
  "jewelery": "Perhiasan",
  "men's clothing": "Pakaian Pria",
  "women's clothing": "Pakaian Wanita",
};

const ProductCard = ({ item }) => (
  <TouchableOpacity
    style={styles.card}
    onPress={() => router.push(`/product/${item.id}`)}
    activeOpacity={0.85}
  >
    <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="contain" />
    <View style={styles.cardBody}>
      <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
      <View style={styles.cardMeta}>
        <Text style={styles.cardCategory}>
          {CATEGORY_LABELS[item.category] || item.category}
        </Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={11} color="#F5A623" />
          <Text style={styles.ratingText}>{item.rating?.rate?.toFixed(1)}</Text>
        </View>
      </View>
      <Text style={styles.cardPrice}>${item.price?.toFixed(2)}</Text>
    </View>
  </TouchableOpacity>
);

export default function HomeScreen() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setError(null);
    const [prodRes, catRes] = await Promise.all([fetchProducts(), fetchCategories()]);
    if (prodRes.success) {
      setProducts(prodRes.data);
      setFiltered(prodRes.data);
    } else {
      setError('Gagal memuat produk. Periksa koneksi internet.');
    }
    if (catRes.success) setCategories(['all', ...catRes.data]);
  };

  useEffect(() => { loadData().finally(() => setLoading(false)); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let result = products;
    if (activeCategory !== 'all') result = result.filter((p) => p.category === activeCategory);
    if (search.trim()) result = result.filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, activeCategory, products]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Memuat produk...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Logo */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Ionicons name="bag-handle" size={26} color="#fff" />
          <Text style={styles.logoText}>ShopEasy</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(tabs)/settings')}>
          <Ionicons name="settings-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color="#999" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari produk..."
          placeholderTextColor="#bbb"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#ccc" />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ paddingHorizontal: 16 }}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, activeCategory === cat && styles.catChipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.catText, activeCategory === cat && styles.catTextActive]}>
              {cat === 'all' ? 'Semua' : (CATEGORY_LABELS[cat] || cat)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Product count */}
      <Text style={styles.countText}>{filtered.length} produk ditemukan</Text>

      {error ? (
        <View style={styles.errorBox}>
          <Ionicons name="wifi-outline" size={48} color="#ccc" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
          contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
          renderItem={({ item }) => <ProductCard item={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B35']} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="search" size={48} color="#ddd" />
              <Text style={styles.emptyText}>Produk tidak ditemukan</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  loadingText: { marginTop: 12, color: '#888', fontSize: 14 },
  header: {
    backgroundColor: '#FF6B35', paddingTop: 54, paddingHorizontal: 20,
    paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoText: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 16, marginTop: 14, marginBottom: 10,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: '#EFEFEF',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#1A1A2E' },
  catScroll: { marginBottom: 8 },
  catChip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginRight: 8,
    backgroundColor: '#F0F0F0', borderWidth: 1.5, borderColor: '#E8E8E8',
  },
  catChipActive: { backgroundColor: '#FF6B35', borderColor: '#FF6B35' },
  catText: { fontSize: 13, fontWeight: '600', color: '#777' },
  catTextActive: { color: '#fff' },
  countText: { fontSize: 12, color: '#aaa', paddingHorizontal: 16, marginBottom: 10 },
  card: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, elevation: 3,
  },
  cardImage: { width: '100%', height: 130, backgroundColor: '#F9F9F9' },
  cardBody: { padding: 10 },
  cardTitle: { fontSize: 12, fontWeight: '600', color: '#1A1A2E', lineHeight: 17, marginBottom: 6 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardCategory: { fontSize: 10, color: '#FF6B35', fontWeight: '600', textTransform: 'uppercase' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 11, color: '#888' },
  cardPrice: { fontSize: 15, fontWeight: '800', color: '#1A1A2E' },
  errorBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  errorText: { color: '#888', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  retryBtn: { backgroundColor: '#FF6B35', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  emptyText: { color: '#bbb', marginTop: 8 },
});
