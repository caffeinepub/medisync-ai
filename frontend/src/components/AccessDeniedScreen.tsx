import { ShieldX, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from '@tanstack/react-router';

export default function AccessDeniedScreen() {
  const router = useRouter();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 p-8">
      <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
        <ShieldX className="w-10 h-10 text-destructive" />
      </div>
      <div className="text-center">
        <h2 className="text-2xl font-display font-bold text-foreground mb-2">Access Denied</h2>
        <p className="text-muted-foreground max-w-md">
          You don't have permission to access this page. Please contact your clinic administrator if you believe this is an error.
        </p>
      </div>
      <Button variant="outline" onClick={() => router.history.back()} className="gap-2">
        <ArrowLeft className="w-4 h-4" />
        Go Back
      </Button>
    </div>
  );
}
