import { useGetPatientProfile, useGetUserNotifications } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Home, Video, Bell, FileText, Dumbbell, User } from 'lucide-react';
import { useRouter } from '@tanstack/react-router';

const SESSION_KEY = 'medisync_mobile_session';

export default function PatientDashboard() {
  const phoneNumber = sessionStorage.getItem(SESSION_KEY) ?? null;
  const { data: patientProfile } = useGetPatientProfile(phoneNumber);
  const { data: notifications = [] } = useGetUserNotifications();
  const router = useRouter();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickActions = [
    { label: 'Book OPD', icon: Calendar, path: '/opd-booking', color: 'bg-primary/10 text-primary' },
    { label: 'Home Visit', icon: Home, path: '/home-visit', color: 'bg-emerald-100 text-emerald-700' },
    { label: 'Online Consult', icon: Video, path: '/online-consultation', color: 'bg-blue-100 text-blue-700' },
    { label: 'My Exercises', icon: Dumbbell, path: '/my-exercises', color: 'bg-orange-100 text-orange-700' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Hello, {patientProfile?.name ?? 'Patient'} 👋
        </h1>
        <p className="text-muted-foreground">Manage your health appointments and records</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              My Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {patientProfile ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{patientProfile.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium text-right max-w-[60%] truncate">{patientProfile.address || 'Not set'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Chronic Diseases</span>
                  <span className="font-medium">{patientProfile.chronicDiseases || 'None'}</span>
                </div>
                <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => router.navigate({ to: '/patient-profile' })}>
                  View Full Profile
                </Button>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm mb-3">No patient profile found</p>
                <Button size="sm" onClick={() => router.navigate({ to: '/patient-profile' })}>
                  Create Profile
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              Notifications
              {unreadCount > 0 && (
                <Badge className="ml-auto text-xs">{unreadCount} new</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {notifications.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No notifications</p>
            ) : (
              <div className="space-y-2">
                {notifications.slice(0, 3).map((n, i) => (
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

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="cursor-pointer card-hover" onClick={() => router.navigate({ to: '/emr' })}>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold">My Health Records</p>
              <p className="text-sm text-muted-foreground">View your complete EMR timeline</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer card-hover" onClick={() => router.navigate({ to: '/my-exercises' })}>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <p className="font-semibold">Exercise Plan</p>
              <p className="text-sm text-muted-foreground">View your assigned exercises</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
