import { useGetAllExercises } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dumbbell, Video, Activity } from 'lucide-react';
import RoleGuard from '../components/RoleGuard';

export default function PatientExercisesPage() {
  const { data: exercises = [], isLoading } = useGetAllExercises();

  return (
    <RoleGuard allowedRoles={['patient']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Activity className="w-6 h-6 text-primary" />
            My Exercise Plan
          </h1>
          <p className="text-muted-foreground">Exercises assigned by your physiotherapist</p>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading your exercises...</div>
        ) : exercises.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Dumbbell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="font-medium text-muted-foreground">No exercises assigned yet</p>
              <p className="text-sm text-muted-foreground mt-1">Your physiotherapist will assign exercises to your plan.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <p className="text-sm font-medium text-primary">
                {exercises.length} exercise{exercises.length > 1 ? 's' : ''} in your plan
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Follow the instructions carefully. Contact your physiotherapist if you experience pain.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {exercises.map((exercise, index) => (
                <Card key={String(exercise.id)} className="card-hover">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                          {index + 1}
                        </div>
                        <CardTitle className="text-base">{exercise.name}</CardTitle>
                      </div>
                      <Badge variant="secondary" className="text-xs">{exercise.bodyRegion}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{exercise.description}</p>
                    {exercise.videoUrl && (
                      <a
                        href={exercise.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        <Video className="w-4 h-4" />
                        <span className="text-sm font-medium">Watch Guidance Video</span>
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </RoleGuard>
  );
}
