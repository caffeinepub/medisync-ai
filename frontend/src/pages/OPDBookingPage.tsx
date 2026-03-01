import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useBookAppointment } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, AlertCircle } from 'lucide-react';
import { AppointmentType } from '../backend';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';
import { Principal } from '@dfinity/principal';

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
];

const MOCK_DOCTORS = [
  { id: 'doctor1', name: 'Dr. Priya Sharma', specialisation: 'General Physician' },
  { id: 'doctor2', name: 'Dr. Rajan Kumar', specialisation: 'Cardiologist' },
  { id: 'doctor3', name: 'Dr. Meena Iyer', specialisation: 'Physiotherapist' },
];

export default function OPDBookingPage() {
  const { identity } = useInternetIdentity();
  const { mutate: bookAppointment, isPending } = useBookAppointment();

  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [patientPrincipal, setPatientPrincipal] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);

  const handleBook = () => {
    if (!identity) { toast.error('Please log in first'); return; }
    if (!selectedDoctor || !selectedDate || !selectedSlot) {
      toast.error('Please fill in all required fields');
      return;
    }

    const patient = patientPrincipal
      ? Principal.fromText(patientPrincipal)
      : identity.getPrincipal();

    const [hours, minutes] = selectedSlot.split(':').map(Number);
    const startDate = new Date(selectedDate);
    startDate.setHours(hours, minutes, 0, 0);
    const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

    const startTime = BigInt(startDate.getTime()) * BigInt(1_000_000);
    const endTime = BigInt(endDate.getTime()) * BigInt(1_000_000);

    let providerPrincipal: Principal;
    try {
      providerPrincipal = Principal.fromText(selectedDoctor);
    } catch {
      providerPrincipal = identity.getPrincipal();
    }

    bookAppointment(
      {
        patient,
        provider: providerPrincipal,
        appointmentType: AppointmentType.opdPersonal,
        startTime,
        endTime,
        location: null,
      },
      {
        onSuccess: (id) => {
          toast.success(`Appointment booked! Token #${id}`);
          setSelectedSlot('');
        },
        onError: (err) => toast.error(`Booking failed: ${err.message}`),
      }
    );
  };

  return (
    <RoleGuard allowedRoles={['patient', 'staff', 'clinicAdmin', 'doctor', 'physiotherapist']}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Book OPD Appointment</h1>
          <p className="text-muted-foreground">Schedule an in-clinic consultation</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Appointment Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Doctor Selection */}
            <div className="space-y-2">
              <Label>Select Doctor</Label>
              <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a doctor" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_DOCTORS.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{doc.name}</span>
                        <Badge variant="secondary" className="text-xs">{doc.specialisation}</Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Doctor Principal ID */}
            <div className="space-y-2">
              <Label>Doctor Principal ID (optional)</Label>
              <Input
                placeholder="Enter doctor's principal ID"
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Enter the exact principal ID of the doctor</p>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label>Appointment Date</Label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Available Time Slots
                </Label>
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

            {/* Staff: Patient Principal */}
            <div className="space-y-2">
              <Label>Patient Principal ID (Staff only)</Label>
              <Input
                placeholder="Leave empty to book for yourself"
                value={patientPrincipal}
                onChange={(e) => setPatientPrincipal(e.target.value)}
              />
            </div>

            {/* Emergency Toggle */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-orange-50 border border-orange-200">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-800">Emergency Slot</p>
                <p className="text-xs text-orange-600">Bypasses normal queue</p>
              </div>
              <button
                onClick={() => setIsEmergency(!isEmergency)}
                className={`w-10 h-6 rounded-full transition-colors ${isEmergency ? 'bg-orange-500' : 'bg-gray-300'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full mx-1 transition-transform ${isEmergency ? 'translate-x-4' : ''}`} />
              </button>
            </div>

            <Button
              className="w-full"
              onClick={handleBook}
              disabled={isPending || !selectedDoctor || !selectedDate || !selectedSlot}
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Booking...
                </span>
              ) : (
                `Book ${isEmergency ? 'Emergency ' : ''}Appointment`
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Waiting List Info */}
        <Card className="border-dashed">
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Slot not available?</p>
              <p className="text-xs text-muted-foreground">Contact the clinic to join the waiting list for your preferred doctor.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </RoleGuard>
  );
}
