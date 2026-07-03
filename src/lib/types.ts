export type Role = "user" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  stock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  address: string;
  phone: string;
  customerName: string;
  status: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const CATEGORIES = [
  "Electronics",
  "Clothing",
  "Food",
  "Books",
  "Home",
] as const;

export type Category = (typeof CATEGORIES)[number];
