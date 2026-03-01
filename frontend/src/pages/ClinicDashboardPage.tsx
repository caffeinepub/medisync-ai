import { useGetUserNotifications } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, Users, Calendar, AlertCircle, Building2, CreditCard } from 'lucide-react';
import { useRouter } from '@tanstack/react-router';
import RoleGuard from '../components/RoleGuard';

const appointmentTrendData = Array.from({ length: 30 }, (_, i) => ({
  day: `Day ${i + 1}`,
  appointments: Math.floor(Math.random() * 20) + 5,
}));

const doctorUtilData = [
  { name: 'Dr. Priya', booked: 18, total: 24 },
  { name: 'Dr. Rajan', booked: 14, total: 20 },
  { name: 'Dr. Meena', booked: 22, total: 24 },
  { name: 'Dr. Kumar', booked: 10, total: 16 },
];

const patientGrowthData = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  patients: Math.floor(50 + i * 15 + Math.random() * 20),
}));

const appointmentTypeData = [
  { name: 'OPD', value: 60, color: '#0d9488' },
  { name: 'Home Visit', value: 25, color: '#10b981' },
  { name: 'Online', value: 15, color: '#6366f1' },
];

export default function ClinicDashboardPage() {
  const { data: notifications = [] } = useGetUserNotifications();
  const router = useRouter();

  const stats = [
    { label: 'Total Revenue', value: '₹2,45,800', change: '+12%', icon: CreditCard, color: 'text-primary' },
    { label: 'Total Patients', value: '1,284', change: '+8%', icon: Users, color: 'text-emerald-600' },
    { label: "Today's Appointments", value: '47', change: '+3', icon: Calendar, color: 'text-blue-600' },
    { label: 'No-Show Rate', value: '8.2%', change: '-1.2%', icon: AlertCircle, color: 'text-orange-600' },
  ];

  return (
    <RoleGuard allowedRoles={['clinicAdmin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Clinic Dashboard</h1>
            <p className="text-muted-foreground">Overview of your clinic performance</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => router.navigate({ to: '/branches' })}>
              <Building2 className="w-4 h-4 mr-2" />
              Branches
            </Button>
            <Button size="sm" onClick={() => router.navigate({ to: '/billing' })}>
              <CreditCard className="w-4 h-4 mr-2" />
              Billing
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="stat-card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-display font-bold mt-1">{stat.value}</p>
                    <Badge variant="secondary" className="mt-2 text-xs">
                      {stat.change} this month
                    </Badge>
                  </div>
                  <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appointment Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Appointment Trends (30 Days)
              </CardTitle>
              <CardDescription>Daily appointment bookings</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={appointmentTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={4} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="appointments" stroke="#0d9488" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Doctor Utilisation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Doctor Utilisation</CardTitle>
              <CardDescription>Booked vs available slots</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={doctorUtilData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={70} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#e5e7eb" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="booked" fill="#0d9488" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Patient Growth */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Patient Growth</CardTitle>
              <CardDescription>Cumulative new patient registrations</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={patientGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="patients" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Appointment Types */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Appointment Types</CardTitle>
              <CardDescription>Distribution by consultation type</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={appointmentTypeData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value">
                    {appointmentTypeData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {appointmentTypeData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm">{item.name}</span>
                    <span className="text-sm font-semibold ml-auto">{item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Notifications */}
        {notifications.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {notifications.slice(0, 3).map((n, i) => (
                  <div key={i} className={`p-3 rounded-lg text-sm flex items-start gap-3 ${n.read ? 'bg-muted/50' : 'bg-primary/5 border border-primary/20'}`}>
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.read ? 'bg-muted-foreground' : 'bg-primary'}`} />
                    <div>
                      <p>{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(Number(n.timestamp) / 1_000_000).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </RoleGuard>
  );
}
