import { useNavigate } from '@tanstack/react-router';
import { useGetWishlist, useRemoveFromWishlist, useAddToCart } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, ShoppingCart, Trash2, AlertCircle } from 'lucide-react';
import { formatPrice } from '../../utils/format';
import { getMenuItemImage } from '../../utils/images';
import { toast } from 'sonner';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { data: wishlist = [], isLoading, error, refetch } = useGetWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const addToCart = useAddToCart();

  const handleRemove = async (itemId: bigint) => {
    try {
      await removeFromWishlist.mutateAsync(itemId);
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    }
  };

  const handleAddToCart = async (item: typeof wishlist[0]) => {
    try {
      await addToCart.mutateAsync(item);
      toast.success('Added to cart');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold mb-2 text-amber-900">Unable to Load Wishlist</h2>
          <p className="text-muted-foreground mb-6">
            We couldn't load your wishlist. Please try again.
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              onClick={() => refetch()}
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
            >
              Retry
            </Button>
            <Button variant="outline" onClick={() => navigate({ to: '/' })}>
              Go to Menu
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading wishlist...</p>
        </div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="text-center py-12">
        <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-2xl font-bold mb-2">Your wishlist is empty</h2>
        <p className="text-muted-foreground mb-6">Add items you love to your wishlist</p>
        <Button onClick={() => navigate({ to: '/' })}>Browse Menu</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Heart className="w-8 h-8 text-red-500" />
        <h1 className="text-3xl font-bold text-amber-900">My Wishlist</h1>
      </div>

      <div className="space-y-4">
        {wishlist.map((item) => {
          const imageUrl = getMenuItemImage(item.menuItem);
          return (
            <Card key={Number(item.menuItem.id)} className="border-amber-200">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <img
                    src={imageUrl}
                    alt={item.menuItem.name}
                    className="w-24 h-24 rounded-lg object-cover"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-lg text-amber-900">{item.menuItem.name}</h3>
                      <p className="text-xl font-bold text-amber-700 mt-1">{formatPrice(item.menuItem.price)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                        onClick={() => handleAddToCart(item)}
                        disabled={!item.menuItem.available}
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Add to Cart
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemove(item.menuItem.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
