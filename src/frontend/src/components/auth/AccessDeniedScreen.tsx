import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Info } from 'lucide-react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import PrincipalIdCopyField from './PrincipalIdCopyField';

export default function AccessDeniedScreen() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();

  const isAuthenticated = !!identity;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 to-orange-50">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl">Admin Access Required</CardTitle>
          <CardDescription>
            You don't have permission to access the admin area.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isAuthenticated && (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                  <div className="space-y-2 text-sm text-blue-900">
                    <p className="font-semibold">How Admin Access Works</p>
                    <p>
                      Admin access is granted based on your <strong>Principal ID</strong> from Internet Identity, 
                      not by email address. Gmail addresses are not used for permissions in this system.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">To Request Admin Access:</h3>
                <ol className="list-decimal list-inside space-y-3 text-sm text-muted-foreground ml-2">
                  <li>Copy your Principal ID below</li>
                  <li>Contact an existing admin of this application</li>
                  <li>Share your Principal ID with them</li>
                  <li>The admin will grant you admin permissions using your Principal ID</li>
                  <li>Once granted, refresh this page to access the admin area</li>
                </ol>
              </div>

              <PrincipalIdCopyField />

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-900">
                  <strong>Note:</strong> If you're trying to use the email <strong>anu97dobhal@gmail.com</strong>, 
                  please sign in with Internet Identity first, then share your Principal ID with an existing admin 
                  to receive admin permissions.
                </p>
              </div>
            </>
          )}

          <Button onClick={() => navigate({ to: '/' })} className="w-full">
            Return to Menu
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
