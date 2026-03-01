import { useState } from 'react';
import { useGetDoctorProfile, useCreateDoctorProfile, useAddTimeSlot } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { UserCircle, Clock, Plus, Save, X, Calendar, Phone } from 'lucide-react';
import { ConsultationType, Weekday } from '../backend';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

const SESSION_KEY = 'medisync_mobile_session';

const CONSULTATION_LABELS: Record<string, string> = {
  [ConsultationType.clinic]: 'Clinic',
  [ConsultationType.online]: 'Online',
  [ConsultationType.home]: 'Home Visit',
};

const WEEKDAY_LABELS: Record<string, string> = {
  [Weekday.monday]: 'Monday',
  [Weekday.tuesday]: 'Tuesday',
  [Weekday.wednesday]: 'Wednesday',
  [Weekday.thursday]: 'Thursday',
  [Weekday.friday]: 'Friday',
  [Weekday.saturday]: 'Saturday',
  [Weekday.sunday]: 'Sunday',
};

function timeFromMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

function minutesFromTime(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export default function DoctorProfilePage() {
  const phoneNumber = sessionStorage.getItem(SESSION_KEY) ?? null;
  const { data: doctorProfile, isLoading } = useGetDoctorProfile(phoneNumber);
  const { mutate: createProfile, isPending: isCreating } = useCreateDoctorProfile();
  const { mutate: addTimeSlot, isPending: isAddingSlot } = useAddTimeSlot();

  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [specialisation, setSpecialisation] = useState('');
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [slotWeekday, setSlotWeekday] = useState<string>(Weekday.monday);
  const [slotStart, setSlotStart] = useState('09:00');
  const [slotEnd, setSlotEnd] = useState('17:00');
  const [slotConsultType, setSlotConsultType] = useState<string>(ConsultationType.clinic);
  const [slotRecurring, setSlotRecurring] = useState(true);

  const handleCreate = () => {
    if (!profileName.trim() || !specialisation.trim()) {
      toast.error('Name and specialisation are required');
      return;
    }
    if (!phoneNumber) {
      toast.error('No phone number in session. Please log in again.');
      return;
    }
    createProfile(
      { phoneNumber, name: profileName.trim(), specialisation: specialisation.trim() },
      {
        onSuccess: () => { toast.success('Doctor profile created!'); setIsCreatingProfile(false); },
        onError: (err) => toast.error(`Failed: ${err.message}`),
      }
    );
  };

  const handleAddSlot = () => {
    if (!phoneNumber) { toast.error('No phone number in session. Please log in again.'); return; }
    const startMins = minutesFromTime(slotStart);
    const endMins = minutesFromTime(slotEnd);
    if (endMins <= startMins) { toast.error('End time must be after start time'); return; }

    addTimeSlot(
      {
        phoneNumber,
        timeSlot: {
          weekday: slotWeekday as Weekday,
          startTime: BigInt(startMins),
          endTime: BigInt(endMins),
          consultationType: slotConsultType as ConsultationType,
          recurring: slotRecurring,
          validFrom: undefined,
          validTo: undefined,
        },
      },
      {
        onSuccess: () => { toast.success('Time slot added!'); setShowAddSlot(false); },
        onError: (err) => toast.error(`Failed: ${err.message}`),
      }
    );
  };

  return (
    <RoleGuard allowedRoles={['doctor', 'physiotherapist', 'clinicAdmin']}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Provider Profile</h1>
            <p className="text-muted-foreground">Manage your professional profile and availability</p>
          </div>
        </div>

        {isLoading ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Loading profile...</CardContent></Card>
        ) : !doctorProfile && !isCreatingProfile ? (
          <Card>
            <CardContent className="p-8 text-center space-y-4">
              <UserCircle className="w-16 h-16 text-muted-foreground mx-auto" />
              <div>
                <h3 className="font-semibold text-lg">No Provider Profile Found</h3>
                <p className="text-muted-foreground text-sm">Create your professional profile to start accepting appointments.</p>
              </div>
              <Button onClick={() => setIsCreatingProfile(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Profile
              </Button>
            </CardContent>
          </Card>
        ) : isCreatingProfile ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Create Provider Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {phoneNumber && (
                <div className="space-y-2">
                  <Label>Mobile Number</Label>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-md border bg-muted text-muted-foreground text-sm">
                    <Phone className="w-4 h-4" />
                    <span>+91 {phoneNumber}</span>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input placeholder="Dr. Your Name" value={profileName} onChange={(e) => setProfileName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Specialisation *</Label>
                <Input placeholder="e.g., General Physician, Physiotherapist" value={specialisation} onChange={(e) => setSpecialisation(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreate} disabled={isCreating} className="flex-1">
                  {isCreating ? 'Creating...' : 'Create Profile'}
                </Button>
                <Button variant="outline" onClick={() => setIsCreatingProfile(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : doctorProfile ? (
          <>
            {/* Profile Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <UserCircle className="w-4 h-4 text-primary" />
                  Profile Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
                    {doctorProfile.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{doctorProfile.name}</h2>
                    <p className="text-muted-foreground">{doctorProfile.specialisation}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3" />
                      +91 {doctorProfile.phoneNumber}
                    </p>
                  </div>
                </div>
                <Separator />
                <div>
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide">Consultation Types</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {doctorProfile.availableConsultations.length > 0
                      ? doctorProfile.availableConsultations.map((c, i) => (
                          <Badge key={i} variant="secondary">
                            {CONSULTATION_LABELS[String(c)] ?? String(c)}
                          </Badge>
                        ))
                      : <span className="text-sm text-muted-foreground">None configured</span>
                    }
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide">Service Areas</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {doctorProfile.serviceAreas.length > 0
                      ? doctorProfile.serviceAreas.map((area, i) => (
                          <Badge key={i} variant="outline">{area.city}</Badge>
                        ))
                      : <span className="text-sm text-muted-foreground">No service areas configured</span>
                    }
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Availability Calendar */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    Availability Schedule
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setShowAddSlot(!showAddSlot)}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Slot
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {showAddSlot && (
                  <div className="p-4 rounded-xl bg-muted/50 border space-y-3">
                    <h4 className="font-medium text-sm">New Time Slot</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Weekday</Label>
                        <Select value={slotWeekday} onValueChange={setSlotWeekday}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(WEEKDAY_LABELS).map(([val, label]) => (
                              <SelectItem key={val} value={val}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Consultation Type</Label>
                        <Select value={slotConsultType} onValueChange={setSlotConsultType}>
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(CONSULTATION_LABELS).map(([val, label]) => (
                              <SelectItem key={val} value={val}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Start Time</Label>
                        <Input type="time" value={slotStart} onChange={(e) => setSlotStart(e.target.value)} className="h-8 text-xs" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">End Time</Label>
                        <Input type="time" value={slotEnd} onChange={(e) => setSlotEnd(e.target.value)} className="h-8 text-xs" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="recurring"
                        checked={slotRecurring}
                        onChange={(e) => setSlotRecurring(e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="recurring" className="text-xs cursor-pointer">Recurring weekly</Label>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleAddSlot} disabled={isAddingSlot} className="flex-1">
                        <Save className="w-3 h-3 mr-1" />
                        {isAddingSlot ? 'Adding...' : 'Add Slot'}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setShowAddSlot(false)}>
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )}

                {doctorProfile.timeSlots.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No time slots configured yet.</p>
                    <p className="text-xs">Add your availability to start accepting appointments.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {doctorProfile.timeSlots.map((slot, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Clock className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {WEEKDAY_LABELS[String(slot.weekday)] ?? String(slot.weekday)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {timeFromMinutes(Number(slot.startTime))} – {timeFromMinutes(Number(slot.endTime))}
                          </p>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {CONSULTATION_LABELS[String(slot.consultationType)] ?? String(slot.consultationType)}
                        </Badge>
                        {slot.recurring && (
                          <Badge variant="outline" className="text-xs">Recurring</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </RoleGuard>
  );
}
