import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ListOrdered, ChevronRight, RefreshCw, Clock, User } from 'lucide-react';
import RoleGuard from '../components/RoleGuard';

interface QueueEntry {
  token: number;
  name: string;
  type: string;
  waitTime: number;
  status: 'waiting' | 'in-progress' | 'done';
}

const MOCK_QUEUE: QueueEntry[] = [
  { token: 1, name: 'Ramesh Kumar', type: 'OPD', waitTime: 0, status: 'done' },
  { token: 2, name: 'Priya Nair', type: 'OPD', waitTime: 0, status: 'in-progress' },
  { token: 3, name: 'Suresh Babu', type: 'OPD', waitTime: 15, status: 'waiting' },
  { token: 4, name: 'Meena Iyer', type: 'Follow-up', waitTime: 30, status: 'waiting' },
  { token: 5, name: 'Arjun Sharma', type: 'OPD', waitTime: 45, status: 'waiting' },
  { token: 6, name: 'Kavitha Raj', type: 'Emergency', waitTime: 0, status: 'waiting' },
];

export default function QueueDisplayPage() {
  const [queue, setQueue] = useState<QueueEntry[]>(MOCK_QUEUE);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const currentToken = queue.find((q) => q.status === 'in-progress');
  const waitingQueue = queue.filter((q) => q.status === 'waiting');
  const doneCount = queue.filter((q) => q.status === 'done').length;

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      setLastRefresh(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleCallNext = () => {
    setQueue((prev) => {
      const updated = [...prev];
      const inProgressIdx = updated.findIndex((q) => q.status === 'in-progress');
      if (inProgressIdx !== -1) updated[inProgressIdx].status = 'done';
      const nextWaiting = updated.find((q) => q.status === 'waiting');
      if (nextWaiting) nextWaiting.status = 'in-progress';
      return updated;
    });
  };

  const statusColors: Record<string, string> = {
    waiting: 'bg-orange-100 text-orange-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    done: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <RoleGuard allowedRoles={['staff', 'clinicAdmin', 'doctor', 'physiotherapist']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <ListOrdered className="w-6 h-6 text-primary" />
              Queue Display
            </h1>
            <p className="text-muted-foreground">
              Last refreshed: {lastRefresh.toLocaleTimeString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLastRefresh(new Date())}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button size="sm" onClick={handleCallNext} disabled={!waitingQueue.length}>
              <ChevronRight className="w-4 h-4 mr-2" />
              Call Next
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Waiting</p>
            <p className="text-3xl font-bold mt-1 text-orange-600">{waitingQueue.length}</p>
          </Card>
          <Card className="stat-card border-primary/30 bg-primary/5">
            <p className="text-xs text-muted-foreground">Now Serving</p>
            <p className="text-3xl font-bold mt-1 text-primary">
              {currentToken ? `#${currentToken.token}` : '—'}
            </p>
          </Card>
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="text-3xl font-bold mt-1 text-emerald-600">{doneCount}</p>
          </Card>
        </div>

        {/* Current Patient */}
        {currentToken && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold">
                  {currentToken.token}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Now Serving</p>
                  <h2 className="text-2xl font-display font-bold">{currentToken.name}</h2>
                  <Badge className="mt-1 bg-blue-100 text-blue-700">{currentToken.type}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Queue List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Waiting Queue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {waitingQueue.length === 0 ? (
              <p className="text-center text-muted-foreground py-6">No patients waiting</p>
            ) : (
              waitingQueue.map((entry) => (
                <div key={entry.token} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm">
                    {entry.token}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="font-medium text-sm">{entry.name}</span>
                      {entry.type === 'Emergency' && (
                        <Badge className="text-xs bg-red-100 text-red-700">Emergency</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{entry.type}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>~{entry.waitTime} min</span>
                  </div>
                  <Badge className={`text-xs ${statusColors[entry.status]}`}>{entry.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Completed */}
        {doneCount > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-muted-foreground">Completed Today</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {queue.filter((q) => q.status === 'done').map((entry) => (
                <div key={entry.token} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 opacity-70">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                    {entry.token}
                  </div>
                  <span className="text-sm text-muted-foreground">{entry.name}</span>
                  <Badge className="ml-auto text-xs bg-emerald-100 text-emerald-700">Done</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </RoleGuard>
  );
}
