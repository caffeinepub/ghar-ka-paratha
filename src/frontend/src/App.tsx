import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet, createHashHistory } from '@tanstack/react-router';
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
import PaymentSuccessPage from './pages/customer/PaymentSuccessPage';
import PaymentFailurePage from './pages/customer/PaymentFailurePage';
import AdminMenuPage from './pages/admin/AdminMenuPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminOrderDetailPage from './pages/admin/AdminOrderDetailPage';
import AdminPrincipalsPage from './pages/admin/AdminPrincipalsPage';
import PaymentSetupPage from './pages/admin/PaymentSetupPage';
import GlobalErrorBoundary from './components/error/GlobalErrorBoundary';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

function RootComponent() {
  const { identity } = useInternetIdentity();
  const { isFetching } = useActor();

  if (!identity) {
    return <LoginGate />;
  }

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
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

const customerLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'customer',
  component: CustomerLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/',
  component: MenuPage,
});

const menuItemRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/menu/$itemId',
  component: MenuItemDetailPage,
});

const wishlistRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/wishlist',
  component: WishlistPage,
});

const cartRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/cart',
  component: CartPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/orders',
  component: OrderHistoryPage,
});

const orderDetailRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/orders/$orderId',
  component: OrderDetailPage,
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/payment-success',
  component: PaymentSuccessPage,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => customerLayoutRoute,
  path: '/payment-failure',
  component: PaymentFailurePage,
});

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'admin',
  component: () => (
    <AdminRouteGuard>
      <AdminLayout />
    </AdminRouteGuard>
  ),
});

const adminMenuRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/menu',
  component: AdminMenuPage,
});

const adminOrdersRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/orders',
  component: AdminOrdersPage,
});

const adminOrderDetailRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/orders/$orderId',
  component: AdminOrderDetailPage,
});

const adminPrincipalsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/principals',
  component: AdminPrincipalsPage,
});

const adminPaymentsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/payments',
  component: PaymentSetupPage,
});

const routeTree = rootRoute.addChildren([
  customerLayoutRoute.addChildren([
    indexRoute,
    menuItemRoute,
    wishlistRoute,
    cartRoute,
    ordersRoute,
    orderDetailRoute,
    paymentSuccessRoute,
    paymentFailureRoute,
  ]),
  adminLayoutRoute.addChildren([
    adminMenuRoute,
    adminOrdersRoute,
    adminOrderDetailRoute,
    adminPrincipalsRoute,
    adminPaymentsRoute,
  ]),
]);

const hashHistory = createHashHistory();

const router = createRouter({
  routeTree,
  history: hashHistory,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <GlobalErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <RouterProvider router={router} />
        <Toaster />
      </ThemeProvider>
    </GlobalErrorBoundary>
  );
}
