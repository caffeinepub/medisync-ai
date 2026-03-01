import { useGetUserNotifications } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Home, ListOrdered, ClipboardList, BedDouble, Users, Bell } from 'lucide-react';
import { useRouter } from '@tanstack/react-router';

export default function StaffDashboard() {
  const { data: notifications = [] } = useGetUserNotifications();
  const router = useRouter();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickActions = [
    { label: 'Queue Display', icon: ListOrdered, path: '/queue', color: 'bg-primary/10 text-primary' },
    { label: 'OPD Workflow', icon: ClipboardList, path: '/opd-workflow', color: 'bg-blue-100 text-blue-700' },
    { label: 'Book Appointment', icon: Calendar, path: '/opd-booking', color: 'bg-emerald-100 text-emerald-700' },
    { label: 'Home Visit', icon: Home, path: '/home-visit', color: 'bg-orange-100 text-orange-700' },
    { label: 'IPD Admission', icon: BedDouble, path: '/ipd', color: 'bg-purple-100 text-purple-700' },
    { label: 'Patient Profiles', icon: Users, path: '/patient-profile', color: 'bg-pink-100 text-pink-700' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Staff Dashboard</h1>
        <p className="text-muted-foreground">Manage appointments, patients, and clinic operations</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Card
              key={action.label}
              className="cursor-pointer card-hover"
              onClick={() => router.navigate({ to: action.path })}
            >
              <CardContent className="p-5 flex flex-col items-center gap-3 text-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-medium text-sm">{action.label}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            Recent Notifications
            {unreadCount > 0 && <Badge className="ml-auto text-xs">{unreadCount} new</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">No notifications</p>
          ) : (
            <div className="space-y-2">
              {notifications.slice(0, 4).map((n, i) => (
                <div key={i} className={`p-3 rounded-lg text-sm ${n.read ? 'bg-muted/50' : 'bg-primary/5 border border-primary/20'}`}>
                  <p className="font-medium">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(Number(n.timestamp) / 1_000_000).toLocaleDateString()}
                  </p>
                </div>
              ))}
              <Button variant="ghost" size="sm" className="w-full" onClick={() => router.navigate({ to: '/notifications' })}>
                View All
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
