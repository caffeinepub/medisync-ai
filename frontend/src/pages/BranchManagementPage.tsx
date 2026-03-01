import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Building2, Plus, MapPin, Phone, Edit2, Trash2, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  doctorCount: number;
  status: 'active' | 'inactive';
}

const INITIAL_BRANCHES: Branch[] = [
  { id: 'B001', name: 'MediSync - Adyar', address: '12, Gandhi Nagar, Adyar', city: 'Chennai', phone: '+91 44 2345 6789', doctorCount: 5, status: 'active' },
  { id: 'B002', name: 'MediSync - Anna Nagar', address: '45, 2nd Avenue, Anna Nagar', city: 'Chennai', phone: '+91 44 2345 6790', doctorCount: 3, status: 'active' },
  { id: 'B003', name: 'MediSync - T. Nagar', address: '78, Usman Road, T. Nagar', city: 'Chennai', phone: '+91 44 2345 6791', doctorCount: 4, status: 'inactive' },
];

export default function BranchManagementPage() {
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');

  const resetForm = () => {
    setName(''); setAddress(''); setCity(''); setPhone('');
    setShowForm(false); setEditingId(null);
  };

  const handleSave = () => {
    if (!name.trim() || !address.trim() || !city.trim()) {
      toast.error('Name, address, and city are required');
      return;
    }
    if (editingId) {
      setBranches((prev) => prev.map((b) => b.id === editingId ? { ...b, name, address, city, phone } : b));
      toast.success('Branch updated!');
    } else {
      const newBranch: Branch = {
        id: `B${String(branches.length + 1).padStart(3, '0')}`,
        name, address, city, phone,
        doctorCount: 0,
        status: 'active',
      };
      setBranches((prev) => [...prev, newBranch]);
      toast.success('Branch created!');
    }
    resetForm();
  };

  const handleEdit = (branch: Branch) => {
    setName(branch.name); setAddress(branch.address); setCity(branch.city); setPhone(branch.phone);
    setEditingId(branch.id); setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setBranches((prev) => prev.filter((b) => b.id !== id));
    toast.success('Branch removed');
  };

  const handleToggleStatus = (id: string) => {
    setBranches((prev) => prev.map((b) => b.id === id ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b));
  };

  return (
    <RoleGuard allowedRoles={['clinicAdmin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Building2 className="w-6 h-6 text-primary" />
              Branch Management
            </h1>
            <p className="text-muted-foreground">Manage your clinic branches and locations</p>
          </div>
          <Button onClick={() => { resetForm(); setShowForm(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Branch
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Total Branches</p>
            <p className="text-2xl font-bold mt-1">{branches.length}</p>
          </Card>
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Active</p>
            <p className="text-2xl font-bold mt-1 text-emerald-600">{branches.filter((b) => b.status === 'active').length}</p>
          </Card>
          <Card className="stat-card">
            <p className="text-xs text-muted-foreground">Total Doctors</p>
            <p className="text-2xl font-bold mt-1">{branches.reduce((sum, b) => sum + b.doctorCount, 0)}</p>
          </Card>
        </div>

        {/* Form */}
        {showForm && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{editingId ? 'Edit Branch' : 'New Branch'}</CardTitle>
                <Button variant="ghost" size="icon" onClick={resetForm}><X className="w-4 h-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Branch Name *</Label>
                  <Input placeholder="MediSync - Location" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>City *</Label>
                  <Input placeholder="Chennai" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Address *</Label>
                  <Input placeholder="Street address" value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input placeholder="+91 44 XXXX XXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1">
                  <Save className="w-4 h-4 mr-2" />
                  {editingId ? 'Update Branch' : 'Create Branch'}
                </Button>
                <Button variant="outline" onClick={resetForm}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Branch List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches.map((branch) => (
            <Card key={branch.id} className="card-hover">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{branch.name}</h3>
                    <span className="text-xs font-mono text-muted-foreground">{branch.id}</span>
                  </div>
                  <Badge
                    className={`cursor-pointer text-xs ${branch.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}
                    onClick={() => handleToggleStatus(branch.id)}
                  >
                    {branch.status}
                  </Badge>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{branch.address}, {branch.city}</span>
                  </div>
                  {branch.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{branch.phone}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-muted-foreground">{branch.doctorCount} doctors assigned</span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(branch)}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => handleDelete(branch.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </RoleGuard>
  );
}
