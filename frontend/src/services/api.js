// API Service for Sunshine Backend
const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://10.10.10.68:3008';

class APIService {
  constructor() {
    this.baseURL = API_URL;
    this.token = localStorage.getItem('token') || null;
  }

  // Helper method to get headers
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Set token
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  // Get token
  getToken() {
    return this.token;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      // Handle 401 Unauthorized
      if (response.status === 401) {
        this.setToken(null);
        window.location.href = '/login';
        return null;
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          error: 'An error occurred',
        }));
        throw new Error(error.error || 'An error occurred');
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // GET request
  async get(endpoint) {
    return this.request(endpoint, {
      method: 'GET',
    });
  }

  // POST request
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT request
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }
}

// Create API instance
const api = new APIService();

// Authentication API
export const authAPI = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    if (response && response.token) {
      api.setToken(response.token);
    }
    return response;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      api.setToken(null);
      window.location.href = '/login';
    }
  },

  getCurrentUser: async () => {
    return api.get('/me');
  },
};

// Motorcycles API
export const motorcyclesAPI = {
  getAll: () => api.get('/motorcycles'),
  getById: (id) => api.get(`/motorcycles/${id}`),
  create: (data) => api.post('/motorcycles', data),
  update: (id, data) => api.put(`/motorcycles/${id}`, data),
  delete: (id) => api.delete(`/motorcycles/${id}`),

  // Motorcycle categories
  getBrands: () => api.get('/motorcycles/brands'),
  getTypes: () => api.get('/motorcycles/types'),
  getGrades: () => api.get('/motorcycles/grades'),
  getColors: () => api.get('/motorcycles/colers'),
  getModels: () => api.get('/motorcycles/models'),
};

// Stock API
export const stockAPI = {
  getItems: () => api.get('/stock/items'),
  getBranches: () => api.get('/stock/branches'),
  getWarehouses: () => api.get('/stock/warehouses'),

  createItem: (data) => api.post('/stock/items', data),
  updateItem: (id, data) => api.put(`/stock/items/${id}`, data),
  deleteItem: (id) => api.delete(`/stock/items/${id}`),

  createBranch: (data) => api.post('/stock/branches', data),
  updateBranch: (id, data) => api.put(`/stock/branches/${id}`, data),
  deleteBranch: (id) => api.delete(`/stock/branches/${id}`),

  createWarehouse: (data) => api.post('/stock/warehouses', data),
  updateWarehouse: (id, data) => api.put(`/stock/warehouses/${id}`, data),
  deleteWarehouse: (id) => api.delete(`/stock/warehouses/${id}`),
};

// Sales API
export const salesAPI = {
  getAll: () => api.get('/sales'),
  getById: (id) => api.get(`/sales/${id}`),
  create: (data) => api.post('/sales', data),
  update: (id, data) => api.put(`/sales/${id}`, data),
  delete: (id) => api.delete(`/sales/${id}`),
};

// Premiums API
export const premiumsAPI = {
  getAll: () => api.get('/premiums'),
  getById: (id) => api.get(`/premiums/${id}`),
  create: (data) => api.post('/premiums', data),
  update: (id, data) => api.put(`/premiums/${id}`, data),
  delete: (id) => api.delete(`/premiums/${id}`),
};

// Products API
export const productsAPI = {
  getTypes: () => api.get('/products/types'),
  getTypeById: (id) => api.get(`/products/types/${id}`),
  createType: (data) => api.post('/products/types', data),
  updateType: (id, data) => api.put(`/products/types/${id}`, data),
  deleteType: (id) => api.delete(`/products/types/${id}`),
};

// Menus API
export const menusAPI = {
  getMyMenus: () => api.get('/menus/me'),
  getAll: () => api.get('/menus'),
  getById: (id) => api.get(`/menus/${id}`),
  create: (data) => api.post('/menus', data),
  update: (id, data) => api.put(`/menus/${id}`, data),
  delete: (id) => api.delete(`/menus/${id}`),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;