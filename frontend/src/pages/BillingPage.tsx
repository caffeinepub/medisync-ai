import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { CreditCard, FileText, Plus, Download, Filter } from 'lucide-react';
import { toast } from 'sonner';
import RoleGuard from '../components/RoleGuard';

type PaymentStatus = 'paid' | 'unpaid' | 'partial';

interface Invoice {
  id: string;
  patientName: string;
  serviceType: string;
  amount: number;
  gst: number;
  total: number;
  status: PaymentStatus;
  date: string;
}

const MOCK_INVOICES: Invoice[] = [
  { id: 'INV-001', patientName: 'Ramesh Kumar', serviceType: 'OPD Consultation', amount: 500, gst: 90, total: 590, status: 'paid', date: '2026-02-25' },
  { id: 'INV-002', patientName: 'Priya Nair', serviceType: 'Home Visit - Physiotherapy', amount: 1200, gst: 216, total: 1416, status: 'unpaid', date: '2026-02-26' },
  { id: 'INV-003', patientName: 'Suresh Babu', serviceType: 'Online Consultation', amount: 400, gst: 72, total: 472, status: 'partial', date: '2026-02-27' },
  { id: 'INV-004', patientName: 'Meena Iyer', serviceType: 'IPD - Day 3', amount: 3500, gst: 630, total: 4130, status: 'unpaid', date: '2026-02-28' },
];

const STATUS_COLORS: Record<PaymentStatus, string> = {
  paid: 'bg-emerald-100 text-emerald-700',
  unpaid: 'bg-red-100 text-red-700',
  partial: 'bg-orange-100 text-orange-700',
};

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewInvoice, setShowNewInvoice] = useState(false);
  const [newPatient, setNewPatient] = useState('');
  const [newService, setNewService] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const GST_RATE = 0.18;

  const filteredInvoices = invoices.filter((inv) => {
    const matchesStatus = filterStatus === 'all' || inv.status === filterStatus;
    const matchesSearch = inv.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalRevenue = invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + i.total, 0);
  const pendingAmount = invoices.filter((i) => i.status !== 'paid').reduce((sum, i) => sum + i.total, 0);

  const handleStatusUpdate = (id: string, status: PaymentStatus) => {
    setInvoices((prev) => prev.map((inv) => inv.id === id ? { ...inv, status } : inv));
    toast.success(`Invoice ${id} marked as ${status}`);
  };

  const handleCreateInvoice = () => {
    if (!newPatient || !newService || !newAmount) {
      toast.error('Please fill in all fields');
      return;
    }
    const amount = parseFloat(newAmount);
    const gst = Math.round(amount * GST_RATE);
    const newInv: Invoice = {
      id: `INV-${String(invoices.length + 1).padStart(3, '0')}`,
      patientName: newPatient,
      serviceType: newService,
      amount,
      gst,
      total: amount + gst,
      status: 'unpaid',
      date: new Date().toISOString().split('T')[0],
    };
    setInvoices((prev) => [newInv, ...prev]);
    toast.success('Invoice created!');
    setShowNewInvoice(false);
    setNewPatient(''); setNewService(''); setNewAmount('');
  };

  return (
    <RoleGuard allowedRoles={['staff', 'clinicAdmin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold">Billing & Payments</h1>
            <p className="text-muted-foreground">Manage invoices and payment status</p>
          </div>
          <Button onClick={() => setShowNewInvoice(!showNewInvoice)}>
            <Plus className="w-4 h-4 mr-2" />
            New Invoice
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="stat-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Collected</p>
                <p className="text-xl font-display font-bold">₹{totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </Card>
          <Card className="stat-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending Amount</p>
                <p className="text-xl font-display font-bold">₹{pendingAmount.toLocaleString()}</p>
              </div>
            </div>
          </Card>
          <Card className="stat-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Invoices</p>
                <p className="text-xl font-display font-bold">{invoices.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* New Invoice Form */}
        {showNewInvoice && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Create New Invoice</CardTitle>
              <CardDescription>GST at 18% will be calculated automatically</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Patient Name</Label>
                  <Input placeholder="Patient name" value={newPatient} onChange={(e) => setNewPatient(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Service Type</Label>
                  <Input placeholder="e.g., OPD Consultation" value={newService} onChange={(e) => setNewService(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Amount (₹, before GST)</Label>
                  <Input type="number" placeholder="500" value={newAmount} onChange={(e) => setNewAmount(e.target.value)} />
                </div>
              </div>
              {newAmount && (
                <div className="p-3 rounded-lg bg-muted/50 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Base Amount</span><span>₹{parseFloat(newAmount || '0').toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>GST (18%)</span><span>₹{Math.round(parseFloat(newAmount || '0') * GST_RATE).toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>₹{Math.round(parseFloat(newAmount || '0') * (1 + GST_RATE)).toLocaleString()}</span>
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <Button onClick={handleCreateInvoice} className="flex-1">Create Invoice</Button>
                <Button variant="outline" onClick={() => setShowNewInvoice(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Search by patient or invoice ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Invoice List */}
        <div className="space-y-3">
          {filteredInvoices.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">No invoices found.</CardContent></Card>
          ) : (
            filteredInvoices.map((inv) => (
              <Card key={inv.id} className="card-hover">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-muted-foreground">{inv.id}</span>
                        <Badge className={`text-xs ${STATUS_COLORS[inv.status]}`}>{inv.status}</Badge>
                      </div>
                      <p className="font-semibold">{inv.patientName}</p>
                      <p className="text-sm text-muted-foreground">{inv.serviceType} · {inv.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">₹{inv.total.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">incl. GST ₹{inv.gst}</p>
                    </div>
                    <div className="flex gap-2">
                      {inv.status !== 'paid' && (
                        <Button size="sm" variant="outline" className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                          onClick={() => handleStatusUpdate(inv.id, 'paid')}>
                          Mark Paid
                        </Button>
                      )}
                      {inv.status === 'unpaid' && (
                        <Button size="sm" variant="outline" className="text-orange-700 border-orange-300 hover:bg-orange-50"
                          onClick={() => handleStatusUpdate(inv.id, 'partial')}>
                          Partial
                        </Button>
                      )}
                      <Button size="sm" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </RoleGuard>
  );
}
