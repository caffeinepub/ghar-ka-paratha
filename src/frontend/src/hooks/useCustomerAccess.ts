import { useEffect, useState } from 'react';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';

/**
 * Hook that ensures the signed-in user has customer access (#user role).
 * The backend's ensureRoleUser function is idempotent and safe to call multiple times.
 * Returns a readiness flag that gates user-only queries.
 */
export function useCustomerAccess() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();
  const [isReady, setIsReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    // Only run setup if we have an authenticated identity and actor
    if (!identity || !actor || actorFetching) {
      setIsReady(false);
      return;
    }

    // If already ready, don't re-run
    if (isReady) return;

    const ensureAccess = async () => {
      setIsInitializing(true);
      try {
        // The backend's ensureRoleUser is called automatically in user-gated methods
        // We just need to verify the user has a role by checking their profile capability
        // This is a safe query that won't trap even for new users
        await actor.getCallerUserRole();
        setIsReady(true);
      } catch (error) {
        // If there's an error, we'll retry on next effect run
        console.error('Customer access setup error:', error);
        setIsReady(false);
      } finally {
        setIsInitializing(false);
      }
    };

    ensureAccess();
  }, [actor, actorFetching, identity, isReady]);

  return {
    isReady: isReady && !!actor && !actorFetching,
    isInitializing,
  };
}
