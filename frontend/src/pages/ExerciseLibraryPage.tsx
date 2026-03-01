import { useState } from 'react';
import { useGetAllExercises, useAddExercise } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dumbbell, Plus, Video, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

const BODY_REGIONS = ['Upper Body', 'Lower Body', 'Core', 'Full Body', 'Neck & Shoulders', 'Back', 'Knee', 'Hip', 'Ankle & Foot'];

export default function ExerciseLibraryPage() {
  const { data: exercises = [], isLoading } = useGetAllExercises();
  const { mutate: addExercise, isPending } = useAddExercise();

  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRegion, setFilterRegion] = useState('all');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [bodyRegion, setBodyRegion] = useState('');

  const handleAdd = () => {
    if (!name.trim() || !description.trim() || !bodyRegion) {
      toast.error('Name, description, and body region are required');
      return;
    }
    addExercise(
      { name: name.trim(), description: description.trim(), videoUrl: videoUrl.trim(), bodyRegion },
      {
        onSuccess: () => {
          toast.success('Exercise added to library!');
          setShowForm(false);
          setName(''); setDescription(''); setVideoUrl(''); setBodyRegion('');
        },
        onError: (err) => toast.error(`Failed: ${err.message}`),
      }
    );
  };

  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = filterRegion === 'all' || ex.bodyRegion === filterRegion;
    return matchesSearch && matchesRegion;
  });

  return (
    <RoleGuard allowedRoles={['physiotherapist', 'clinicAdmin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Dumbbell className="w-6 h-6 text-primary" />
              Exercise Library
            </h1>
            <p className="text-muted-foreground">Manage the physiotherapy exercise database</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Exercise
          </Button>
        </div>

        {/* Add Exercise Form */}
        {showForm && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">New Exercise</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Exercise Name *</Label>
                  <Input placeholder="e.g., Knee Extension" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Body Region *</Label>
                  <Select value={bodyRegion} onValueChange={setBodyRegion}>
                    <SelectTrigger><SelectValue placeholder="Select region" /></SelectTrigger>
                    <SelectContent>
                      {BODY_REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description *</Label>
                <Textarea
                  placeholder="Describe the exercise, steps, and precautions..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>Video URL (optional)</Label>
                <Input placeholder="https://youtube.com/..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
              </div>
              <Button onClick={handleAdd} disabled={isPending} className="w-full">
                {isPending ? 'Adding...' : 'Add to Library'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search exercises..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterRegion} onValueChange={setFilterRegion}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All regions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              {BODY_REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Exercise Grid */}
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading exercises...</div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Dumbbell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">
                {exercises.length === 0 ? 'No exercises in library yet. Add your first exercise!' : 'No exercises match your search.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((exercise) => (
              <Card key={String(exercise.id)} className="card-hover">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm leading-tight">{exercise.name}</h3>
                    <Badge variant="secondary" className="text-xs flex-shrink-0">{exercise.bodyRegion}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">{exercise.description}</p>
                  {exercise.videoUrl && (
                    <a
                      href={exercise.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                    >
                      <Video className="w-3 h-3" />
                      Watch Video
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
