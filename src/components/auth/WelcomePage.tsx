import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Airplane,
  Microphone,
  ChartBar,
  Globe,
  ShieldCheck,
  Lightning,
  ArrowRight,
  Check
} from '@phosphor-icons/react'
import LoginForm from './LoginForm'
import SignUpForm from './SignUpForm'

interface WelcomePageProps {
  onComplete: () => void
}

export default function WelcomePage({ onComplete }: WelcomePageProps) {
  const [step, setStep] = useState<'welcome' | 'features' | 'auth'>('welcome')
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')

  const features = [
    {
      icon: Microphone,
      title: 'Accent-Agnostic Recognition',
      description: 'Advanced speech recognition handling 50+ global accents and dialects with ICAO phraseology support'
    },
    {
      icon: Globe,
      title: 'Multi-Channel Processing',
      description: 'Robust VHF and HF communications processing with noise handling and signal degradation adaptation'
    },
    {
      icon: ChartBar,
      title: 'Real-Time Analytics',
      description: 'Comprehensive performance monitoring with confidence scoring and command extraction validation'
    },
    {
      icon: ShieldCheck,
      title: 'Safety-Critical Design',
      description: 'Zero-tolerance error handling with explicit uncertainty flagging and low-confidence alerts'
    },
    {
      icon: Lightning,
      title: 'AI-Powered Extraction',
      description: 'Intelligent command and intent extraction transforming voice into structured ATM data'
    }
  ]

  const handleSkip = () => {
    onComplete()
  }

  const handleAuthSuccess = () => {
    onComplete()
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 radar-grid opacity-30" />
      
      <div className="absolute top-10 right-10 opacity-20">
        <Airplane size={200} weight="thin" className="text-accent" />
      </div>

      <AnimatePresence mode="wait">
        {step === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl w-full relative z-10"
          >
            <Card className="aerospace-card p-12 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.6 }}
                className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-accent/20 mb-6"
              >
                <Airplane size={48} weight="bold" className="text-accent" />
              </motion.div>

              <h1 className="text-4xl font-bold mb-4 tracking-tight">
                AIR Lab ATC Platform
              </h1>
              
              <p className="text-xl text-muted-foreground mb-2">
                Voice Command Recognition & Translation
              </p>
              
              <p className="text-sm text-muted-foreground max-w-2xl mx-auto mb-8">
                Advanced accent-agnostic speech recognition system for air traffic control communications.
                Transform voice into structured, actionable ATM data with precision and confidence.
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8 text-sm">
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="text-2xl font-bold text-accent mb-1">50+</div>
                  <div className="text-muted-foreground">Accent Profiles</div>
                </div>
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="text-2xl font-bold text-accent mb-1">15+</div>
                  <div className="text-muted-foreground">Languages</div>
                </div>
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="text-2xl font-bold text-accent mb-1">70%+</div>
                  <div className="text-muted-foreground">Target Accuracy</div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button
                  size="lg"
                  onClick={() => setStep('features')}
                  className="gap-2"
                >
                  Get Started
                  <ArrowRight size={20} weight="bold" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleSkip}
                >
                  Skip Tour
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 'features' && (
          <motion.div
            key="features"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="max-w-5xl w-full relative z-10"
          >
            <Card className="aerospace-card p-10">
              <h2 className="text-3xl font-bold mb-3 text-center">
                Platform Capabilities
              </h2>
              <p className="text-muted-foreground text-center mb-8">
                Explore the features designed for safety-critical ATC operations
              </p>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {features.map((feature, index) => {
                  const Icon = feature.icon
                  return (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-6 rounded-lg bg-card border border-border hover:border-accent/50 transition-all group"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/30 transition-colors">
                          <Icon size={24} weight="bold" className="text-accent" />
                        </div>
                        <div>
                          <h3 className="font-semibold mb-2 flex items-center gap-2">
                            {feature.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              <div className="bg-muted/50 rounded-lg p-6 mb-8">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Check size={20} weight="bold" className="text-accent" />
                  What You'll Get Access To
                </h3>
                <ul className="grid md:grid-cols-2 gap-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    Real-time voice command processing
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    Batch audio file processing
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    Advanced analytics dashboard
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    Command history & search
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    Quality assurance workflows
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    Training mode & dialect datasets
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    AI chatbot assistance
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-accent mt-0.5 flex-shrink-0" />
                    Collaboration & export tools
                  </li>
                </ul>
              </div>

              <div className="flex gap-4 justify-center">
                <Button
                  size="lg"
                  onClick={() => setStep('auth')}
                  className="gap-2"
                >
                  Continue to Sign In
                  <ArrowRight size={20} weight="bold" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleSkip}
                >
                  Skip to Platform
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 'auth' && (
          <motion.div
            key="auth"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="max-w-md w-full relative z-10"
          >
            <Card className="aerospace-card p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20">
                  <Airplane size={32} weight="bold" className="text-accent" />
                </div>
              </div>

              <h2 className="text-2xl font-bold mb-2 text-center">
                {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-sm text-muted-foreground text-center mb-6">
                {authMode === 'login'
                  ? 'Sign in to access the ATC platform'
                  : 'Register for platform access'}
              </p>

              {authMode === 'login' ? (
                <LoginForm onSuccess={handleAuthSuccess} />
              ) : (
                <SignUpForm onSuccess={handleAuthSuccess} />
              )}

              <div className="mt-6 text-center">
                <button
                  onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  {authMode === 'login'
                    ? "Don't have an account? Sign up"
                    : 'Already have an account? Sign in'}
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-border text-center">
                <button
                  onClick={handleSkip}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Continue as guest →
                </button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
