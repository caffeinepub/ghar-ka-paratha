import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart } from 'lucide-react';
import { useGetWishlist, useAddToWishlist, useRemoveFromWishlist, useAddToCart } from '../../hooks/useQueries';
import { MenuItem } from '../../backend';
import { formatPrice } from '../../utils/format';
import { getMenuItemImage } from '../../utils/images';
import { toast } from 'sonner';

export default function MenuItemCard({ item }: { item: MenuItem }) {
  const navigate = useNavigate();
  const { data: wishlist = [] } = useGetWishlist();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const addToCart = useAddToCart();

  const isInWishlist = wishlist.some((w) => w.menuItem.id === item.id);
  const imageUrl = getMenuItemImage(item);

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.available) return;
    
    try {
      await addToCart.mutateAsync({ menuItem: item, quantity: BigInt(1) });
      toast.success('Added to cart');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group border-amber-200"
      onClick={() => navigate({ to: '/item/$itemId', params: { itemId: String(item.id) } })}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img 
          src={imageUrl} 
          alt={item.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-2 right-2 bg-white/90 hover:bg-white ${isInWishlist ? 'text-red-500' : ''}`}
          onClick={handleWishlistToggle}
        >
          <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
        </Button>
        {!item.available && (
          <Badge variant="destructive" className="absolute top-2 left-2">
            Out of Stock
          </Badge>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg text-amber-900 mb-1">{item.name}</h3>
        {item.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{item.description}</p>
        )}
        <p className="text-xl font-bold text-amber-700">{formatPrice(item.price)}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button 
          className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
          disabled={!item.available || addToCart.isPending}
          onClick={handleAddToCart}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {item.available ? 'Add to Cart' : 'Out of Stock'}
        </Button>
      </CardFooter>
    </Card>
  );
}
