import {
  View, Text, TouchableOpacity, StyleSheet, Switch,
  Alert, ScrollView, Platform,
} from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getUser, removeUser } from '../../utils/storage';
import {
  registerForPushNotifications,
  sendTestNotification,
} from '../../utils/notifications';

const MenuItem = ({ icon, iconColor = '#FF6B35', label, value, onPress, rightElement, danger }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.menuIconBg, { backgroundColor: iconColor + '18' }]}>
      <Ionicons name={icon} size={20} color={iconColor} />
    </View>
    <Text style={[styles.menuLabel, danger && styles.dangerText]}>{label}</Text>
    {value ? <Text style={styles.menuValue}>{value}</Text> : null}
    {rightElement || (
      <Ionicons name="chevron-forward" size={16} color="#ccc" />
    )}
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const [user, setUser] = useState(null);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [promoNotif, setPromoNotif] = useState(true);
  const [orderNotif, setOrderNotif] = useState(true);

  useEffect(() => {
    getUser().then(setUser);
  }, []);

  const handleEnableNotif = async (value) => {
    if (value) {
      const result = await registerForPushNotifications();
      if (!result.success) {
        Alert.alert('Notifikasi', result.message);
        return;
      }
      Alert.alert('Berhasil', 'Notifikasi telah diaktifkan!');
    }
    setNotifEnabled(value);
  };

  const handleTestNotif = async () => {
    if (!notifEnabled) {
      Alert.alert('Info', 'Aktifkan notifikasi terlebih dahulu.');
      return;
    }
    await sendTestNotification();
    Alert.alert('Berhasil', 'Notifikasi uji coba telah dikirim!');
  };

  const handleLogout = () => {
    Alert.alert('Keluar', 'Apakah kamu yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar', style: 'destructive',
        onPress: async () => {
          await removeUser();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pengaturan</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.username?.charAt(0)?.toUpperCase() || 'U'}
          </Text>
        </View>
        <View>
          <Text style={styles.profileName}>{user?.username || 'Pengguna'}</Text>
          <Text style={styles.profileEmail}>{user?.email || '-'}</Text>
        </View>
      </View>

      {/* Akun Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Akun</Text>
        <View style={styles.menuGroup}>
          <MenuItem icon="person-outline" label="Edit Profil" onPress={() => Alert.alert('Info', 'Fitur segera tersedia')} />
          <MenuItem icon="lock-closed-outline" label="Ubah Kata Sandi" onPress={() => Alert.alert('Info', 'Fitur segera tersedia')} />
          <MenuItem icon="shield-checkmark-outline" label="Privasi & Keamanan" onPress={() => Alert.alert('Info', 'Fitur segera tersedia')} />
        </View>
      </View>

      {/* Notifikasi Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifikasi</Text>
        <View style={styles.menuGroup}>
          <View style={styles.menuItem}>
            <View style={[styles.menuIconBg, { backgroundColor: '#FF6B3518' }]}>
              <Ionicons name="notifications-outline" size={20} color="#FF6B35" />
            </View>
            <Text style={styles.menuLabel}>Aktifkan Notifikasi</Text>
            <Switch
              value={notifEnabled}
              onValueChange={handleEnableNotif}
              trackColor={{ false: '#ddd', true: '#FF6B35' }}
              thumbColor={notifEnabled ? '#fff' : '#f4f3f4'}
            />
          </View>
          <View style={styles.menuItem}>
            <View style={[styles.menuIconBg, { backgroundColor: '#4CAF5018' }]}>
              <Ionicons name="pricetag-outline" size={20} color="#4CAF50" />
            </View>
            <Text style={styles.menuLabel}>Notifikasi Promo</Text>
            <Switch
              value={promoNotif}
              onValueChange={setPromoNotif}
              trackColor={{ false: '#ddd', true: '#FF6B35' }}
            />
          </View>
          <View style={styles.menuItem}>
            <View style={[styles.menuIconBg, { backgroundColor: '#2196F318' }]}>
              <Ionicons name="cube-outline" size={20} color="#2196F3" />
            </View>
            <Text style={styles.menuLabel}>Notifikasi Pesanan</Text>
            <Switch
              value={orderNotif}
              onValueChange={setOrderNotif}
              trackColor={{ false: '#ddd', true: '#FF6B35' }}
            />
          </View>
          <MenuItem
            icon="send-outline"
            iconColor="#9C27B0"
            label="Kirim Notifikasi Uji Coba"
            onPress={handleTestNotif}
          />
        </View>
      </View>

      {/* Preferensi */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferensi</Text>
        <View style={styles.menuGroup}>
          <MenuItem icon="language-outline" iconColor="#009688" label="Bahasa" value="Bahasa Indonesia" onPress={() => {}} />
          <MenuItem icon="moon-outline" iconColor="#3F51B5" label="Mode Gelap" onPress={() => Alert.alert('Info', 'Fitur segera tersedia')} />
          <MenuItem icon="help-circle-outline" iconColor="#FF9800" label="Bantuan & FAQ" onPress={() => Alert.alert('Info', 'Fitur segera tersedia')} />
          <MenuItem icon="information-circle-outline" iconColor="#607D8B" label="Tentang Aplikasi" value="v1.0.0" onPress={() => {}} />
        </View>
      </View>

      {/* Logout */}
      <View style={[styles.section, { marginBottom: 32 }]}>
        <View style={styles.menuGroup}>
          <MenuItem
            icon="log-out-outline"
            iconColor="#E53935"
            label="Keluar"
            onPress={handleLogout}
            danger
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  header: {
    backgroundColor: '#FF6B35', paddingTop: 54,
    paddingHorizontal: 20, paddingBottom: 16,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 2,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#FF6B35', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#fff' },
  profileName: { fontSize: 16, fontWeight: '700', color: '#1A1A2E' },
  profileEmail: { fontSize: 13, color: '#888', marginTop: 2 },
  section: { marginHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginLeft: 4 },
  menuGroup: {
    backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#F0F0F0',
  },
  menuIconBg: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 15, color: '#1A1A2E', fontWeight: '500' },
  menuValue: { fontSize: 13, color: '#aaa', marginRight: 6 },
  dangerText: { color: '#E53935' },
});
