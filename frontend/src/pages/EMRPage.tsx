import { useGetPatientProfile } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Activity, Pill, BedDouble, Stethoscope, FlaskConical } from 'lucide-react';
import RoleGuard from '../components/RoleGuard';

const SESSION_KEY = 'medisync_mobile_session';

interface TimelineEntry {
  date: string;
  type: 'opd' | 'ipd' | 'prescription' | 'lab' | 'vitals' | 'discharge';
  title: string;
  summary: string;
  doctor?: string;
}

const MOCK_TIMELINE: TimelineEntry[] = [
  { date: '2026-02-28', type: 'opd', title: 'OPD Visit', summary: 'Complaint: Lower back pain. Diagnosis: Lumbar strain. Prescribed physiotherapy.', doctor: 'Dr. Priya Sharma' },
  { date: '2026-02-20', type: 'prescription', title: 'Prescription', summary: 'Ibuprofen 400mg TDS x 5 days, Muscle relaxant BD x 3 days', doctor: 'Dr. Priya Sharma' },
  { date: '2026-02-15', type: 'vitals', title: 'Vitals Recorded', summary: 'BP: 120/80, Temp: 98.6°F, Weight: 72kg, Pulse: 76 bpm' },
  { date: '2026-02-10', type: 'lab', title: 'Lab Report', summary: 'CBC, LFT, RFT - All within normal limits' },
  { date: '2026-01-20', type: 'ipd', title: 'IPD Admission', summary: 'Admitted for knee surgery. Ward: Ortho-A, Bed: 12', doctor: 'Dr. Rajan Kumar' },
  { date: '2026-01-25', type: 'discharge', title: 'Discharge Summary', summary: 'Post-operative recovery satisfactory. Follow-up in 2 weeks. Physiotherapy recommended.', doctor: 'Dr. Rajan Kumar' },
];

const TYPE_CONFIG = {
  opd: { icon: Stethoscope, color: 'bg-blue-100 text-blue-700', label: 'OPD Visit' },
  ipd: { icon: BedDouble, color: 'bg-purple-100 text-purple-700', label: 'IPD Admission' },
  prescription: { icon: Pill, color: 'bg-emerald-100 text-emerald-700', label: 'Prescription' },
  lab: { icon: FlaskConical, color: 'bg-orange-100 text-orange-700', label: 'Lab Report' },
  vitals: { icon: Activity, color: 'bg-red-100 text-red-700', label: 'Vitals' },
  discharge: { icon: FileText, color: 'bg-teal-100 text-teal-700', label: 'Discharge' },
};

export default function EMRPage() {
  const phoneNumber = sessionStorage.getItem(SESSION_KEY) ?? null;
  const { data: patientProfile } = useGetPatientProfile(phoneNumber);

  return (
    <RoleGuard allowedRoles={['patient', 'doctor', 'physiotherapist', 'clinicAdmin']}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Electronic Medical Records
          </h1>
          <p className="text-muted-foreground">
            {patientProfile ? `Health timeline for ${patientProfile.name}` : 'Your complete health history'}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'OPD Visits', count: 2, color: 'bg-blue-50 text-blue-700' },
            { label: 'IPD Admissions', count: 1, color: 'bg-purple-50 text-purple-700' },
            { label: 'Prescriptions', count: 1, color: 'bg-emerald-50 text-emerald-700' },
            { label: 'Lab Reports', count: 1, color: 'bg-orange-50 text-orange-700' },
          ].map((item) => (
            <Card key={item.label} className={`${item.color} border-0`}>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold">{item.count}</p>
                <p className="text-xs font-medium mt-0.5">{item.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Health Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative space-y-4">
              {MOCK_TIMELINE.map((entry, i) => {
                const config = TYPE_CONFIG[entry.type];
                const Icon = config.icon;
                return (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${config.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {i < MOCK_TIMELINE.length - 1 && (
                        <div className="w-px flex-1 bg-border mt-2" />
                      )}
                    </div>
                    <div className="pb-4 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className={`text-xs ${config.color} border-0`}>
                          {config.label}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{entry.date}</span>
                      </div>
                      <h4 className="font-semibold text-sm">{entry.title}</h4>
                      <p className="text-sm text-muted-foreground mt-0.5">{entry.summary}</p>
                      {entry.doctor && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <Stethoscope className="w-3 h-3" />
                          {entry.doctor}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </RoleGuard>
  );
}
