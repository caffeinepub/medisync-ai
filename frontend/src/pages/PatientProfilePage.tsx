import { useState } from 'react';
import { useGetPatientProfile, useCreatePatientProfile, useLinkFamilyMember } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { User, Heart, Shield, Users, Plus, Edit2, Save, X, Phone } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

const SESSION_KEY = 'medisync_mobile_session';

export default function PatientProfilePage() {
  const phoneNumber = sessionStorage.getItem(SESSION_KEY) ?? null;
  const { data: patientProfile, isLoading } = useGetPatientProfile(phoneNumber);
  const { mutate: createProfile, isPending: isCreating } = useCreatePatientProfile();
  const { mutate: linkFamily, isPending: isLinking } = useLinkFamilyMember();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [chronicDiseases, setChronicDiseases] = useState('');
  const [familyMemberPhone, setFamilyMemberPhone] = useState('');
  const [showLinkFamily, setShowLinkFamily] = useState(false);

  const handleCreate = () => {
    if (!name.trim()) { toast.error('Name is required'); return; }
    if (!phoneNumber) { toast.error('No phone number in session. Please log in again.'); return; }
    createProfile(
      { phoneNumber, name: name.trim(), address, chronicDiseases },
      {
        onSuccess: () => { toast.success('Patient profile created!'); setIsEditing(false); },
        onError: (err) => toast.error(`Failed: ${err.message}`),
      }
    );
  };

  const handleLinkFamily = () => {
    if (!familyMemberPhone.trim()) { toast.error('Please enter a phone number'); return; }
    if (!phoneNumber) { toast.error('No phone number in session. Please log in again.'); return; }
    if (!/^\d{10}$/.test(familyMemberPhone.trim())) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }
    linkFamily(
      { myPhoneNumber: phoneNumber, familyMemberPhoneNumber: familyMemberPhone.trim() },
      {
        onSuccess: () => { toast.success('Family member linked!'); setFamilyMemberPhone(''); setShowLinkFamily(false); },
        onError: (err) => toast.error(`Failed: ${err.message}`),
      }
    );
  };

  const startEdit = () => {
    setName(patientProfile?.name ?? '');
    setAddress(patientProfile?.address ?? '');
    setChronicDiseases(patientProfile?.chronicDiseases ?? '');
    setIsEditing(true);
  };

  return (
    <RoleGuard allowedRoles={['patient', 'staff', 'clinicAdmin', 'doctor', 'physiotherapist']}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Patient Profile</h1>
            <p className="text-muted-foreground">Manage your health information</p>
          </div>
          {patientProfile && !isEditing && (
            <Button variant="outline" size="sm" onClick={startEdit}>
              <Edit2 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
        </div>

        {isLoading ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Loading profile...</CardContent></Card>
        ) : !patientProfile ? (
          /* Create Profile Form */
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Create Patient Profile
              </CardTitle>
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
                <Input placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Textarea placeholder="Your home address" value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
              </div>
              <div className="space-y-2">
                <Label>Chronic Diseases / Conditions</Label>
                <Textarea placeholder="e.g., Diabetes, Hypertension, Asthma..." value={chronicDiseases} onChange={(e) => setChronicDiseases(e.target.value)} rows={2} />
              </div>
              <Button onClick={handleCreate} disabled={isCreating || !name.trim()} className="w-full">
                {isCreating ? 'Creating...' : 'Create Profile'}
              </Button>
            </CardContent>
          </Card>
        ) : isEditing ? (
          /* Edit Form */
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Edit Profile</CardTitle>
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
                <Label>Full Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
              </div>
              <div className="space-y-2">
                <Label>Chronic Diseases</Label>
                <Textarea value={chronicDiseases} onChange={(e) => setChronicDiseases(e.target.value)} rows={2} />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreate} disabled={isCreating} className="flex-1">
                  <Save className="w-4 h-4 mr-2" />
                  {isCreating ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Profile View */
          <>
            {/* Personal Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
                    {patientProfile.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{patientProfile.name}</h2>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      +91 {patientProfile.phoneNumber}
                    </p>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Address</span>
                    <p className="font-medium mt-0.5">{patientProfile.address || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Insurance Provider</span>
                    <p className="font-medium mt-0.5">{patientProfile.insuranceProvider || 'Not provided'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Medical Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-500" />
                  Medical Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wide">Chronic Diseases</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {patientProfile.chronicDiseases
                      ? patientProfile.chronicDiseases.split(',').map((d, i) => (
                          <Badge key={i} variant="secondary">{d.trim()}</Badge>
                        ))
                      : <span className="text-sm text-muted-foreground">None recorded</span>
                    }
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Insurance */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-500" />
                  Insurance Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                {patientProfile.insuranceProvider ? (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Provider: </span>
                    <span className="font-medium">{patientProfile.insuranceProvider}</span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No insurance information on file.</p>
                )}
              </CardContent>
            </Card>

            {/* Family Members */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-500" />
                    Family Members
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setShowLinkFamily(!showLinkFamily)}>
                    <Plus className="w-4 h-4 mr-1" />
                    Link Member
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {showLinkFamily && (
                  <div className="flex gap-2 p-3 bg-muted/50 rounded-lg">
                    <Input
                      placeholder="Family member's 10-digit phone number"
                      value={familyMemberPhone}
                      onChange={(e) => setFamilyMemberPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      inputMode="numeric"
                      maxLength={10}
                    />
                    <Button size="sm" onClick={handleLinkFamily} disabled={isLinking}>
                      {isLinking ? 'Linking...' : 'Link'}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => { setShowLinkFamily(false); setFamilyMemberPhone(''); }}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                {patientProfile.linkedFamilyMembers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No family members linked yet.</p>
                ) : (
                  <div className="space-y-2">
                    {patientProfile.linkedFamilyMembers.map((member, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{member.name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            +91 {member.phoneNumber}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </RoleGuard>
  );
}
