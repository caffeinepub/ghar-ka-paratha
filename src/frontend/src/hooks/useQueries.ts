import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useCustomerAccess } from './useCustomerAccess';
import type { MenuItem, CartItem, Order, UserProfile, Category, OrderStatus, ShoppingItem, StripeConfiguration, PaymentReference, StripeSessionStatus } from '../backend';

// Menu Items (public, no auth required)
export function useGetMenuItems() {
  const { actor, isFetching } = useActor();

  return useQuery<MenuItem[]>({
    queryKey: ['menuItems'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMenuItems();
    },
    enabled: !!actor && !isFetching,
  });
}

// User Profile (requires user role)
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { isReady } = useCustomerAccess();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && isReady,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading || !isReady,
    isFetched: !!actor && isReady && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Admin Check
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// Wishlist (requires user role, resilient to auth failures)
export function useGetWishlist() {
  const { actor, isFetching } = useActor();
  const { isReady } = useCustomerAccess();

  return useQuery<CartItem[]>({
    queryKey: ['wishlist'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWishlist();
    },
    enabled: !!actor && !isFetching && isReady,
    retry: false,
    // Return empty array on error to prevent layout breaking
    placeholderData: [],
  });
}

export function useAddToWishlist() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (item: CartItem) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addToWishlist(item);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });
}

export function useRemoveFromWishlist() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeFromWishlist(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });
}

// Cart (requires user role, resilient to auth failures)
export function useGetCart() {
  const { actor, isFetching } = useActor();
  const { isReady } = useCustomerAccess();

  return useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCart();
    },
    enabled: !!actor && !isFetching && isReady,
    retry: false,
    // Return empty array on error to prevent layout breaking
    placeholderData: [],
  });
}

export function useAddToCart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (item: CartItem) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addToCart(item);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useUpdateCartItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ menuItemId, quantity }: { menuItemId: bigint; quantity: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateCartItem(menuItemId, quantity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useRemoveFromCart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeFromCart(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

// Orders (requires user role)
export function useGetOrderSummary() {
  const { actor, isFetching } = useActor();
  const { isReady } = useCustomerAccess();

  return useQuery<bigint>({
    queryKey: ['orderSummary'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getOrderSummary();
    },
    enabled: !!actor && !isFetching && isReady,
  });
}

export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (paymentReference: PaymentReference) => {
      if (!actor) throw new Error('Actor not available');
      return actor.placeOrder(paymentReference);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orderHistory'] });
      queryClient.invalidateQueries({ queryKey: ['orderSummary'] });
    },
  });
}

export function useGetOrderHistory() {
  const { actor, isFetching } = useActor();
  const { isReady } = useCustomerAccess();

  return useQuery<Order[]>({
    queryKey: ['orderHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOrderHistory();
    },
    enabled: !!actor && !isFetching && isReady,
  });
}

export function useGetOrderById(orderId: string) {
  const { actor, isFetching } = useActor();
  const { isReady } = useCustomerAccess();

  return useQuery<Order | null>({
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOrderById(BigInt(orderId));
    },
    enabled: !!actor && !isFetching && isReady && !!orderId,
  });
}

// Admin - Menu Management
export function useAddMenuItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      description,
      category,
      price,
      available,
      imageUrl,
    }: {
      name: string;
      description: string;
      category: Category;
      price: bigint;
      available: boolean;
      imageUrl: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addMenuItem(name, description, category, price, available, imageUrl);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      await queryClient.refetchQueries({ queryKey: ['menuItems'] });
    },
  });
}

export function useUpdateMenuItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      name,
      description,
      category,
      price,
      available,
      imageUrl,
    }: {
      id: bigint;
      name: string;
      description: string;
      category: Category;
      price: bigint;
      available: boolean;
      imageUrl: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateMenuItem(id, name, description, category, price, available, imageUrl);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      await queryClient.refetchQueries({ queryKey: ['menuItems'] });
    },
  });
}

export function useDeleteMenuItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteMenuItem(id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['menuItems'] });
      await queryClient.refetchQueries({ queryKey: ['menuItems'] });
    },
  });
}

// Admin - Orders
export function useGetAllOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['allOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: bigint; status: OrderStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateOrderStatus(orderId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      queryClient.invalidateQueries({ queryKey: ['order'] });
    },
  });
}

// Admin - Principals
export function useAssignCallerUserRole() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ principal, role }: { principal: string; role: 'admin' | 'user' }) => {
      if (!actor) throw new Error('Actor not available');
      const { Principal } = await import('@dfinity/principal');
      const principalObj = Principal.fromText(principal);
      const roleEnum = role === 'admin' ? { admin: null } : { user: null };
      return actor.assignCallerUserRole(principalObj, roleEnum as any);
    },
  });
}

// Stripe - Configuration
export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: StripeConfiguration) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setStripeConfiguration(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
    },
  });
}

// Stripe - Checkout
export type CheckoutSession = {
  id: string;
  url: string;
};

export function useCreateCheckoutSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (items: ShoppingItem[]): Promise<CheckoutSession> => {
      if (!actor) throw new Error('Actor not available');
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const successUrl = `${baseUrl}/#/payment-success`;
      const cancelUrl = `${baseUrl}/#/payment-failure`;
      const result = await actor.createCheckoutSession(items, successUrl, cancelUrl);
      const session = JSON.parse(result) as CheckoutSession;
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }
      return session;
    },
  });
}

export function useGetStripeSessionStatus(sessionId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<StripeSessionStatus>({
    queryKey: ['stripeSessionStatus', sessionId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getStripeSessionStatus(sessionId);
    },
    enabled: !!actor && !isFetching && !!sessionId,
    retry: 3,
    retryDelay: 1000,
  });
}
