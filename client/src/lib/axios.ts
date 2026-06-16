import axios, { type AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export interface CustomAxiosInstance extends AxiosInstance {
  getPdfViewUrl: (bookId: string) => Promise<any>;
  getPdfDownloadUrl: (bookId: string) => Promise<any>;
  saveBookProgress: (bookId: string, lastPage: number) => Promise<any>;
  getBookBookmarks: (bookId: string) => Promise<any>;
  addBookBookmark: (bookId: string, pageNumber: number) => Promise<any>;
  deleteBookBookmark: (bookId: string, pageNumber: number) => Promise<any>;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
}) as CustomAxiosInstance;

// Request interceptor - attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle 401 & refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

api.getPdfViewUrl = (bookId: string) => api.get(`/books/${bookId}/view`);
api.getPdfDownloadUrl = (bookId: string) => api.get(`/books/${bookId}/download`);
api.saveBookProgress = (bookId: string, lastPage: number) => api.post(`/books/${bookId}/progress`, { lastPage });
api.getBookBookmarks = (bookId: string) => api.get(`/books/${bookId}/bookmarks`);
api.addBookBookmark = (bookId: string, pageNumber: number) => api.post(`/books/${bookId}/bookmarks`, { pageNumber });
api.deleteBookBookmark = (bookId: string, pageNumber: number) => api.delete(`/books/${bookId}/bookmarks/${pageNumber}`);
export default api;
