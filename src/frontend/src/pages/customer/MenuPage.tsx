import { useState } from 'react';
import { useGetMenuItems } from '../../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, ShoppingCart } from 'lucide-react';
import MenuItemCard from '../../components/menu/MenuItemCard';
import { Category } from '../../backend';

export default function MenuPage() {
  const { data: menuItems = [], isLoading, error, refetch, isFetching } = useGetMenuItems();
  const [activeCategory, setActiveCategory] = useState<'all' | Category>('all');

  const filteredItems = activeCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  const parathaCount = menuItems.filter(item => item.category === Category.paratha).length;
  const rotiCount = menuItems.filter(item => item.category === Category.roti).length;

  // Error state with retry
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold mb-2 text-amber-900">Unable to Load Menu</h2>
          <p className="text-muted-foreground mb-6">
            We couldn't load the menu items. Please try again.
          </p>
          <Button
            onClick={() => refetch()}
            disabled={isFetching}
            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
          >
            {isFetching ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Retrying...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading menu...</p>
        </div>
      </div>
    );
  }

  // Empty state (no menu items at all)
  if (menuItems.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
            <ShoppingCart className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-amber-900">No Menu Items Available</h2>
          <p className="text-muted-foreground mb-6">
            Our menu is currently empty. Please check back later or contact us for more information.
          </p>
          <Button
            onClick={() => refetch()}
            disabled={isFetching}
            variant="outline"
            className="border-amber-600 text-amber-600 hover:bg-amber-50"
          >
            {isFetching ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden shadow-xl">
        <img 
          src="/assets/generated/ghar-ka-paratha-hero.dim_1600x900.png" 
          alt="Ghar ka Paratha" 
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center">
          <div className="container mx-auto px-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              Authentic Homemade Parathas
            </h1>
            <p className="text-xl text-white/90">
              Fresh, delicious, and made with love
            </p>
          </div>
        </div>
      </div>

      <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-amber-100">
          <TabsTrigger value="all" className="data-[state=active]:bg-white">
            All ({menuItems.length})
          </TabsTrigger>
          <TabsTrigger value={Category.paratha} className="data-[state=active]:bg-white">
            Parathas ({parathaCount})
          </TabsTrigger>
          <TabsTrigger value={Category.roti} className="data-[state=active]:bg-white">
            Rotis ({rotiCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeCategory} className="mt-6">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No items in this category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <MenuItemCard key={String(item.id)} item={item} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
