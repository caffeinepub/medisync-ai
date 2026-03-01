import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClipboardList, Activity, FileText, User, Save } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

interface Patient {
  token: number;
  name: string;
  age: number;
  complaint: string;
  status: 'waiting' | 'in-progress' | 'done';
}

const MOCK_PATIENTS: Patient[] = [
  { token: 1, name: 'Ramesh Kumar', age: 45, complaint: 'Chest pain', status: 'done' },
  { token: 2, name: 'Priya Nair', age: 32, complaint: 'Back pain', status: 'in-progress' },
  { token: 3, name: 'Suresh Babu', age: 58, complaint: 'Knee pain', status: 'waiting' },
  { token: 4, name: 'Meena Iyer', age: 27, complaint: 'Fever', status: 'waiting' },
];

interface Vitals {
  bp: string;
  temp: string;
  weight: string;
  pulse: string;
  spo2: string;
}

export default function OPDWorkflowPage() {
  const [patients] = useState<Patient[]>(MOCK_PATIENTS);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [vitals, setVitals] = useState<Vitals>({ bp: '', temp: '', weight: '', pulse: '', spo2: '' });
  const [caseNotes, setCaseNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [savedVitals, setSavedVitals] = useState<Record<number, Vitals>>({});
  const [savedNotes, setSavedNotes] = useState<Record<number, { notes: string; diagnosis: string }>>({});

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setVitals(savedVitals[patient.token] ?? { bp: '', temp: '', weight: '', pulse: '', spo2: '' });
    setCaseNotes(savedNotes[patient.token]?.notes ?? '');
    setDiagnosis(savedNotes[patient.token]?.diagnosis ?? '');
  };

  const handleSaveVitals = () => {
    if (!selectedPatient) return;
    setSavedVitals((prev) => ({ ...prev, [selectedPatient.token]: vitals }));
    toast.success(`Vitals saved for ${selectedPatient.name}`);
  };

  const handleSaveNotes = () => {
    if (!selectedPatient) return;
    setSavedNotes((prev) => ({ ...prev, [selectedPatient.token]: { notes: caseNotes, diagnosis } }));
    toast.success(`Case notes saved for ${selectedPatient.name}`);
  };

  const statusColors: Record<string, string> = {
    waiting: 'bg-orange-100 text-orange-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    done: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <RoleGuard allowedRoles={['staff', 'doctor', 'physiotherapist', 'clinicAdmin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-primary" />
            OPD Workflow
          </h1>
          <p className="text-muted-foreground">Manage today's patient queue and records</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient Queue */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-base">Today's Queue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-3">
              {patients.map((patient) => (
                <button
                  key={patient.token}
                  onClick={() => handleSelectPatient(patient)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedPatient?.token === patient.token
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                        {patient.token}
                      </span>
                      <span className="font-medium text-sm">{patient.name}</span>
                    </div>
                    <Badge className={`text-xs ${statusColors[patient.status]}`}>{patient.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground pl-8">{patient.complaint} · Age {patient.age}</p>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Patient Details */}
          <div className="lg:col-span-2">
            {!selectedPatient ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <User className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">Select a patient from the queue to view details</p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {selectedPatient.name.charAt(0)}
                    </div>
                    <div>
                      <CardTitle className="text-base">{selectedPatient.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">Token #{selectedPatient.token} · Age {selectedPatient.age} · {selectedPatient.complaint}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="vitals">
                    <TabsList className="w-full">
                      <TabsTrigger value="vitals" className="flex-1">
                        <Activity className="w-4 h-4 mr-1" />
                        Vitals
                      </TabsTrigger>
                      <TabsTrigger value="notes" className="flex-1">
                        <FileText className="w-4 h-4 mr-1" />
                        Case Notes
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="vitals" className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { key: 'bp', label: 'Blood Pressure', placeholder: '120/80 mmHg' },
                          { key: 'temp', label: 'Temperature', placeholder: '98.6 °F' },
                          { key: 'weight', label: 'Weight', placeholder: '70 kg' },
                          { key: 'pulse', label: 'Pulse Rate', placeholder: '72 bpm' },
                          { key: 'spo2', label: 'SpO2', placeholder: '98%' },
                        ].map((field) => (
                          <div key={field.key} className="space-y-1">
                            <Label className="text-xs">{field.label}</Label>
                            <Input
                              placeholder={field.placeholder}
                              value={vitals[field.key as keyof Vitals]}
                              onChange={(e) => setVitals((prev) => ({ ...prev, [field.key]: e.target.value }))}
                              className="h-8 text-sm"
                            />
                          </div>
                        ))}
                      </div>
                      <Button onClick={handleSaveVitals} className="w-full">
                        <Save className="w-4 h-4 mr-2" />
                        Save Vitals
                      </Button>
                    </TabsContent>

                    <TabsContent value="notes" className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label>Diagnosis</Label>
                        <Input
                          placeholder="ICD code or diagnosis description"
                          value={diagnosis}
                          onChange={(e) => setDiagnosis(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Case Notes</Label>
                        <Textarea
                          placeholder="Clinical observations, treatment plan, follow-up instructions..."
                          value={caseNotes}
                          onChange={(e) => setCaseNotes(e.target.value)}
                          rows={5}
                        />
                      </div>
                      <Button onClick={handleSaveNotes} className="w-full">
                        <Save className="w-4 h-4 mr-2" />
                        Save Notes
                      </Button>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
