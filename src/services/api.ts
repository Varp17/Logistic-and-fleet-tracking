/**
 * FleetTrack Pro — Frontend API Service
 * Central fetch wrapper connecting to the Express backend.
 * Automatically falls back to mock data if the backend is offline.
 */

const API_BASE = '/api'; // Proxied to http://localhost:3001 via vite.config.ts

// ─── Token Storage ────────────────────────────────────────────
export const getToken = (): string | null => sessionStorage.getItem('lft_token');
export const setToken = (token: string)   => sessionStorage.setItem('lft_token', token);
export const removeToken = ()             => sessionStorage.removeItem('lft_token');

// ─── Core Fetch Wrapper ───────────────────────────────────────
interface ApiOptions extends RequestInit {
  skipAuth?: boolean;
}

async function apiFetch<T = unknown>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { skipAuth = false, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (!skipAuth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...fetchOptions, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(body.message || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// ─── Auth API ─────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ success: boolean; token: string; user: Record<string, unknown> }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      skipAuth: true,
    }),

  logout: () => apiFetch('/auth/logout', { method: 'POST' }),

  me: () => apiFetch<{ success: boolean; user: Record<string, unknown> }>('/auth/me'),
};

// ─── Shipments API ────────────────────────────────────────────
export const shipmentsApi = {
  getAll:    ()           => apiFetch<{ success: boolean; data: unknown[] }>('/shipments'),
  getById:   (id: string) => apiFetch<{ success: boolean; data: unknown }>(`/shipments/${id}`),
  create:    (data: unknown) => apiFetch('/shipments', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: string, status: string, note?: string, driverId?: string, vehicleId?: string) =>
    apiFetch(`/shipments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note, driverId, vehicleId }),
    }),
};

// ─── Vehicles API ─────────────────────────────────────────────
export const vehiclesApi = {
  getAll:   ()           => apiFetch<{ success: boolean; data: unknown[] }>('/vehicles'),
  getById:  (id: string) => apiFetch(`/vehicles/${id}`),
  create:   (data: unknown) => apiFetch('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
  update:   (id: string, data: unknown) => apiFetch(`/vehicles/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  getStats: ()           => apiFetch('/vehicles/stats/summary'),
};

// ─── Drivers API ──────────────────────────────────────────────
export const driversApi = {
  getAll:   ()           => apiFetch<{ success: boolean; data: unknown[] }>('/drivers'),
  getById:  (id: string) => apiFetch(`/drivers/${id}`),
  getMe:    ()           => apiFetch('/drivers/profile/me'),
  update:   (id: string, data: unknown) => apiFetch(`/drivers/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

// ─── Invoices API ─────────────────────────────────────────────
export const invoicesApi = {
  getAll:   ()           => apiFetch<{ success: boolean; data: unknown[] }>('/invoices'),
  getById:  (id: string) => apiFetch(`/invoices/${id}`),
  create:   (data: unknown) => apiFetch('/invoices', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: string, status: string) =>
    apiFetch(`/invoices/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// ─── Maintenance API ──────────────────────────────────────────
export const maintenanceApi = {
  getAll:   (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiFetch<{ success: boolean; data: unknown[] }>(`/maintenance${qs}`);
  },
  create:   (data: unknown) => apiFetch('/maintenance', { method: 'POST', body: JSON.stringify(data) }),
  update:   (id: string, data: unknown) => apiFetch(`/maintenance/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

// ─── Fuel Logs API ────────────────────────────────────────────
export const fuelApi = {
  getAll:   ()           => apiFetch<{ success: boolean; data: unknown[]; stats: unknown }>('/fuel-logs'),
  create:   (data: unknown) => apiFetch('/fuel-logs', { method: 'POST', body: JSON.stringify(data) }),
  verify:   (id: string) => apiFetch(`/fuel-logs/${id}/verify`, { method: 'PATCH' }),
};

// ─── Warehouse API ────────────────────────────────────────────
export const warehouseApi = {
  getPackages: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiFetch<{ success: boolean; data: unknown[] }>(`/warehouse/packages${qs}`);
  },
  scanPackage:   (barcode: string) =>
    apiFetch('/warehouse/packages/scan', { method: 'POST', body: JSON.stringify({ barcode }) }),
  updatePackage: (id: string, data: unknown) =>
    apiFetch(`/warehouse/packages/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  getDocks:   ()           => apiFetch<{ success: boolean; data: unknown[] }>('/warehouse/docks'),
  updateDock: (id: string, data: unknown) =>
    apiFetch(`/warehouse/docks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  getStats:   ()           => apiFetch('/warehouse/stats'),
};

// ─── Analytics API ────────────────────────────────────────────
export const analyticsApi = {
  getKPIs:          ()  => apiFetch('/analytics/kpi'),
  getRevenueTrend:  ()  => apiFetch<{ success: boolean; data: unknown[] }>('/analytics/revenue'),
  getTripsTrend:    ()  => apiFetch<{ success: boolean; data: unknown[] }>('/analytics/trips'),
  getFuelTrend:     ()  => apiFetch<{ success: boolean; data: unknown[] }>('/analytics/fuel-trend'),
  getShipmentStatus:()  => apiFetch<{ success: boolean; data: unknown[] }>('/analytics/shipment-status'),
};

// ─── Notifications API ────────────────────────────────────────
export const notificationsApi = {
  getAll:    ()           => apiFetch<{ success: boolean; data: unknown[]; unreadCount: number }>('/notifications'),
  markRead:  (id: string) => apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: ()         => apiFetch('/notifications/read-all', { method: 'PATCH' }),
};

// ─── Support Tickets API ──────────────────────────────────────
export const ticketsApi = {
  getAll: () => apiFetch<{ success: boolean; data: unknown[] }>('/tickets'),
  create: (data: unknown) => apiFetch('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  reply: (id: string, text: string, sender = 'customer') =>
    apiFetch(`/tickets/${id}/messages`, { method: 'POST', body: JSON.stringify({ text, sender }) }),
};

// ─── Audit Logs API ───────────────────────────────────────────
export const auditLogsApi = {
  getAll: () => apiFetch<{ success: boolean; data: unknown[] }>('/audit-logs'),
};

// ─── Health Check ─────────────────────────────────────────────
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
};
