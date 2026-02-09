import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MenuItem {
    id: bigint;
    name: string;
    description: string;
    available: boolean;
    imageUrl: string;
    category: Category;
    price: bigint;
}
export type Time = bigint;
export interface CartItem {
    menuItem: MenuItem;
    quantity: bigint;
}
export interface Order {
    id: bigint;
    status: OrderStatus;
    total: bigint;
    customer: Principal;
    timestamp: Time;
    items: Array<CartItem>;
}
export interface UserProfile {
    name: string;
}
export enum Category {
    roti = "roti",
    paratha = "paratha"
}
export enum OrderStatus {
    new_ = "new",
    cancelled = "cancelled",
    completed = "completed",
    accepted = "accepted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMenuItem(name: string, description: string, category: Category, price: bigint, available: boolean, imageUrl: string): Promise<bigint>;
    addToCart(item: CartItem): Promise<void>;
    addToWishlist(item: CartItem): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMenuItem(id: bigint): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItem>>;
    getMenuItems(): Promise<Array<MenuItem>>;
    getOrderById(orderId: bigint): Promise<Order | null>;
    getOrderHistory(): Promise<Array<Order>>;
    getOrderSummary(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWishlist(): Promise<Array<CartItem>>;
    initialize(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(): Promise<bigint>;
    removeFromCart(itemId: bigint): Promise<void>;
    removeFromWishlist(itemId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCartItem(menuItemId: bigint, quantity: bigint): Promise<void>;
    updateMenuItem(id: bigint, name: string, description: string, category: Category, price: bigint, available: boolean, imageUrl: string): Promise<void>;
    updateOrderStatus(orderId: bigint, status: OrderStatus): Promise<void>;
}
