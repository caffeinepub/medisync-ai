import { useState } from 'react';
import { useGetUserNotifications, useMarkNotificationAsRead } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, CheckCheck, Clock, Calendar, Pill } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

function getNotificationIcon(message: string) {
  if (message.toLowerCase().includes('appointment')) return Calendar;
  if (message.toLowerCase().includes('medication') || message.toLowerCase().includes('pill')) return Pill;
  return Bell;
}

export default function NotificationInboxPage() {
  const { data: notifications = [], isLoading } = useGetUserNotifications();
  const { mutate: markRead, isPending } = useMarkNotificationAsRead();
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = (index: number) => {
    markRead(BigInt(index), {
      onSuccess: () => toast.success('Marked as read'),
      onError: () => toast.error('Failed to mark as read'),
    });
  };

  const handleMarkAllRead = () => {
    notifications.forEach((n, i) => {
      if (!n.read) markRead(BigInt(i));
    });
    toast.success('All notifications marked as read');
  };

  return (
    <RoleGuard allowedRoles={['patient', 'doctor', 'physiotherapist', 'staff', 'clinicAdmin']}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Bell className="w-6 h-6 text-primary" />
              Notifications
            </h1>
            <p className="text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={isPending}>
              <CheckCheck className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(['all', 'unread', 'read'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {f}
              {f === 'unread' && unreadCount > 0 && (
                <span className="ml-1.5 bg-white/20 text-xs px-1.5 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Loading notifications...</CardContent></Card>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No {filter !== 'all' ? filter : ''} notifications</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((notification, i) => {
              const Icon = getNotificationIcon(notification.message);
              const originalIndex = notifications.indexOf(notification);
              return (
                <Card
                  key={i}
                  className={`transition-all ${!notification.read ? 'border-primary/30 bg-primary/5' : ''}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                        notification.read ? 'bg-muted' : 'bg-primary/10'
                      }`}>
                        <Icon className={`w-4 h-4 ${notification.read ? 'text-muted-foreground' : 'text-primary'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${notification.read ? 'text-foreground' : 'font-medium text-foreground'}`}>
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {new Date(Number(notification.timestamp) / 1_000_000).toLocaleString()}
                          </span>
                          {!notification.read && (
                            <Badge className="text-xs bg-primary/10 text-primary border-0 ml-1">New</Badge>
                          )}
                        </div>
                      </div>
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-shrink-0 text-xs"
                          onClick={() => handleMarkRead(originalIndex)}
                          disabled={isPending}
                        >
                          Mark Read
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
