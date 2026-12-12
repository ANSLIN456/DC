import { authenticatedRequest } from './api';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '');

const SETTINGS_CACHE_KEY = 'dc_store_settings_cache_v1';

const DEFAULT_STORE_SETTINGS = {
  storeName: 'DC.',
  tagline: 'Bespoke Luxury Streetwear',
  supportEmail: 'support@dcatelier.in',
  supportPhone: '+91 98765 43210',
  freeShippingThreshold: 999,
  standardShippingFee: 99,
  codEnabled: true,
  onlinePaymentEnabled: true,
  announcementBar: 'COMPLIMENTARY SHIPPING ON ORDERS OVER ₹999',
};

function readCachedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota/privacy errors
  }
}

// ---------------- BANNERS & OFFERS ----------------

export async function getBanners() {
  const res = await fetch(`${API_BASE_URL}/api/store/banners`);
  if (!res.ok) throw new Error('Unable to load banners.');
  const data = await res.json();
  return data.banners || [];
}

export async function createBanner(bannerData) {
  return authenticatedRequest('/api/store/banners', {
    method: 'POST',
    body: JSON.stringify(bannerData),
  });
}

export async function updateBanner(bannerId, bannerData) {
  return authenticatedRequest(
    `/api/store/banners/${encodeURIComponent(bannerId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(bannerData),
    }
  );
}

export async function deleteBanner(bannerId) {
  return authenticatedRequest(
    `/api/store/banners/${encodeURIComponent(bannerId)}`,
    { method: 'DELETE' }
  );
}

// ---------------- ENQUIRIES ----------------

export async function submitEnquiry(enquiryData) {
  const res = await fetch(`${API_BASE_URL}/api/store/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(enquiryData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Unable to submit enquiry.');
  return data;
}

export async function getEnquiries() {
  const data = await authenticatedRequest('/api/store/enquiries');
  return data.enquiries || [];
}

export async function updateEnquiry(enquiryId, payload) {
  return authenticatedRequest(
    `/api/store/enquiries/${encodeURIComponent(enquiryId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteEnquiry(enquiryId) {
  return authenticatedRequest(
    `/api/store/enquiries/${encodeURIComponent(enquiryId)}`,
    { method: 'DELETE' }
  );
}

// ---------------- SETTINGS ----------------

export async function getStoreSettings() {
  const cached = readCachedSettings();

  try {
    const res = await fetch(`${API_BASE_URL}/api/store/settings`);
    if (res.ok) {
      const data = await res.json();
      const backendSettings = data?.settings || data || {};
      const merged = {
        ...DEFAULT_STORE_SETTINGS,
        ...(cached || {}),
        ...backendSettings,
      };
      writeCachedSettings(merged);
      return merged;
    }
  } catch {
    // fall back to cached or default settings if backend is unreachable
  }

  return {
    ...DEFAULT_STORE_SETTINGS,
    ...(cached || {}),
  };
}

export async function saveStoreSettings(settingsData) {
  const cached = readCachedSettings();
  const normalized = {
    ...DEFAULT_STORE_SETTINGS,
    ...(cached || {}),
    ...settingsData,
  };

  writeCachedSettings(normalized);

  const response = await authenticatedRequest('/api/store/settings', {
    method: 'PUT',
    body: JSON.stringify(normalized),
  });

  const savedSettings = {
    ...normalized,
    ...(response?.settings || {}),
  };

  writeCachedSettings(savedSettings);
  return savedSettings;
}