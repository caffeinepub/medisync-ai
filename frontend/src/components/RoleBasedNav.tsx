import { useRouter } from '@tanstack/react-router';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Calendar,
  Home,
  Video,
  Users,
  UserCircle,
  CreditCard,
  Bell,
  Dumbbell,
  FileText,
  Building2,
  ClipboardList,
  BedDouble,
  ListOrdered,
  Activity,
} from 'lucide-react';
import { useRole } from '../hooks/useRole';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function RoleBasedNav() {
  const { role } = useRole();
  const router = useRouter();
  const currentPath = router.state.location.pathname;

  const getNavItems = (): { group: string; items: NavItem[] }[] => {
    const groups: { group: string; items: NavItem[] }[] = [];

    if (role === 'clinicAdmin') {
      groups.push({
        group: 'Overview',
        items: [
          { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
          { label: 'Branches', path: '/branches', icon: Building2 },
        ],
      });
      groups.push({
        group: 'Management',
        items: [
          { label: 'OPD Booking', path: '/opd-booking', icon: Calendar },
          { label: 'IPD Admission', path: '/ipd', icon: BedDouble },
          { label: 'Queue Display', path: '/queue', icon: ListOrdered },
          { label: 'Billing', path: '/billing', icon: CreditCard },
        ],
      });
      groups.push({
        group: 'Records',
        items: [
          { label: 'Patient Profiles', path: '/patient-profile', icon: Users },
          { label: 'Notifications', path: '/notifications', icon: Bell },
        ],
      });
    } else if (role === 'doctor') {
      groups.push({
        group: 'My Practice',
        items: [
          { label: 'My Profile', path: '/doctor-profile', icon: UserCircle },
          { label: 'OPD Workflow', path: '/opd-workflow', icon: ClipboardList },
          { label: 'Queue', path: '/queue', icon: ListOrdered },
        ],
      });
      groups.push({
        group: 'Appointments',
        items: [
          { label: 'Book Appointment', path: '/opd-booking', icon: Calendar },
          { label: 'Online Consultation', path: '/online-consultation', icon: Video },
        ],
      });
      groups.push({
        group: 'Records',
        items: [
          { label: 'Patient EMR', path: '/emr', icon: FileText },
          { label: 'Notifications', path: '/notifications', icon: Bell },
        ],
      });
    } else if (role === 'physiotherapist') {
      groups.push({
        group: 'My Practice',
        items: [
          { label: 'My Profile', path: '/doctor-profile', icon: UserCircle },
          { label: 'Physio Plans', path: '/physio-plan', icon: Activity },
          { label: 'Exercise Library', path: '/exercise-library', icon: Dumbbell },
        ],
      });
      groups.push({
        group: 'Appointments',
        items: [
          { label: 'Book Appointment', path: '/opd-booking', icon: Calendar },
          { label: 'Home Visit', path: '/home-visit', icon: Home },
        ],
      });
      groups.push({
        group: 'Records',
        items: [
          { label: 'Patient EMR', path: '/emr', icon: FileText },
          { label: 'Notifications', path: '/notifications', icon: Bell },
        ],
      });
    } else if (role === 'staff') {
      groups.push({
        group: 'Operations',
        items: [
          { label: 'Queue Display', path: '/queue', icon: ListOrdered },
          { label: 'OPD Workflow', path: '/opd-workflow', icon: ClipboardList },
          { label: 'IPD Admission', path: '/ipd', icon: BedDouble },
        ],
      });
      groups.push({
        group: 'Booking',
        items: [
          { label: 'Book Appointment', path: '/opd-booking', icon: Calendar },
          { label: 'Home Visit', path: '/home-visit', icon: Home },
        ],
      });
      groups.push({
        group: 'Records',
        items: [
          { label: 'Patient Profiles', path: '/patient-profile', icon: Users },
          { label: 'Notifications', path: '/notifications', icon: Bell },
        ],
      });
    } else if (role === 'patient') {
      groups.push({
        group: 'My Health',
        items: [
          { label: 'My Profile', path: '/patient-profile', icon: UserCircle },
          { label: 'My Records (EMR)', path: '/emr', icon: FileText },
          { label: 'My Exercises', path: '/my-exercises', icon: Dumbbell },
        ],
      });
      groups.push({
        group: 'Book',
        items: [
          { label: 'OPD Appointment', path: '/opd-booking', icon: Calendar },
          { label: 'Home Visit', path: '/home-visit', icon: Home },
          { label: 'Online Consultation', path: '/online-consultation', icon: Video },
        ],
      });
      groups.push({
        group: 'Other',
        items: [{ label: 'Notifications', path: '/notifications', icon: Bell }],
      });
    }

    return groups;
  };

  const navGroups = getNavItems();

  return (
    <>
      {navGroups.map((group) => (
        <SidebarGroup key={group.group}>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider">
            {group.group}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => router.navigate({ to: item.path })}
                      className="cursor-pointer"
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}
