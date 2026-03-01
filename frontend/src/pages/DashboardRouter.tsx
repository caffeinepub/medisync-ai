import { useRole } from '../hooks/useRole';
import ClinicDashboardPage from './ClinicDashboardPage';
import PatientDashboard from './PatientDashboard';
import ProviderDashboard from './ProviderDashboard';
import StaffDashboard from './StaffDashboard';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardRouter() {
  const { role, isLoading } = useRole();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (role === 'clinicAdmin') return <ClinicDashboardPage />;
  if (role === 'doctor' || role === 'physiotherapist') return <ProviderDashboard />;
  if (role === 'staff') return <StaffDashboard />;
  if (role === 'patient') return <PatientDashboard />;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <img src="/assets/generated/medisync-logo.dim_256x256.png" alt="MediSync AI" className="w-16 h-16" />
      <h2 className="text-xl font-display font-bold">Welcome to MediSync AI</h2>
      <p className="text-muted-foreground">Your profile is being set up...</p>
    </div>
  );
}
