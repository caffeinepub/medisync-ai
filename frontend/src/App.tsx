import { useState, useEffect } from 'react';
import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { useGetCallerUserProfile } from './hooks/useQueries';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import ProfileSetupModal from './components/ProfileSetupModal';
import DashboardRouter from './pages/DashboardRouter';
import OPDBookingPage from './pages/OPDBookingPage';
import HomeVisitBookingPage from './pages/HomeVisitBookingPage';
import OnlineConsultationBookingPage from './pages/OnlineConsultationBookingPage';
import PatientProfilePage from './pages/PatientProfilePage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import BillingPage from './pages/BillingPage';
import ClinicDashboardPage from './pages/ClinicDashboardPage';
import NotificationInboxPage from './pages/NotificationInboxPage';
import ExerciseLibraryPage from './pages/ExerciseLibraryPage';
import PatientExercisesPage from './pages/PatientExercisesPage';
import EMRPage from './pages/EMRPage';
import BranchManagementPage from './pages/BranchManagementPage';
import OPDWorkflowPage from './pages/OPDWorkflowPage';
import IPDAdmissionPage from './pages/IPDAdmissionPage';
import QueueDisplayPage from './pages/QueueDisplayPage';
import PhysiotherapyPlanPage from './pages/PhysiotherapyPlanPage';
import AccessDeniedScreen from './components/AccessDeniedScreen';

function AppShell() {
  const [mobileSession, setMobileSession] = useState<string | null>(() =>
    sessionStorage.getItem('medisync_mobile_session')
  );

  // Keep session state in sync if sessionStorage changes (e.g. after login navigation)
  useEffect(() => {
    const session = sessionStorage.getItem('medisync_mobile_session');
    setMobileSession(session);
  }, []);

  const isAuthenticated = !!mobileSession;

  // Profile query is localStorage-based and synchronous — isFetched will be true immediately
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  // Only show the profile setup modal when:
  // 1. User is authenticated (has a phone session)
  // 2. The profile query has fully resolved (not loading, isFetched is true)
  // 3. No profile was found in localStorage for this phone number
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Show a neutral loading state while the profile check is in progress
  if (isAuthenticated && (profileLoading || !isFetched)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading your profile…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {showProfileSetup && <ProfileSetupModal />}
      <Layout>
        <Outlet />
      </Layout>
    </>
  );
}

const rootRoute = createRootRoute({ component: AppShell });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardRouter,
});

const opdBookingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/opd-booking',
  component: OPDBookingPage,
});

const homeVisitRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/home-visit',
  component: HomeVisitBookingPage,
});

const onlineConsultRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/online-consultation',
  component: OnlineConsultationBookingPage,
});

const patientProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/patient-profile',
  component: PatientProfilePage,
});

const doctorProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/doctor-profile',
  component: DoctorProfilePage,
});

const billingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/billing',
  component: BillingPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: ClinicDashboardPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notifications',
  component: NotificationInboxPage,
});

const exerciseLibraryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/exercise-library',
  component: ExerciseLibraryPage,
});

const patientExercisesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/my-exercises',
  component: PatientExercisesPage,
});

const emrRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/emr',
  component: EMRPage,
});

const branchManagementRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/branches',
  component: BranchManagementPage,
});

const opdWorkflowRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/opd-workflow',
  component: OPDWorkflowPage,
});

const ipdAdmissionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ipd',
  component: IPDAdmissionPage,
});

const queueRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/queue',
  component: QueueDisplayPage,
});

const physioRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/physio-plan',
  component: PhysiotherapyPlanPage,
});

const accessDeniedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/access-denied',
  component: AccessDeniedScreen,
});

const router = createRouter({
  routeTree: rootRoute.addChildren([
    indexRoute,
    opdBookingRoute,
    homeVisitRoute,
    onlineConsultRoute,
    patientProfileRoute,
    doctorProfileRoute,
    billingRoute,
    dashboardRoute,
    notificationsRoute,
    exerciseLibraryRoute,
    patientExercisesRoute,
    emrRoute,
    branchManagementRoute,
    opdWorkflowRoute,
    ipdAdmissionRoute,
    queueRoute,
    physioRoute,
    accessDeniedRoute,
  ]),
});

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}
