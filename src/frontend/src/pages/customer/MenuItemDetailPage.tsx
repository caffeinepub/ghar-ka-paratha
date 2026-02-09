import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetMenuItems, useAddToWishlist, useRemoveFromWishlist, useGetWishlist, useAddToCart } from '../../hooks/useQueries';
import { useCustomerAccess } from '../../hooks/useCustomerAccess';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Heart, ShoppingCart } from 'lucide-react';
import { formatPrice } from '../../utils/format';
import { getMenuItemImage } from '../../utils/images';
import { toast } from 'sonner';

export default function MenuItemDetailPage() {
  const navigate = useNavigate();
  const { itemId } = useParams({ from: '/customer/menu/$itemId' });
  const { data: menuItems = [] } = useGetMenuItems();
  const { data: wishlist = [], isLoading: wishlistLoading } = useGetWishlist();
  const { isReady: customerAccessReady } = useCustomerAccess();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const addToCart = useAddToCart();

  const item = menuItems.find((m) => String(m.id) === itemId);
  
  // Treat wishlist as empty until customer access is ready
  const isInWishlist = customerAccessReady && !wishlistLoading 
    ? wishlist.some((w) => String(w.menuItem.id) === itemId)
    : false;

  if (!item) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Item not found</p>
        <Button onClick={() => navigate({ to: '/' })}>Back to Menu</Button>
      </div>
    );
  }

  const imageUrl = getMenuItemImage(item);

  const handleWishlistToggle = async () => {
    try {
      if (isInWishlist) {
        await removeFromWishlist.mutateAsync(item.id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist.mutateAsync({ menuItem: item, quantity: BigInt(1) });
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const handleAddToCart = async () => {
    if (!item.available) return;
    
    try {
      await addToCart.mutateAsync({ menuItem: item, quantity: BigInt(1) });
      toast.success('Added to cart');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => navigate({ to: '/' })} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Menu
      </Button>

      <Card className="overflow-hidden border-amber-200">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="relative aspect-square bg-gray-100">
            <img 
              src={imageUrl} 
              alt={item.name} 
              className="w-full h-full object-cover"
            />
            {!item.available && (
              <Badge variant="destructive" className="absolute top-4 left-4">
                Out of Stock
              </Badge>
            )}
          </div>

          <CardContent className="p-6 flex flex-col">
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-amber-900 mb-2">{item.name}</h1>
                  <Badge variant="secondary" className="mb-4">
                    {item.category === 'paratha' ? 'Paratha' : 'Roti'}
                  </Badge>
                </div>
              </div>

              <p className="text-muted-foreground mb-6">{item.description}</p>

              <p className="text-3xl font-bold text-amber-700 mb-6">{formatPrice(item.price)}</p>
            </div>

            <div className="space-y-3">
              <Button
                className="w-full h-12 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                disabled={!item.available || addToCart.isPending}
                onClick={handleAddToCart}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {item.available ? 'Add to Cart' : 'Out of Stock'}
              </Button>

              <Button
                variant="outline"
                className="w-full h-12"
                onClick={handleWishlistToggle}
                disabled={!customerAccessReady || wishlistLoading}
              >
                <Heart className={`w-5 h-5 mr-2 ${isInWishlist ? 'fill-current text-red-500' : ''}`} />
                {isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
