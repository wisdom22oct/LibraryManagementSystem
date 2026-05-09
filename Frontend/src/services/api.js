import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

export const booksAPI = {
  getAll: (params) => api.get('/books/', { params }),
  getById: (id) => api.get(`/books/${id}`),
  create: (bookData) => api.post('/books/', bookData),
  update: (id, bookData) => api.put(`/books/${id}`, bookData),
  delete: (id) => api.delete(`/books/${id}`),
  getCategories: () => api.get('/books/categories/list'),
};

export const reservationsAPI = {
  getAll: (params) => api.get('/reservations/', { params }),
  getById: (id) => api.get(`/reservations/${id}`),
  create: (reservationData) => api.post('/reservations/', reservationData),
  approve: (id) => api.put(`/reservations/${id}/approve`),
  reject: (id, notes) => api.put(`/reservations/${id}/reject`, null, { params: { notes } }),
  markBorrowed: (id) => api.put(`/reservations/${id}/borrow`),
  returnBook: (id) => api.put(`/reservations/${id}/return`),
  getUserHistory: () => api.get('/reservations/user/history'),
};

export default api;