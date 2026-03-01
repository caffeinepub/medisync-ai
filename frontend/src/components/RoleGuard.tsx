import type { ReactNode } from 'react';
import { useRole } from '../hooks/useRole';
import type { AppRole } from '../types/roles';
import AccessDeniedScreen from './AccessDeniedScreen';
import { Skeleton } from '@/components/ui/skeleton';

interface RoleGuardProps {
  allowedRoles: AppRole[];
  children: ReactNode;
}

export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { role, isLoading, isFetched } = useRole();

  if (isLoading || !isFetched) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!allowedRoles.includes(role)) {
    return <AccessDeniedScreen />;
  }

  return <>{children}</>;
}
