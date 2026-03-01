import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useGetUserNotifications } from '../hooks/useQueries';
import { useRouter } from '@tanstack/react-router';

export default function NotificationBell() {
  const { data: notifications = [] } = useGetUserNotifications();
  const router = useRouter();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative text-sidebar-foreground hover:bg-sidebar-accent"
      onClick={() => router.navigate({ to: '/notifications' })}
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && (
        <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground">
          {unreadCount > 9 ? '9+' : unreadCount}
        </Badge>
      )}
    </Button>
  );
}
