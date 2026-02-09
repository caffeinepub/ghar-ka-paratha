import { useState, useEffect } from 'react';
import { useAddMenuItem, useUpdateMenuItem } from '../../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import type { MenuItem, Category } from '../../backend';
import { Category as CategoryEnum } from '../../backend';
import { getSeededMenuImages } from '../../utils/seededMenu';

interface MenuItemFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: MenuItem | null;
}

export default function MenuItemFormDialog({ open, onOpenChange, item }: MenuItemFormDialogProps) {
  const addMenuItem = useAddMenuItem();
  const updateMenuItem = useUpdateMenuItem();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: CategoryEnum.paratha as Category,
    price: '',
    available: true,
    imageUrl: '',
  });

  const seededImages = getSeededMenuImages();

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        description: item.description,
        category: item.category,
        price: String(item.price),
        available: item.available,
        imageUrl: item.imageUrl,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        category: CategoryEnum.paratha,
        price: '',
        available: true,
        imageUrl: '',
      });
    }
  }, [item, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.price) {
      toast.error('Please fill in all required fields');
      return;
    }

    const price = BigInt(Math.round(parseFloat(formData.price)));

    try {
      if (item) {
        await updateMenuItem.mutateAsync({
          id: item.id,
          name: formData.name.trim(),
          description: formData.description.trim(),
          category: formData.category,
          price,
          available: formData.available,
          imageUrl: formData.imageUrl,
        });
        toast.success('Menu item updated successfully');
      } else {
        await addMenuItem.mutateAsync({
          name: formData.name.trim(),
          description: formData.description.trim(),
          category: formData.category,
          price,
          available: formData.available,
          imageUrl: formData.imageUrl,
        });
        toast.success('Menu item added successfully');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(item ? 'Failed to update menu item' : 'Failed to add menu item');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{item ? 'Edit Menu Item' : 'Add Menu Item'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Aloo Paratha"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the item"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value as Category })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CategoryEnum.paratha}>Paratha</SelectItem>
                <SelectItem value={CategoryEnum.roti}>Roti</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price (₹) *</Label>
            <Input
              id="price"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="e.g., 120"
              min="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image Reference</Label>
            <Select
              value={formData.imageUrl}
              onValueChange={(value) => setFormData({ ...formData, imageUrl: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an image" />
              </SelectTrigger>
              <SelectContent>
                {seededImages.map((img) => (
                  <SelectItem key={img.value} value={img.value}>
                    {img.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              id="imageUrl"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="Or enter custom image path"
              className="mt-2"
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="available">Available</Label>
            <Switch
              id="available"
              checked={formData.available}
              onCheckedChange={(checked) => setFormData({ ...formData, available: checked })}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addMenuItem.isPending || updateMenuItem.isPending}>
              {addMenuItem.isPending || updateMenuItem.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
