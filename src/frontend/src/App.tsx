import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useActor } from './hooks/useActor';
import LoginGate from './components/auth/LoginGate';
import ProfileSetupDialog from './components/auth/ProfileSetupDialog';
import CustomerLayout from './components/layouts/CustomerLayout';
import AdminLayout from './components/layouts/AdminLayout';
import AdminRouteGuard from './components/auth/AdminRouteGuard';
import MenuPage from './pages/customer/MenuPage';
import MenuItemDetailPage from './pages/customer/MenuItemDetailPage';
import WishlistPage from './pages/customer/WishlistPage';
import CartPage from './pages/customer/CartPage';
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import OrderDetailPage from './pages/customer/OrderDetailPage';
import AdminMenuPage from './pages/admin/AdminMenuPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminOrderDetailPage from './pages/admin/AdminOrderDetailPage';
import AdminPrincipalsPage from './pages/admin/AdminPrincipalsPage';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

function RootComponent() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return <LoginGate />;
  }

  if (!actor) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ProfileSetupDialog />
      <Outlet />
    </>
  );
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const customerRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'customer',
  component: CustomerLayout,
});

const menuRoute = createRoute({
  getParentRoute: () => customerRoute,
  path: '/',
  component: MenuPage,
});

const menuItemDetailRoute = createRoute({
  getParentRoute: () => customerRoute,
  path: '/item/$itemId',
  component: MenuItemDetailPage,
});

const wishlistRoute = createRoute({
  getParentRoute: () => customerRoute,
  path: '/wishlist',
  component: WishlistPage,
});

const cartRoute = createRoute({
  getParentRoute: () => customerRoute,
  path: '/cart',
  component: CartPage,
});

const orderHistoryRoute = createRoute({
  getParentRoute: () => customerRoute,
  path: '/orders',
  component: OrderHistoryPage,
});

const orderDetailRoute = createRoute({
  getParentRoute: () => customerRoute,
  path: '/orders/$orderId',
  component: OrderDetailPage,
});

function AdminRouteComponent() {
  return (
    <AdminRouteGuard>
      <AdminLayout />
    </AdminRouteGuard>
  );
}

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'admin',
  component: AdminRouteComponent,
});

const adminMenuRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/admin/menu',
  component: AdminMenuPage,
});

const adminOrdersRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/admin/orders',
  component: AdminOrdersPage,
});

const adminOrderDetailRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/admin/orders/$orderId',
  component: AdminOrderDetailPage,
});

const adminPrincipalsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: '/admin/principals',
  component: AdminPrincipalsPage,
});

const routeTree = rootRoute.addChildren([
  customerRoute.addChildren([
    menuRoute,
    menuItemDetailRoute,
    wishlistRoute,
    cartRoute,
    orderHistoryRoute,
    orderDetailRoute,
  ]),
  adminRoute.addChildren([adminMenuRoute, adminOrdersRoute, adminOrderDetailRoute, adminPrincipalsRoute]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
