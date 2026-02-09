import { Link, Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ChefHat, Menu, ShoppingBag, Users, LogOut, CreditCard } from 'lucide-react';

export default function AdminLayout() {
  const navigate = useNavigate();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/admin/menu" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <ChefHat className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold">Ghar Ka Paratha</h1>
                <p className="text-xs text-gray-400">Admin Panel</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link
                to="/admin/menu"
                className="flex items-center gap-2 hover:text-amber-400 transition-colors"
              >
                <Menu className="w-5 h-5" />
                Menu
              </Link>
              <Link
                to="/admin/orders"
                className="flex items-center gap-2 hover:text-amber-400 transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                Orders
              </Link>
              <Link
                to="/admin/payments"
                className="flex items-center gap-2 hover:text-amber-400 transition-colors"
              >
                <CreditCard className="w-5 h-5" />
                Payments
              </Link>
              <Link
                to="/admin/principals"
                className="flex items-center gap-2 hover:text-amber-400 transition-colors"
              >
                <Users className="w-5 h-5" />
                Users
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={() => navigate({ to: '/' })}
                className="text-white hover:text-amber-400"
              >
                Customer View
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="w-6 h-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => navigate({ to: '/admin/menu' })}>
                    <Menu className="w-4 h-4 mr-2" />
                    Menu
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ to: '/admin/orders' })}>
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ to: '/admin/payments' })}>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Payments
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ to: '/admin/principals' })}>
                    <Users className="w-4 h-4 mr-2" />
                    Users
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                onClick={handleLogout}
                className="hidden md:flex text-white hover:text-red-400"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
