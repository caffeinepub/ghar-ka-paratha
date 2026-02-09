import { useState } from 'react';
import { useAssignCallerUserRole } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function AdminPrincipalsPage() {
  const assignRole = useAssignCallerUserRole();
  const [principal, setPrincipal] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!principal.trim()) {
      toast.error('Please enter a principal ID');
      return;
    }

    try {
      await assignRole.mutateAsync({ principal: principal.trim(), role });
      toast.success(`Role assigned successfully`);
      setPrincipal('');
      setRole('user');
    } catch (error) {
      toast.error('Failed to assign role');
      console.error(error);
    }
  };

  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">User Role Management</CardTitle>
          <CardDescription>
            Assign admin or user roles to principals. Only admins can access the admin dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
            <div className="space-y-2">
              <Label htmlFor="principal">Principal ID</Label>
              <Input
                id="principal"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                placeholder="Enter principal ID"
                className="font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={role} onValueChange={(value) => setRole(value as 'admin' | 'user')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={assignRole.isPending}>
              {assignRole.isPending ? 'Assigning...' : 'Assign Role'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
