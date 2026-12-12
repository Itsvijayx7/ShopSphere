import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, readStorage, writeStorage } from '../../services/storageService';

export const DEMO_USER = {
  id: 'usr_demo_01',
  name: 'Alex Morgan',
  email: 'demo@shopsphere.com',
  phone: '+1 (415) 890-3412',
  bio: 'Design director & minimalist hardware enthusiast based in San Francisco.',
  memberSince: '2024-03-14',
  tier: 'Sphere Member',
  addresses: [
    {
      id: 'addr_1',
      label: 'Home',
      fullName: 'Alex Morgan',
      street: '742 Evergreen Terrace, Apt 4B',
      apartment: 'Suite 4B',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
      isDefault: true,
    },
    {
      id: 'addr_2',
      label: 'Design Studio',
      fullName: 'Alex Morgan',
      street: '450 Townsend Street',
      apartment: 'Floor 3',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
      isDefault: false,
    },
  ],
  preferences: {
    orderUpdates: true,
    newDrops: true,
    weeklyCurated: false,
    twoFactorMock: true,
  },
};

const persistedAuth = readStorage(STORAGE_KEYS.AUTH, {
  user: null,
  isAuthenticated: false,
});

function getUsersRegistry() {
  const users = readStorage(STORAGE_KEYS.USERS, null);
  if (Array.isArray(users) && users.length > 0) return users;
  const seeded = [
    {
      ...DEMO_USER,
      passwordHash: 'ShopSphere123!',
    },
  ];
  writeStorage(STORAGE_KEYS.USERS, seeded);
  return seeded;
}

function syncUserToRegistry(updatedUser) {
  const registry = getUsersRegistry();
  const idx = registry.findIndex((u) => u.id === updatedUser.id);
  if (idx >= 0) {
    registry[idx] = { ...registry[idx], ...updatedUser };
  } else {
    registry.push(updatedUser);
  }
  writeStorage(STORAGE_KEYS.USERS, registry);
}

const initialState = {
  user: persistedAuth?.user || null,
  isAuthenticated: Boolean(persistedAuth?.isAuthenticated && persistedAuth?.user),
  authError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginWithCredentials(state, action) {
      const { email, password } = action.payload;
      const registry = getUsersRegistry();
      const normalized = email.trim().toLowerCase();
      const found = registry.find(
        (u) => u.email.toLowerCase() === normalized && u.passwordHash === password
      );
      if (!found) {
        state.authError = 'Invalid email or password. Try demo@shopsphere.com / ShopSphere123!';
        return;
      }
      const { passwordHash: _pw, ...safeUser } = found;
      state.user = safeUser;
      state.isAuthenticated = true;
      state.authError = null;
    },
    loginDemoUser(state) {
      const registry = getUsersRegistry();
      const existingDemo = registry.find((u) => u.id === DEMO_USER.id) || DEMO_USER;
      const { passwordHash: _pw, ...safeUser } = existingDemo;
      state.user = safeUser;
      state.isAuthenticated = true;
      state.authError = null;
    },
    registerUser(state, action) {
      const { name, email, password } = action.payload;
      const registry = getUsersRegistry();
      const normalized = email.trim().toLowerCase();
      const exists = registry.some((u) => u.email.toLowerCase() === normalized);
      if (exists) {
        state.authError = 'An account with this email already exists.';
        return;
      }
      const newUser = {
        id: `usr_${Date.now()}`,
        name: name.trim(),
        email: normalized,
        phone: '',
        bio: '',
        memberSince: new Date().toISOString().slice(0, 10),
        tier: 'Standard Member',
        addresses: [],
        preferences: {
          orderUpdates: true,
          newDrops: true,
          weeklyCurated: true,
          twoFactorMock: false,
        },
      };
      registry.push({ ...newUser, passwordHash: password });
      writeStorage(STORAGE_KEYS.USERS, registry);
      state.user = newUser;
      state.isAuthenticated = true;
      state.authError = null;
    },
    clearAuthError(state) {
      state.authError = null;
    },
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.authError = null;
    },
    updateProfile(state, action) {
      if (!state.user) return;
      state.user = {
        ...state.user,
        ...action.payload,
      };
      syncUserToRegistry(state.user);
    },
    addAddress(state, action) {
      if (!state.user) return;
      const newAddress = {
        ...action.payload,
        id: `addr_${Date.now()}`,
      };
      let nextAddresses = [...(state.user.addresses || [])];
      if (newAddress.isDefault || nextAddresses.length === 0) {
        nextAddresses = nextAddresses.map((addr) => ({ ...addr, isDefault: false }));
        newAddress.isDefault = true;
      }
      nextAddresses.push(newAddress);
      state.user.addresses = nextAddresses;
      syncUserToRegistry(state.user);
    },
    updateAddress(state, action) {
      if (!state.user) return;
      const updated = action.payload;
      let nextAddresses = (state.user.addresses || []).map((addr) =>
        addr.id === updated.id ? { ...addr, ...updated } : addr
      );
      if (updated.isDefault) {
        nextAddresses = nextAddresses.map((addr) => ({
          ...addr,
          isDefault: addr.id === updated.id,
        }));
      }
      state.user.addresses = nextAddresses;
      syncUserToRegistry(state.user);
    },
    deleteAddress(state, action) {
      if (!state.user) return;
      const idToRemove = action.payload;
      let nextAddresses = (state.user.addresses || []).filter((addr) => addr.id !== idToRemove);
      if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
        nextAddresses[0] = { ...nextAddresses[0], isDefault: true };
      }
      state.user.addresses = nextAddresses;
      syncUserToRegistry(state.user);
    },
    setDefaultAddress(state, action) {
      if (!state.user) return;
      const defaultId = action.payload;
      state.user.addresses = (state.user.addresses || []).map((addr) => ({
        ...addr,
        isDefault: addr.id === defaultId,
      }));
      syncUserToRegistry(state.user);
    },
    updatePreferences(state, action) {
      if (!state.user) return;
      state.user.preferences = {
        ...(state.user.preferences || {}),
        ...action.payload,
      };
      syncUserToRegistry(state.user);
    },
  },
});

export const {
  loginWithCredentials,
  loginDemoUser,
  registerUser,
  clearAuthError,
  logout,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  updatePreferences,
} = authSlice.actions;

export default authSlice.actions ? authSlice.reducer : authSlice.reducer;
