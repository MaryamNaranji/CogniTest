import { useState, useRef, useMemo } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSEO, JsonLd } from "@/components/seo";
import {
  Brain,
  Target,
  Zap,
  Shield,
  BarChart3,
  Clock,
  Users,
  Star,
  ChevronRight,
  Play,
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
} from "lucide-react";

const testTypes = [
  { name: "SAT", color: "from-blue-500 to-indigo-600", desc: "College Admissions", icon: "S" },
  { name: "ACT", color: "from-emerald-500 to-teal-600", desc: "College Readiness", icon: "A" },
  { name: "GRE", color: "from-purple-500 to-violet-600", desc: "Graduate School", icon: "G" },
  { name: "MCAT", color: "from-rose-500 to-pink-600", desc: "Medical School", icon: "M" },
  { name: "TOEFL", color: "from-amber-500 to-orange-600", desc: "English Proficiency", icon: "T" },
];

const features = [
  {
    icon: Brain,
    title: "Cognitive Twin Technology",
    desc: "Our AI creates a digital model of how you think, learn, and make mistakes -- adapting every session to your unique cognitive patterns.",
  },
  {
    icon: Target,
    title: "Error Signature Detection",
    desc: "Instead of just tracking wrong answers, we identify why you make mistakes: misreading, time panic, elimination failures, and more.",
  },
  {
    icon: Zap,
    title: "Predictive Coaching",
    desc: "Get real-time AI interventions before you submit an answer. Our system detects high-risk patterns and coaches you through them.",
  },
  {
    icon: BarChart3,
    title: "Adaptive Exam Simulation",
    desc: "Practice under realistic conditions with adaptive timing, fatigue simulation, and pressure modes tailored to your stress response.",
  },
  {
    icon: BookOpen,
    title: "Explain Like Me",
    desc: "Personalized explanations that match your learning style -- visual, verbal, step-by-step, or analogy-driven.",
  },
  {
    icon: Shield,
    title: "Score Guarantee",
    desc: "Our data-driven approach targets root causes of errors. Students who complete the full program see average score improvements of 200+ points.",
  },
];

