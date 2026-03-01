import { useGetDoctorProfile, useGetUserNotifications } from '../hooks/useQueries';
import { useRole } from '../hooks/useRole';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, ClipboardList, Bell, UserCircle, Activity, Dumbbell } from 'lucide-react';
import { useRouter } from '@tanstack/react-router';
import { ConsultationType } from '../backend';

const SESSION_KEY = 'medisync_mobile_session';

export default function ProviderDashboard() {
  const phoneNumber = sessionStorage.getItem(SESSION_KEY) ?? null;
  const { data: doctorProfile } = useGetDoctorProfile(phoneNumber);
  const { data: notifications = [] } = useGetUserNotifications();
  const { role } = useRole();
  const router = useRouter();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const consultationLabels: Record<string, string> = {
    [ConsultationType.clinic]: 'Clinic',
    [ConsultationType.online]: 'Online',
    [ConsultationType.home]: 'Home Visit',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Welcome, Dr. {doctorProfile?.name ?? 'Provider'} 👋
        </h1>
        <p className="text-muted-foreground">
          {role === 'physiotherapist' ? 'Physiotherapist Dashboard' : 'Doctor Dashboard'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer card-hover" onClick={() => router.navigate({ to: '/doctor-profile' })}>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <UserCircle className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold">My Profile</p>
              <p className="text-sm text-muted-foreground">
                {doctorProfile?.specialisation || 'Set up your profile'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer card-hover" onClick={() => router.navigate({ to: '/opd-workflow' })}>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <ClipboardList className="w-6 h-6 text-blue-700" />
            </div>
            <div>
              <p className="font-semibold">OPD Workflow</p>
              <p className="text-sm text-muted-foreground">Manage today's patients</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer card-hover" onClick={() => router.navigate({ to: '/opd-booking' })}>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-emerald-700" />
            </div>
            <div>
              <p className="font-semibold">Book Appointment</p>
              <p className="text-sm text-muted-foreground">Schedule a new visit</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Profile Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {doctorProfile ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Specialisation</span>
                  <span className="font-medium">{doctorProfile.specialisation}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Time Slots</span>
                  <span className="font-medium">{doctorProfile.timeSlots.length} configured</span>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Consultation Types</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {doctorProfile.availableConsultations.map((c) => (
                      <Badge key={String(c)} variant="secondary" className="text-xs">
                        {consultationLabels[String(c)] ?? String(c)}
                      </Badge>
                    ))}
                    {doctorProfile.availableConsultations.length === 0 && (
                      <span className="text-xs text-muted-foreground">None configured</span>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm mb-3">No provider profile found</p>
                <Button size="sm" onClick={() => router.navigate({ to: '/doctor-profile' })}>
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
              {unreadCount > 0 && <Badge className="ml-auto text-xs">{unreadCount} new</Badge>}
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

      {role === 'physiotherapist' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="cursor-pointer card-hover" onClick={() => router.navigate({ to: '/exercise-library' })}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-orange-700" />
              </div>
              <div>
                <p className="font-semibold">Exercise Library</p>
                <p className="text-sm text-muted-foreground">Manage exercise database</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer card-hover" onClick={() => router.navigate({ to: '/physio-plan' })}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Activity className="w-5 h-5 text-purple-700" />
              </div>
              <div>
                <p className="font-semibold">Physio Plans</p>
                <p className="text-sm text-muted-foreground">Create treatment plans</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
