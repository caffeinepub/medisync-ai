import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useBookAppointment } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Video, MessageSquare, Info, Clock } from 'lucide-react';
import { AppointmentType } from '../backend';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';
import { Principal } from '@dfinity/principal';

const TIME_SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

export default function OnlineConsultationBookingPage() {
  const { identity } = useInternetIdentity();
  const { mutate: bookAppointment, isPending } = useBookAppointment();

  const [consultType, setConsultType] = useState<'video' | 'chat'>('video');
  const [providerPrincipal, setProviderPrincipal] = useState('');
  const [consultDate, setConsultDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [notes, setNotes] = useState('');

  const handleBook = () => {
    if (!identity) { toast.error('Please log in first'); return; }
    if (!providerPrincipal || !consultDate || !selectedSlot) {
      toast.error('Please fill in all required fields');
      return;
    }

    let provider: Principal;
    try {
      provider = Principal.fromText(providerPrincipal);
    } catch {
      toast.error('Invalid provider principal ID');
      return;
    }

    const [hours, minutes] = selectedSlot.split(':').map(Number);
    const startDate = new Date(consultDate);
    startDate.setHours(hours, minutes, 0, 0);
    const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

    bookAppointment(
      {
        patient: identity.getPrincipal(),
        provider,
        appointmentType: AppointmentType.onlineConsultation,
        startTime: BigInt(startDate.getTime()) * BigInt(1_000_000),
        endTime: BigInt(endDate.getTime()) * BigInt(1_000_000),
        location: null,
      },
      {
        onSuccess: (id) => {
          toast.success(`Online consultation booked! Reference #${id}`);
          setProviderPrincipal('');
          setConsultDate('');
          setSelectedSlot('');
          setNotes('');
        },
        onError: (err) => toast.error(`Booking failed: ${err.message}`),
      }
    );
  };

  return (
    <RoleGuard allowedRoles={['patient', 'clinicAdmin']}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Book Online Consultation</h1>
          <p className="text-muted-foreground">Connect with a doctor from the comfort of your home</p>
        </div>

        {/* Info Banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">Video/Audio calls handled externally</p>
            <p className="text-xs text-blue-600 mt-1">
              After booking, the doctor will share a meeting link via notification. The actual video/audio session happens on an external platform.
            </p>
          </div>
        </div>

        {/* Consultation Type */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Consultation Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setConsultType('video')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  consultType === 'video'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <Video className={`w-6 h-6 ${consultType === 'video' ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="text-sm font-medium">Video / Audio</span>
                <Badge variant="secondary" className="text-xs">Recommended</Badge>
              </button>
              <button
                onClick={() => setConsultType('chat')}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                  consultType === 'chat'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <MessageSquare className={`w-6 h-6 ${consultType === 'chat' ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="text-sm font-medium">Chat</span>
                <Badge variant="outline" className="text-xs">Text only</Badge>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Booking Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Booking Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Doctor / Provider Principal ID</Label>
              <Input
                placeholder="Enter doctor's principal ID"
                value={providerPrincipal}
                onChange={(e) => setProviderPrincipal(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Ask your clinic for the doctor's principal ID</p>
            </div>

            <div className="space-y-2">
              <Label>Consultation Date</Label>
              <Input
                type="date"
                value={consultDate}
                onChange={(e) => setConsultDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            {consultDate && (
              <div className="space-y-2">
                <Label>Available Time Slots</Label>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${
                        selectedSlot === slot
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-card border-border hover:border-primary hover:text-primary'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Symptoms / Notes (optional)</Label>
              <Textarea
                placeholder="Describe your symptoms or reason for consultation..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            <Button
              className="w-full"
              onClick={handleBook}
              disabled={isPending || !providerPrincipal || !consultDate || !selectedSlot}
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Booking...
                </span>
              ) : (
                `Book ${consultType === 'video' ? 'Video' : 'Chat'} Consultation`
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </RoleGuard>
  );
}
