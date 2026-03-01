import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BedDouble, Plus, User, ClipboardList, CheckSquare } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

interface Bed {
  id: string;
  ward: string;
  number: number;
  occupied: boolean;
  patientName?: string;
}

interface NurseTask {
  id: string;
  task: string;
  time: string;
  done: boolean;
}

const WARDS = ['General Ward', 'Ortho Ward', 'Cardiac Ward', 'Neuro Ward', 'ICU'];

const INITIAL_BEDS: Bed[] = [
  { id: 'G-01', ward: 'General Ward', number: 1, occupied: true, patientName: 'Ramesh Kumar' },
  { id: 'G-02', ward: 'General Ward', number: 2, occupied: false },
  { id: 'G-03', ward: 'General Ward', number: 3, occupied: false },
  { id: 'O-01', ward: 'Ortho Ward', number: 1, occupied: true, patientName: 'Priya Nair' },
  { id: 'O-02', ward: 'Ortho Ward', number: 2, occupied: false },
  { id: 'C-01', ward: 'Cardiac Ward', number: 1, occupied: false },
  { id: 'C-02', ward: 'Cardiac Ward', number: 2, occupied: true, patientName: 'Suresh Babu' },
  { id: 'ICU-01', ward: 'ICU', number: 1, occupied: false },
];

const NURSE_TASKS: NurseTask[] = [
  { id: '1', task: 'Morning vitals - Bed G-01 (Ramesh Kumar)', time: '08:00', done: true },
  { id: '2', task: 'Medication - Bed O-01 (Priya Nair) - Ibuprofen 400mg', time: '09:00', done: false },
  { id: '3', task: 'IV drip check - Bed C-02 (Suresh Babu)', time: '10:00', done: false },
  { id: '4', task: 'Wound dressing - Bed O-01 (Priya Nair)', time: '11:00', done: false },
  { id: '5', task: 'Afternoon vitals - All patients', time: '14:00', done: false },
];

export default function IPDAdmissionPage() {
  const [beds, setBeds] = useState<Bed[]>(INITIAL_BEDS);
  const [tasks, setTasks] = useState<NurseTask[]>(NURSE_TASKS);
  const [selectedWard, setSelectedWard] = useState('all');
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  const [patientName, setPatientName] = useState('');
  const [admissionReason, setAdmissionReason] = useState('');
  const [doctorName, setDoctorName] = useState('');

  const filteredBeds = selectedWard === 'all' ? beds : beds.filter((b) => b.ward === selectedWard);

  const handleAdmit = () => {
    if (!selectedBed || !patientName.trim()) {
      toast.error('Please select a bed and enter patient name');
      return;
    }
    setBeds((prev) => prev.map((b) =>
      b.id === selectedBed.id ? { ...b, occupied: true, patientName: patientName.trim() } : b
    ));
    toast.success(`${patientName} admitted to ${selectedBed.id}`);
    setSelectedBed(null); setPatientName(''); setAdmissionReason(''); setDoctorName('');
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  };

  const occupiedCount = beds.filter((b) => b.occupied).length;
  const availableCount = beds.filter((b) => !b.occupied).length;

  return (
    <RoleGuard allowedRoles={['staff', 'clinicAdmin', 'doctor']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <BedDouble className="w-6 h-6 text-primary" />
            IPD Management
          </h1>
          <p className="text-muted-foreground">Manage inpatient admissions, beds, and nursing tasks</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Total Beds</p>
            <p className="text-2xl font-bold mt-1">{beds.length}</p>
          </Card>
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Occupied</p>
            <p className="text-2xl font-bold mt-1 text-orange-600">{occupiedCount}</p>
          </Card>
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Available</p>
            <p className="text-2xl font-bold mt-1 text-emerald-600">{availableCount}</p>
          </Card>
        </div>

        <Tabs defaultValue="beds">
          <TabsList>
            <TabsTrigger value="beds">
              <BedDouble className="w-4 h-4 mr-1" />
              Bed Allocation
            </TabsTrigger>
            <TabsTrigger value="admit">
              <Plus className="w-4 h-4 mr-1" />
              Admit Patient
            </TabsTrigger>
            <TabsTrigger value="nursing">
              <CheckSquare className="w-4 h-4 mr-1" />
              Nursing Tasks
            </TabsTrigger>
          </TabsList>

          {/* Bed Grid */}
          <TabsContent value="beds" className="space-y-4 mt-4">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedWard('all')}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${selectedWard === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
              >
                All Wards
              </button>
              {WARDS.map((ward) => (
                <button
                  key={ward}
                  onClick={() => setSelectedWard(ward)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${selectedWard === ward ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                >
                  {ward}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredBeds.map((bed) => (
                <div
                  key={bed.id}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    bed.occupied
                      ? 'border-orange-300 bg-orange-50'
                      : 'border-emerald-300 bg-emerald-50 cursor-pointer hover:border-emerald-500'
                  }`}
                  onClick={() => !bed.occupied && setSelectedBed(bed)}
                >
                  <BedDouble className={`w-6 h-6 mx-auto mb-1 ${bed.occupied ? 'text-orange-600' : 'text-emerald-600'}`} />
                  <p className="font-bold text-sm">{bed.id}</p>
                  <p className="text-xs text-muted-foreground">{bed.ward}</p>
                  {bed.occupied ? (
                    <p className="text-xs font-medium text-orange-700 mt-1 truncate">{bed.patientName}</p>
                  ) : (
                    <Badge className="mt-1 text-xs bg-emerald-100 text-emerald-700">Available</Badge>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Admit Patient */}
          <TabsContent value="admit" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Admit New Patient
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Select Ward & Bed</Label>
                  <Select
                    value={selectedBed?.id ?? ''}
                    onValueChange={(val) => setSelectedBed(beds.find((b) => b.id === val) ?? null)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose an available bed" />
                    </SelectTrigger>
                    <SelectContent>
                      {beds.filter((b) => !b.occupied).map((bed) => (
                        <SelectItem key={bed.id} value={bed.id}>
                          {bed.id} — {bed.ward}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Patient Name *</Label>
                  <Input placeholder="Full name" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Attending Doctor</Label>
                  <Input placeholder="Doctor's name" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Admission Reason</Label>
                  <Textarea placeholder="Diagnosis / reason for admission" value={admissionReason} onChange={(e) => setAdmissionReason(e.target.value)} rows={3} />
                </div>
                <Button onClick={handleAdmit} disabled={!selectedBed || !patientName.trim()} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Admit Patient
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Nursing Tasks */}
          <TabsContent value="nursing" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-primary" />
                  Today's Nursing Tasks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${task.done ? 'bg-muted/50 opacity-60' : 'bg-card'}`}
                  >
                    <button
                      onClick={() => handleToggleTask(task.id)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                        task.done ? 'bg-emerald-500 border-emerald-500' : 'border-border hover:border-primary'
                      }`}
                    >
                      {task.done && <span className="text-white text-xs">✓</span>}
                    </button>
                    <div className="flex-1">
                      <p className={`text-sm ${task.done ? 'line-through text-muted-foreground' : 'font-medium'}`}>
                        {task.task}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">{task.time}</Badge>
                  </div>
                ))}
                <div className="pt-2 text-sm text-muted-foreground text-center">
                  {tasks.filter((t) => t.done).length} of {tasks.length} tasks completed
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RoleGuard>
  );
}
