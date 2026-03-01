import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Phone, Shield, Clock, Heart } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';

export default function LoginPage() {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const navigate = useNavigate();

  const validateMobile = (value: string) => /^\d{10}$/.test(value);

  const handleSignIn = async () => {
    setError('');
    if (!mobile.trim()) {
      setError('Please enter your mobile number.');
      return;
    }
    if (!validateMobile(mobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setIsSigningIn(true);
    try {
      sessionStorage.setItem('medisync_mobile_session', mobile);
      localStorage.setItem('medisync_mobile', mobile);
      navigate({ to: '/' });
    } catch {
      setError('Sign in failed. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const features = [
    {
      icon: <Shield className="w-5 h-5 text-teal-600" />,
      title: 'Secure & Private',
      desc: 'Your health data is encrypted and protected.',
    },
    {
      icon: <Clock className="w-5 h-5 text-teal-600" />,
      title: '24/7 Access',
      desc: 'Book appointments anytime, anywhere.',
    },
    {
      icon: <Heart className="w-5 h-5 text-teal-600" />,
      title: 'Personalised Care',
      desc: 'Tailored health plans for you and your family.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left panel - hero */}
      <div
        className="hidden md:flex md:w-1/2 flex-col justify-between p-10 bg-cover bg-center relative"
        style={{ backgroundImage: "url('/assets/generated/clinic-hero-bg.dim_1440x900.png')" }}
      >
        <div className="absolute inset-0 bg-teal-900/70" />
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/generated/medisync-logo.dim_256x256.png" alt="MediSync AI" className="w-12 h-12 rounded-xl" />
            <span className="text-white text-2xl font-bold tracking-tight">MediSync AI</span>
          </div>
          <div>
            <h1 className="text-white text-4xl font-extrabold leading-tight mb-4">
              Your Health,<br />Intelligently Managed
            </h1>
            <p className="text-teal-100 text-lg mb-8">
              Connect with top doctors, manage appointments, and access your health records — all in one place.
            </p>
            <div className="space-y-4">
              {features.map((f) => (
                <div key={f.title} className="flex items-start gap-3 bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                  <div className="mt-0.5 bg-white/20 rounded-lg p-1.5">{f.icon}</div>
                  <div>
                    <div className="text-white font-semibold text-sm">{f.title}</div>
                    <div className="text-teal-100 text-xs">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-teal-200 text-xs">
            © {new Date().getFullYear()} MediSync AI. Built with{' '}
            <span className="text-red-400">♥</span> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'medisync-ai')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-teal-100 hover:text-white"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-background px-4 py-12">
        {/* Mobile logo */}
        <div className="flex md:hidden items-center gap-2 mb-8">
          <img src="/assets/generated/medisync-logo.dim_256x256.png" alt="MediSync AI" className="w-10 h-10 rounded-xl" />
          <span className="text-foreground text-xl font-bold tracking-tight">MediSync AI</span>
        </div>

        <Card className="w-full max-w-md shadow-xl border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-2xl font-extrabold text-foreground">
              Sign in to MediSync
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter your mobile number to access your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="mobile" className="text-foreground font-medium">
                Mobile Number
              </Label>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 px-3 py-2 rounded-lg bg-muted text-muted-foreground text-sm font-medium border border-border select-none">
                  <Phone className="w-4 h-4" />
                  +91
                </span>
                <Input
                  id="mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSignIn();
                  }}
                  className="flex-1"
                  disabled={isSigningIn}
                  autoFocus
                />
              </div>
              {error && (
                <p className="text-destructive text-sm mt-1">{error}</p>
              )}
            </div>

            <Button
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold text-base py-2.5 rounded-xl transition-colors"
              onClick={handleSignIn}
              disabled={isSigningIn}
              type="button"
            >
              {isSigningIn ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Mobile footer */}
        <p className="md:hidden mt-8 text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()} MediSync AI. Built with{' '}
          <span className="text-red-400">♥</span> using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'medisync-ai')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-teal-600 hover:text-teal-800"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
