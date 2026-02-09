import { Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Package, ShoppingBag, Users, LogOut, Home } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminLayout() {
  const navigate = useNavigate();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <LayoutDashboard className="w-6 h-6" />
              <div>
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <p className="text-xs text-gray-400">Ghar ka Paratha Management</p>
              </div>
              <Badge variant="destructive" className="ml-2">ADMIN</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/' })} className="text-white hover:bg-gray-800">
                <Home className="w-4 h-4 mr-2" />
                Customer View
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-white hover:bg-gray-800">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)]">
          <nav className="p-4 space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => navigate({ to: '/admin/menu' })}
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              Menu Management
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => navigate({ to: '/admin/orders' })}
            >
              <Package className="w-4 h-4 mr-2" />
              Orders
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => navigate({ to: '/admin/principals' })}
            >
              <Users className="w-4 h-4 mr-2" />
              User Roles
            </Button>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
