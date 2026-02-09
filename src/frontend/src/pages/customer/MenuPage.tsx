import { useState } from 'react';
import { useGetMenuItems } from '../../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MenuItemCard from '../../components/menu/MenuItemCard';
import { Category } from '../../backend';

export default function MenuPage() {
  const { data: menuItems = [], isLoading } = useGetMenuItems();
  const [activeCategory, setActiveCategory] = useState<'all' | Category>('all');

  const filteredItems = activeCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  const parathaCount = menuItems.filter(item => item.category === Category.paratha).length;
  const rotiCount = menuItems.filter(item => item.category === Category.roti).length;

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

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden shadow-xl">
        <img 
          src="/assets/generated/ghar-ka-paratha-hero.dim_1600x900.png" 
          alt="Ghar ka Paratha" 
          className="w-full h-48 sm:h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-end">
          <div className="p-6 text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-2">Fresh Homemade Parathas</h2>
            <p className="text-lg opacity-90">Authentic taste, delivered to your doorstep</p>
          </div>
        </div>
      </div>

      <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-12 bg-white border border-amber-200">
          <TabsTrigger value="all" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            All ({menuItems.length})
          </TabsTrigger>
          <TabsTrigger value={Category.paratha} className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            Parathas ({parathaCount})
          </TabsTrigger>
          <TabsTrigger value={Category.roti} className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            Rotis ({rotiCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeCategory} className="mt-6">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No items in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item) => (
                <MenuItemCard key={Number(item.id)} item={item} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
