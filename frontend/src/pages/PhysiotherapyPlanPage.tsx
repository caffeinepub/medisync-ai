import { useState } from 'react';
import { useGetAllExercises } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Activity, Plus, Dumbbell, Target, TrendingDown, Save, X, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface TreatmentPlan {
  id: string;
  patientName: string;
  goal: string;
  frequency: string;
  exerciseIds: string[];
  createdAt: string;
}

interface RehabSession {
  date: string;
  painScore: number;
  notes: string;
}

const MOCK_PLANS: TreatmentPlan[] = [
  {
    id: 'P001',
    patientName: 'Ramesh Kumar',
    goal: 'Reduce lower back pain and improve mobility',
    frequency: '3x per week',
    exerciseIds: ['1', '2'],
    createdAt: '2026-02-01',
  },
  {
    id: 'P002',
    patientName: 'Priya Nair',
    goal: 'Post-knee surgery rehabilitation',
    frequency: '5x per week',
    exerciseIds: ['3'],
    createdAt: '2026-02-10',
  },
];

const MOCK_SESSIONS: RehabSession[] = [
  { date: '2026-02-01', painScore: 8, notes: 'Initial assessment. High pain level.' },
  { date: '2026-02-05', painScore: 7, notes: 'Slight improvement. Exercises tolerated well.' },
  { date: '2026-02-10', painScore: 6, notes: 'Progressing. Added resistance band exercises.' },
  { date: '2026-02-15', painScore: 5, notes: 'Good progress. Patient motivated.' },
  { date: '2026-02-20', painScore: 4, notes: 'Significant improvement in range of motion.' },
  { date: '2026-02-25', painScore: 3, notes: 'Near normal function. Continuing maintenance.' },
];

