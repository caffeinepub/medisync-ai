import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useBookAppointment } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Home, MapPin, Clock, CheckCircle, XCircle } from 'lucide-react';
import { AppointmentType } from '../backend';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';
import { Principal } from '@dfinity/principal';

const SERVICE_AREAS = ['Chennai - Adyar', 'Chennai - Anna Nagar', 'Chennai - T. Nagar', 'Chennai - Velachery', 'Chennai - Mylapore'];
const TIME_WINDOWS = ['Morning (8AM - 12PM)', 'Afternoon (12PM - 4PM)', 'Evening (4PM - 8PM)'];
const SERVICE_TYPES = ['Physiotherapy', 'General Checkup', 'Wound Dressing', 'Injection', 'Elder Care'];

export default function HomeVisitBookingPage() {
  const { identity } = useInternetIdentity();
  const { mutate: bookAppointment, isPending } = useBookAppointment();

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [timeWindow, setTimeWindow] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [providerPrincipal, setProviderPrincipal] = useState('');
  const [areaValid, setAreaValid] = useState<boolean | null>(null);

  const validateArea = () => {
    if (!selectedArea) { toast.error('Please select a service area'); return; }
    setAreaValid(SERVICE_AREAS.includes(selectedArea));
  };

  const handleBook = () => {
    if (!identity) { toast.error('Please log in first'); return; }
    if (!address || !selectedArea || !timeWindow || !serviceType || !visitDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (areaValid === false) { toast.error('Service not available in this area'); return; }

    const startDate = new Date(visitDate);
    const [startHour] = timeWindow.includes('8AM') ? [8] : timeWindow.includes('12PM') ? [12] : [16];
    startDate.setHours(startHour, 0, 0, 0);
    const endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);

    const startTime = BigInt(startDate.getTime()) * BigInt(1_000_000);
    const endTime = BigInt(endDate.getTime()) * BigInt(1_000_000);

    let provider: Principal;
    try {
      provider = providerPrincipal ? Principal.fromText(providerPrincipal) : identity.getPrincipal();
    } catch {
      provider = identity.getPrincipal();
    }

    bookAppointment(
      {
        patient: identity.getPrincipal(),
        provider,
        appointmentType: AppointmentType.homeVisit,
        startTime,
        endTime,
        location: {
          address,
          city: city || selectedArea,
          state: 'Tamil Nadu',
          postalCode,
          coordinates: [13.0827, 80.2707],
        },
      },
      {
        onSuccess: (id) => {
          toast.success(`Home visit booked! Reference #${id}`);
          setAddress(''); setCity(''); setPostalCode(''); setTimeWindow(''); setServiceType(''); setVisitDate('');
        },
        onError: (err) => toast.error(`Booking failed: ${err.message}`),
      }
    );
  };

  return (
    <RoleGuard allowedRoles={['patient', 'staff', 'clinicAdmin']}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Book Home Visit</h1>
          <p className="text-muted-foreground">Schedule a healthcare professional to visit your home</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Service Area Validation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Select Service Area</Label>
              <Select value={selectedArea} onValueChange={(v) => { setSelectedArea(v); setAreaValid(null); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose your area" />
                </SelectTrigger>
                <SelectContent>
                  {SERVICE_AREAS.map((area) => (
                    <SelectItem key={area} value={area}>{area}</SelectItem>
                  ))}
                  <SelectItem value="Other">Other (may not be serviceable)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" onClick={validateArea}>
              Check Availability
            </Button>
            {areaValid !== null && (
              <div className={`flex items-center gap-2 p-3 rounded-lg ${areaValid ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {areaValid ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span className="text-sm font-medium">
                  {areaValid ? 'Service available in this area!' : 'Sorry, service not available in this area.'}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Home className="w-4 h-4 text-primary" />
              Visit Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Full Address</Label>
              <Input placeholder="House/Flat No., Street, Landmark" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input placeholder="Chennai" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Postal Code</Label>
                <Input placeholder="600001" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Visit Date</Label>
              <Input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Clock className="w-4 h-4" />Preferred Time Window</Label>
              <Select value={timeWindow} onValueChange={setTimeWindow}>
                <SelectTrigger><SelectValue placeholder="Select time window" /></SelectTrigger>
                <SelectContent>
                  {TIME_WINDOWS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Service Type</Label>
              <Select value={serviceType} onValueChange={setServiceType}>
                <SelectTrigger><SelectValue placeholder="Select service" /></SelectTrigger>
                <SelectContent>
                  {SERVICE_TYPES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Preferred Therapist Principal ID (optional)</Label>
              <Input placeholder="Leave empty for auto-assignment" value={providerPrincipal} onChange={(e) => setProviderPrincipal(e.target.value)} />
            </div>

            {/* Travel Buffer Info */}
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-sm font-medium text-primary">Travel Buffer: 30 minutes</p>
              <p className="text-xs text-muted-foreground mt-1">A 30-minute travel buffer is added between consecutive visits for the same therapist.</p>
            </div>

            <Button className="w-full" onClick={handleBook} disabled={isPending || !address || !selectedArea || !timeWindow || !serviceType || !visitDate}>
              {isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Booking...
                </span>
              ) : 'Book Home Visit'}
            </Button>
          </CardContent>
        </Card>

        {/* Therapist Allocation */}
        <Card className="border-dashed">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Badge variant="secondary">Auto-Assigned</Badge>
              <p className="text-sm text-muted-foreground">A therapist will be allocated based on availability and proximity. You'll receive a notification once assigned.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </RoleGuard>
  );
}
