export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  avatar: string | null;
  phoneNumber?: string | null;
  emailVerified?: boolean;
  createdAt?: string;
  orders?: any[];
  [key: string]: unknown;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface Book {
  id: string;
  title: string;
  slug: string;
  author: string;
  description: string;
  price: number | string;
  coverUrl: string | null;
  coverUrl2?: string | null;
  coverUrl3?: string | null;
  pdfKey?: string;
  pdfUrl?: string;
  categoryId: string;
  status?: 'DRAFT' | 'PUBLISHED';
  language?: 'ENGLISH' | 'BENGALI' | 'HINDI';
  totalPages?: number;
  category?: { name: string; slug: string };
  createdAt?: string;
  [key: string]: unknown;
}

export interface OrderItem {
  id: string;
  bookId: string;
  book: Pick<Book, 'id' | 'title' | 'coverUrl' | 'author' | 'pdfKey' | 'pdfUrl' | 'language' | 'totalPages'>;
}

export interface Order {
  id: string;
  userId: string;
  amount: number | string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  createdAt: string;
  orderItems: OrderItem[];
  coupon?: { code: string; discount: number | string } | null;
  user?: { name: string; email: string };
  [key: string]: unknown;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number | string;
  expiryDate: string;
  active: boolean;
  [key: string]: unknown;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AnalyticsData {
  stats: {
    totalRevenue: number;
    totalUsers: number;
    totalBooks: number;
    totalOrders: number;
  };
  monthlyRevenue: { month: string; revenue: number; orders: number }[];
  topBooks: Pick<Book, 'id' | 'title' | 'author' | 'coverUrl'>[];
}

export interface Banner {
  id: string;
  name: string;
  imageUrl: string;
  buttonText: string | null;
  buttonLink: string | null;
  active: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}