const testimonials = [
  {
    name: "Sarah Chen",
    test: "SAT",
    score: "1560",
    image: "/images/student-1.png",
    quote: "CogniTest identified that I was making 'time panic' errors on the math section. After targeted practice with their fatigue mode, I improved by 180 points.",
  },
  {
    name: "Marcus Johnson",
    test: "GRE",
    score: "335",
    image: "/images/student-2.png",
    quote: "The Cognitive Twin feature is incredible. It knew I would struggle with certain question types before I even saw them and coached me through the patterns.",
  },
  {
    name: "Priya Sharma",
    test: "MCAT",
    score: "521",
    image: "/images/student-3.png",
    quote: "I tried three other prep platforms before CogniTest. None of them understood WHY I was getting questions wrong. This platform changed everything.",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    features: ["1 test type", "Basic diagnostic", "500 practice questions", "Progress tracking", "Email support"],
    popular: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    features: [
      "All 5 test types",
      "Full Cognitive Twin",
      "Unlimited questions",
      "Predictive coaching",
      "Adaptive simulations",
      "Priority support",
    ],
    popular: true,
  },
  {
    name: "Elite",
    price: "$99",
    period: "/month",
    features: [
      "Everything in Pro",
      "1-on-1 AI tutoring sessions",
      "Custom study plans",
      "Score guarantee",
      "Parent dashboard",
      "24/7 support",
    ],
    popular: false,
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  useSEO({
    title: "CogniTest - AI-Powered Test Preparation | SAT, ACT, GRE, MCAT, TOEFL",
    description: "CogniTest uses Cognitive Twin AI technology to learn how you think, predict your mistakes, and adapt every practice session. Prepare for SAT, ACT, GRE, MCAT, and TOEFL with personalized AI coaching.",
    keywords: "SAT prep, ACT prep, GRE prep, MCAT prep, TOEFL prep, AI test preparation, cognitive twin, adaptive learning, test coaching, exam preparation, study platform, practice tests",
    ogTitle: "CogniTest - Your AI Brain Twin for Test Mastery",
    ogDescription: "AI-powered test preparation that learns how you think. Personalized coaching for SAT, ACT, GRE, MCAT, and TOEFL with cognitive profiling and predictive error detection.",
    canonical: "/",
  });

  const jsonLdData = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CogniTest",
    "url": "https://mycognitest.com",
    "description": "AI-powered test preparation platform with Cognitive Twin technology for SAT, ACT, GRE, MCAT, and TOEFL.",
    "applicationCategory": "EducationalApplication",
    "operatingSystem": "Web",
    "offers": [
      { "@type": "Offer", "name": "Starter", "price": "29", "priceCurrency": "USD", "description": "1 test type, basic diagnostic, 500 practice questions" },
      { "@type": "Offer", "name": "Pro", "price": "49", "priceCurrency": "USD", "description": "All 5 test types, full Cognitive Twin, unlimited questions" },
      { "@type": "Offer", "name": "Elite", "price": "99", "priceCurrency": "USD", "description": "Everything in Pro plus 1-on-1 AI tutoring and score guarantee" },
    ],
    "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.9", "reviewCount": "12000", "bestRating": "5" },
  }), []);

  const handlePlayVideo = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setVideoPlaying(true);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={jsonLdData} />
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight" data-testid="text-brand-name">CogniTest</span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-muted-foreground transition-colors" data-testid="link-features">Features</a>
              <a href="#tests" className="text-sm text-muted-foreground transition-colors" data-testid="link-tests">Tests</a>
              <a href="#pricing" className="text-sm text-muted-foreground transition-colors" data-testid="link-pricing">Pricing</a>
              <a href="#testimonials" className="text-sm text-muted-foreground transition-colors" data-testid="link-testimonials">Testimonials</a>
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Link href="/login">
                <Button variant="outline" size="sm" data-testid="button-login">Log In</Button>
              </Link>
              <Link href="/try">
                <Button size="sm" data-testid="button-get-started">Try 5 Free Questions</Button>
              </Link>
            </div>

            <Button
              size="icon"
              variant="ghost"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-background/95 backdrop-blur-xl">
            <div className="px-4 py-4 space-y-3">
              <a href="#features" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#tests" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Tests</a>
              <a href="#pricing" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
              <a href="#testimonials" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Testimonials</a>
              <Link href="/try">
                <Button className="w-full mt-2" size="sm">Try 5 Free Questions</Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0">
          <img src="/images/hero-bg.png" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-6" data-testid="badge-ai-powered">
              <Sparkles className="w-3 h-3 mr-1" /> AI-Powered Test Preparation
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-tight mb-6" data-testid="text-hero-title">
              Your AI Brain Twin for{" "}
              <span className="bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent">
                Test Mastery
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed" data-testid="text-hero-description">
              CogniTest learns how you think, predicts your mistakes before they happen, and adapts every practice session to your unique cognitive patterns. Prepare for SAT, ACT, GRE, MCAT, and TOEFL with AI that truly understands you.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link href="/try">
                <Button size="lg" className="text-base px-8" data-testid="button-start-free-trial">
                  Try 5 Free Questions <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <a href="#demo">
                <Button size="lg" variant="outline" className="text-base px-8" data-testid="button-watch-demo">
                  <Play className="w-4 h-4 mr-2" /> Watch Demo
                </Button>
              </a>
            </div>

            <div className="flex items-center justify-center gap-6 flex-wrap text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> No account needed to try
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Cancel anytime
              </span>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-16 relative max-w-5xl mx-auto">
            <div className="rounded-xl overflow-hidden border border-border/50 shadow-2xl">
              <img src="/images/dashboard-preview.png" alt="CogniTest Dashboard" className="w-full" data-testid="img-dashboard-preview" />
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-sm rounded-full px-6 py-2 border border-border/50">
              <p className="text-xs text-muted-foreground">Trusted by <strong>50,000+</strong> students worldwide</p>
            </div>
          </div>
        </div>
      </section>

      {/* Test Types */}
      <section id="tests" className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              <GraduationCap className="w-3 h-3 mr-1" /> Comprehensive Coverage
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-tests-title">
              Master Any Standardized Test
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              One platform, five major tests. Each powered by the same revolutionary Cognitive Twin technology, customized for the unique demands of every exam.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {testTypes.map((test) => (
              <Link key={test.name} href={`/dashboard?test=${test.name.toLowerCase()}`}>
                <Card className="p-6 text-center hover-elevate cursor-pointer group" data-testid={`card-test-${test.name.toLowerCase()}`}>
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${test.color} flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-105`}>
                    <span className="text-2xl font-bold text-white">{test.icon}</span>
                  </div>
                  <h3 className="text-lg font-bold mb-1">{test.name}</h3>
                  <p className="text-sm text-muted-foreground">{test.desc}</p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              <Zap className="w-3 h-3 mr-1" /> Revolutionary Technology
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-features-title">
              Not Just Another Test Prep Platform
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Traditional platforms tell you what you got wrong. CogniTest understands why you got it wrong and prevents it from happening again.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Card key={i} className="p-6 hover-elevate" data-testid={`card-feature-${i}`}>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Cognitive Twin Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">
                <Brain className="w-3 h-3 mr-1" /> Core Innovation
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6" data-testid="text-cognitive-title">
                Meet Your Cognitive Twin
              </h2>
              <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
                Your Cognitive Twin is an AI model that captures everything about how you learn: your concept mastery, error patterns, pacing behavior, and reasoning style. It evolves with every question you answer.
              </p>

              <div className="space-y-4">
                {[
                  { title: "Skill Mastery Mapping", desc: "Tracks your understanding across every topic and subtopic" },
                  { title: "Error Fingerprint", desc: "Identifies cognitive patterns behind mistakes: misreading, time panic, overconfidence" },
                  { title: "Pacing Profile", desc: "Models how speed and accuracy change under different conditions" },
                  { title: "Learning Style", desc: "Adapts explanations to match how you best understand concepts" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="rounded-xl overflow-hidden border border-border/50">
                <img src="/images/cognitive-twin.png" alt="Cognitive Twin Visualization" className="w-full" data-testid="img-cognitive-twin" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Video Section */}
      <section id="demo" className="py-24 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">
              <Play className="w-3 h-3 mr-1" /> See It In Action
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-demo-title">
              Discover How CogniTest Prepares You to Succeed
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Hear directly from our team about what CogniTest is, how to get the most out of the platform, and why thousands of students trust it to boost their test scores.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative rounded-xl overflow-hidden border border-border/50 shadow-2xl bg-black aspect-video">
              <video
                ref={videoRef}
                src="/videos/app-demo.mp4"
                className="w-full h-full object-cover"
                controls={videoPlaying}
                onEnded={() => setVideoPlaying(false)}
                data-testid="video-demo"
              />
              {!videoPlaying && (
                <button
                  onClick={handlePlayVideo}
                  className="absolute inset-0 flex items-center justify-center bg-black/30 group cursor-pointer"
                  data-testid="button-play-demo"
                >
                  <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center transition-transform group-hover:scale-110">
                    <Play className="w-8 h-8 text-primary ml-1" />
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Why Subscribe Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              <Star className="w-3 h-3 mr-1" /> Why CogniTest
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-why-subscribe-title">
              Why Subscribe to CogniTest?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Your test score determines your future. Don't leave it to chance with outdated study methods.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              {
                icon: Target,
                title: "Target Root Causes, Not Symptoms",
                desc: "Other platforms tell you to 'study more algebra.' We tell you that you're making elimination failures under time pressure on quadratic word problems -- and fix that specific pattern.",
              },
              {
                icon: Clock,
                title: "Learn Faster, Not Longer",
                desc: "Our AI optimizes every practice session for maximum score improvement. Students report 40% faster preparation time compared to traditional methods.",
              },
              {
                icon: Shield,
                title: "Build Real Test-Day Confidence",
                desc: "Our adaptive simulation engine prepares you for the actual exam experience: timing pressure, fatigue, and all. No surprises on test day.",
              },
              {
                icon: Users,
                title: "Join a Proven Community",
                desc: "Over 50,000 students have improved their scores with CogniTest. Our average student improves by 200+ points on the SAT and equivalent across other tests.",
              },
            ].map((item, i) => (
              <Card key={i} className="p-6 hover-elevate" data-testid={`card-why-${i}`}>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              <Star className="w-3 h-3 mr-1" /> Success Stories
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-testimonials-title">
              Students Love CogniTest
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Real results from real students who transformed their test preparation journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <Card key={i} className="p-6" data-testid={`card-testimonial-${i}`}>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.image} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-medium text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.test} Score: {t.score}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              <Sparkles className="w-3 h-3 mr-1" /> Simple Pricing
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-pricing-title">
              Invest in Your Future
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Choose the plan that fits your goals. All plans include our core AI technology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <Card
                key={i}
                className={`p-6 relative ${plan.popular ? "ring-2 ring-primary" : ""}`}
                data-testid={`card-pricing-${plan.name.toLowerCase()}`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Most Popular
                  </Badge>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <div key={j} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>

                <Link href={`/signup?plan=${plan.name.toLowerCase()}`}>
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                    data-testid={`button-select-${plan.name.toLowerCase()}`}
                  >
                    Get Started <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" data-testid="text-cta-title">
            Ready to Transform Your Test Prep?
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            Join 50,000+ students who are already using AI-powered cognitive coaching to achieve their dream scores. Start your free trial today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/try">
              <Button size="lg" variant="secondary" className="text-base px-8" data-testid="button-cta-start">
                Try 5 Free Questions <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="text-base px-8 bg-white/10 hover:bg-white/20 border-white/30 text-white" data-testid="button-cta-signup">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-card/50 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold">CogniTest</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                AI-powered test preparation with Cognitive Twin technology. Prepare smarter, not harder.
              </p>
              <div className="space-y-1 text-xs text-muted-foreground">
                <a href="tel:+15712382689" className="flex items-center gap-1.5 hover:text-foreground transition-colors" data-testid="link-footer-phone">
                  <span>📞</span> 1-571-238-2689
                </a>
                <a href="mailto:info@n-aitech.com" className="flex items-center gap-1.5 hover:text-foreground transition-colors" data-testid="link-footer-email">
                  <span>✉️</span> info@n-aitech.com
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Tests</h4>
              <div className="space-y-2">
                {[
                  { label: "SAT Prep", href: "/#tests" },
                  { label: "ACT Prep", href: "/#tests" },
                  { label: "GRE Prep", href: "/#tests" },
                  { label: "MCAT Prep", href: "/#tests" },
                  { label: "TOEFL Prep", href: "/#tests" },
                ].map(({ label, href }) => (
                  <a
                    key={label}
                    href={href}
                    className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid={`link-footer-${label.toLowerCase().replace(" ", "-")}`}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Platform</h4>
              <div className="space-y-2">
                {[
                  { label: "Features", href: "/#features" },
                  { label: "Pricing", href: "/#pricing" },
                  { label: "Testimonials", href: "/#testimonials" },
                  { label: "Free Trial", href: "/try" },
                  { label: "Sign Up", href: "/signup" },
                ].map(({ label, href }) => (
                  <a
                    key={label}
                    href={href}
                    className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid={`link-footer-${label.toLowerCase().replace(" ", "-")}`}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Support</h4>
              <div className="space-y-2">
                {[
                  { label: "Help Center", href: "/support" },
                  { label: "Contact Us", href: "/support#contact" },
                  { label: "Privacy Policy", href: "/privacy" },
                  { label: "Terms of Service", href: "/terms" },
                ].map(({ label, href }) => (
                  <a
                    key={label}
                    href={href}
                    className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid={`link-footer-${label.toLowerCase().replace(/ /g, "-")}`}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t pt-8 text-center">
            <p className="text-sm text-muted-foreground">
              © 2026 CogniTest. All rights reserved. Powered by Cognitive Twin AI Technology.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
