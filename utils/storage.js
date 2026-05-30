import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = 'shopeasy_favorites';
const USER_KEY = 'shopeasy_user';

// ─── USER AUTH ───────────────────────────────────────────────────
export const saveUser = async (userData) => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
    return true;
  } catch (e) {
    console.error('saveUser error:', e);
    return false;
  }
};

export const getUser = async () => {
  try {
    const json = await AsyncStorage.getItem(USER_KEY);
    return json ? JSON.parse(json) : null;
  } catch (e) {
    return null;
  }
};

export const removeUser = async () => {
  try {
    await AsyncStorage.removeItem(USER_KEY);
  } catch (e) {
    console.error('removeUser error:', e);
  }
};

// ─── REGISTERED USERS (simple local "DB") ───────────────────────
const USERS_DB_KEY = 'shopeasy_users_db';

export const getRegisteredUsers = async () => {
  try {
    const json = await AsyncStorage.getItem(USERS_DB_KEY);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
};

export const registerUser = async ({ username, email, password }) => {
  const users = await getRegisteredUsers();
  const exists = users.find((u) => u.email === email);
  if (exists) return { success: false, message: 'Email sudah terdaftar.' };
  users.push({ username, email, password });
  await AsyncStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
  return { success: true };
};

export const loginUser = async ({ email, password }) => {
  const users = await getRegisteredUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return { success: false, message: 'Email atau kata sandi salah.' };
  await saveUser(user);
  return { success: true, user };
};

// ─── FAVORITES ───────────────────────────────────────────────────
export const getFavorites = async () => {
  try {
    const json = await AsyncStorage.getItem(FAVORITES_KEY);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
};

export const addFavorite = async (product) => {
  try {
    const favs = await getFavorites();
    const exists = favs.find((f) => f.id === product.id);
    if (exists) return favs;
    const updated = [...favs, product];
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('addFavorite error:', e);
    return [];
  }
};

export const removeFavorite = async (productId) => {
  try {
    const favs = await getFavorites();
    const updated = favs.filter((f) => f.id !== productId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
};

export const isFavorite = async (productId) => {
  const favs = await getFavorites();
  return favs.some((f) => f.id === productId);
};
