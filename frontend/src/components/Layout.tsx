import type { ReactNode } from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import AppSidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Separator } from '@/components/ui/separator';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { data: userProfile } = useGetCallerUserProfile();

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center gap-3 border-b bg-card px-4 sticky top-0 z-10">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-5" />
          <div className="flex-1" />
          <NotificationBell />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="hidden sm:inline">
              {userProfile?.name ?? ''}
            </span>
          </div>
        </header>
        <main className="flex-1 p-6 animate-fade-in">
          {children}
        </main>
        <footer className="border-t bg-card px-6 py-4 text-center text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} MediSync AI. Built with </span>
          <span className="text-red-500">♥</span>
          <span> using </span>
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'medisync-ai')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}
