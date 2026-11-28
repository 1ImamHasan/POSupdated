import { useAuth } from '@/context/AuthContext';

export default function usePermission() {
  const { user } = useAuth();

  return {
    can: () => true,
    canAll: () => true,
    canAny: () => true,
    role: user?.role,
  };
}