export default function PhysiotherapyPlanPage() {
  const { data: exercises = [], isLoading: exercisesLoading } = useGetAllExercises();

  const [plans, setPlans] = useState<TreatmentPlan[]>(MOCK_PLANS);
  const [sessions, setSessions] = useState<RehabSession[]>(MOCK_SESSIONS);
  const [selectedPlan, setSelectedPlan] = useState<TreatmentPlan | null>(null);
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [showLogSession, setShowLogSession] = useState(false);
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);

  // New plan form state
  const [newPatientName, setNewPatientName] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [newFrequency, setNewFrequency] = useState('');
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>([]);

  // Session log state
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [painScore, setPainScore] = useState([5]);
  const [sessionNotes, setSessionNotes] = useState('');

  const handleCreatePlan = () => {
    if (!newPatientName.trim() || !newGoal.trim() || !newFrequency.trim()) {
      toast.error('Patient name, goal, and frequency are required');
      return;
    }
    const newPlan: TreatmentPlan = {
      id: `P${String(plans.length + 1).padStart(3, '0')}`,
      patientName: newPatientName.trim(),
      goal: newGoal.trim(),
      frequency: newFrequency.trim(),
      exerciseIds: selectedExerciseIds,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setPlans((prev) => [newPlan, ...prev]);
    toast.success('Treatment plan created!');
    setShowNewPlan(false);
    setNewPatientName('');
    setNewGoal('');
    setNewFrequency('');
    setSelectedExerciseIds([]);
  };

  const handleLogSession = () => {
    if (!sessionDate) {
      toast.error('Please select a date');
      return;
    }
    const newSession: RehabSession = {
      date: sessionDate,
      painScore: painScore[0],
      notes: sessionNotes.trim(),
    };
    setSessions((prev) => [...prev, newSession].sort((a, b) => a.date.localeCompare(b.date)));
    toast.success('Session logged successfully!');
    setShowLogSession(false);
    setSessionNotes('');
    setPainScore([5]);
  };

  const toggleExercise = (id: string) => {
    setSelectedExerciseIds((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const getPainColor = (score: number) => {
    if (score <= 3) return 'text-emerald-600';
    if (score <= 6) return 'text-orange-500';
    return 'text-red-600';
  };

  const latestPainScore = sessions.length > 0 ? sessions[sessions.length - 1].painScore : null;
  const firstPainScore = sessions.length > 0 ? sessions[0].painScore : null;
  const improvement =
    firstPainScore !== null && latestPainScore !== null
      ? firstPainScore - latestPainScore
      : null;

  return (
    <RoleGuard allowedRoles={['physiotherapist', 'clinicAdmin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Activity className="w-6 h-6 text-primary" />
              Physiotherapy Plans
            </h1>
            <p className="text-muted-foreground">
              Create and manage patient rehabilitation treatment plans
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowLogSession(!showLogSession)}>
              <TrendingDown className="w-4 h-4 mr-2" />
              Log Session
            </Button>
            <Button onClick={() => setShowNewPlan(!showNewPlan)}>
              <Plus className="w-4 h-4 mr-2" />
              New Plan
            </Button>
          </div>
        </div>

        {/* Progress Summary */}
        {sessions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="stat-card">
              <p className="text-xs text-muted-foreground">Sessions Logged</p>
              <p className="text-2xl font-bold mt-1">{sessions.length}</p>
            </Card>
            <Card className="stat-card">
              <p className="text-xs text-muted-foreground">Current Pain Score</p>
              <p className={`text-2xl font-bold mt-1 ${latestPainScore !== null ? getPainColor(latestPainScore) : ''}`}>
                {latestPainScore !== null ? `${latestPainScore}/10` : '—'}
              </p>
            </Card>
            <Card className="stat-card">
              <p className="text-xs text-muted-foreground">Improvement</p>
              <p className={`text-2xl font-bold mt-1 ${improvement !== null && improvement > 0 ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                {improvement !== null ? (improvement > 0 ? `↓ ${improvement} pts` : `↑ ${Math.abs(improvement)} pts`) : '—'}
              </p>
            </Card>
          </div>
        )}

        {/* Log Session Form */}
        {showLogSession && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-primary" />
                  Log Rehab Session
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowLogSession(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>Session Date</Label>
                <Input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-3">
                <Label>
                  Pain Score:{' '}
                  <span className={`font-bold text-lg ${getPainColor(painScore[0])}`}>
                    {painScore[0]}/10
                  </span>
                </Label>
                <div className="px-2">
                  <Slider
                    value={painScore}
                    onValueChange={setPainScore}
                    min={0}
                    max={10}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>0 — No pain</span>
                    <span>5 — Moderate</span>
                    <span>10 — Severe</span>
                  </div>
                </div>
                <div className="flex gap-1 justify-center">
                  {Array.from({ length: 11 }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setPainScore([i])}
                      className={`w-7 h-7 rounded-full text-xs font-bold transition-all ${
                        painScore[0] === i
                          ? i <= 3
                            ? 'bg-emerald-500 text-white'
                            : i <= 6
                            ? 'bg-orange-500 text-white'
                            : 'bg-red-500 text-white'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Session Notes</Label>
                <Textarea
                  placeholder="Observations, exercises performed, patient feedback..."
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <Button onClick={handleLogSession} className="w-full">
                <Save className="w-4 h-4 mr-2" />
                Save Session
              </Button>
            </CardContent>
          </Card>
        )}

        {/* New Plan Form */}
        {showNewPlan && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  New Treatment Plan
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowNewPlan(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patient Name *</Label>
                  <Input
                    placeholder="Patient's full name"
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Frequency *</Label>
                  <Input
                    placeholder="e.g., 3x per week"
                    value={newFrequency}
                    onChange={(e) => setNewFrequency(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Treatment Goal *</Label>
                <Textarea
                  placeholder="Describe the rehabilitation goal..."
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  rows={2}
                />
              </div>

              {/* Exercise Selection */}
              <div className="space-y-2">
                <Label>Select Exercises</Label>
                {exercisesLoading ? (
                  <p className="text-sm text-muted-foreground">Loading exercises...</p>
                ) : exercises.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No exercises in library. Add exercises first.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
                    {exercises.map((ex) => {
                      const isSelected = selectedExerciseIds.includes(String(ex.id));
                      return (
                        <button
                          key={String(ex.id)}
                          onClick={() => toggleExercise(String(ex.id))}
                          className={`text-left p-3 rounded-lg border-2 transition-all ${
                            isSelected
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                                isSelected ? 'bg-primary border-primary' : 'border-border'
                              }`}
                            >
                              {isSelected && <span className="text-white text-xs">✓</span>}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{ex.name}</p>
                              <p className="text-xs text-muted-foreground">{ex.bodyRegion}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {selectedExerciseIds.length > 0 && (
                  <p className="text-xs text-primary">
                    {selectedExerciseIds.length} exercise{selectedExerciseIds.length > 1 ? 's' : ''} selected
                  </p>
                )}
              </div>

              <Button
                onClick={handleCreatePlan}
                disabled={!newPatientName.trim() || !newGoal.trim() || !newFrequency.trim()}
                className="w-full"
              >
                <Save className="w-4 h-4 mr-2" />
                Create Treatment Plan
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Progress Chart */}
        {sessions.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-primary" />
                Pain Score Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={sessions}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(val: string) => val.slice(5)}
                  />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 10 }} />
                  <Tooltip
                    formatter={(value: number) => [`${value}/10`, 'Pain Score']}
                    labelFormatter={(label: string) => `Date: ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="painScore"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    dot={{ r: 5, fill: '#0d9488' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-center gap-6 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
                  Lower is better
                </span>
                <span>{sessions.length} sessions recorded</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Session History */}
        {sessions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Session History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[...sessions].reverse().map((session, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                      session.painScore <= 3
                        ? 'bg-emerald-100 text-emerald-700'
                        : session.painScore <= 6
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {session.painScore}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{session.date}</span>
                      <Badge
                        className={`text-xs ${
                          session.painScore <= 3
                            ? 'bg-emerald-100 text-emerald-700'
                            : session.painScore <= 6
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        Pain: {session.painScore}/10
                      </Badge>
                    </div>
                    {session.notes && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">{session.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Treatment Plans */}
        <div>
          <h2 className="text-lg font-display font-semibold mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Active Treatment Plans
          </h2>
          <div className="space-y-3">
            {plans.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Dumbbell className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">No treatment plans yet. Create one above.</p>
                </CardContent>
              </Card>
            ) : (
              plans.map((plan) => {
                const isExpanded = expandedPlanId === plan.id;
                const planExercises = exercises.filter((ex) =>
                  plan.exerciseIds.includes(String(ex.id))
                );
                return (
                  <Card key={plan.id} className="card-hover">
                    <CardContent className="p-4">
                      <div
                        className="flex items-start justify-between cursor-pointer"
                        onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs text-muted-foreground">{plan.id}</span>
                            <Badge variant="secondary" className="text-xs">{plan.frequency}</Badge>
                          </div>
                          <h3 className="font-semibold">{plan.patientName}</h3>
                          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{plan.goal}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-3">
                          <span className="text-xs text-muted-foreground">{plan.createdAt}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 pt-4 border-t space-y-3">
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Goal</p>
                            <p className="text-sm">{plan.goal}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                              Assigned Exercises ({planExercises.length})
                            </p>
                            {planExercises.length === 0 ? (
                              <p className="text-sm text-muted-foreground">No exercises assigned</p>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                {planExercises.map((ex) => (
                                  <Badge key={String(ex.id)} variant="outline" className="text-xs">
                                    <Dumbbell className="w-3 h-3 mr-1" />
                                    {ex.name}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPlan(plan);
                              setShowLogSession(true);
                            }}
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Log Session for {plan.patientName}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
