import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "wouter";
import { useSEO } from "@/components/seo";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Brain,
  BookOpen,
  Target,
  Clock,
  TrendingUp,
  Zap,
  ChevronRight,
  ArrowLeft,
  BarChart3,
  Play,
  Star,
  LogOut,
  User,
  FileText,
  Timer,
  Lock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import type { TestType } from "@shared/schema";
import { mockExamConfigs, formatDuration } from "@shared/mockExamConfig";

const testColors: Record<string, string> = {
  sat: "from-blue-500 to-indigo-600",
  act: "from-emerald-500 to-teal-600",
  gre: "from-purple-500 to-violet-600",
  mcat: "from-rose-500 to-pink-600",
  toefl: "from-amber-500 to-orange-600",
};

const testBgColors: Record<string, string> = {
  sat: "bg-blue-500/10",
  act: "bg-emerald-500/10",
  gre: "bg-purple-500/10",
  mcat: "bg-rose-500/10",
  toefl: "bg-amber-500/10",
};

const studyModes = [
  {
    icon: BookOpen,
    title: "Learning Mode",
    desc: "Study at your own pace with hints and explanations",
    mode: "learning",
    color: "text-blue-500",
  },
  {
    icon: Target,
    title: "Exam Mode",
    desc: "Simulate real test conditions with strict timing",
    mode: "exam",
    color: "text-emerald-500",
  },
  {
    icon: Zap,
    title: "Pressure Mode",
    desc: "Accelerated timing to build speed and resilience",
    mode: "pressure",
    color: "text-amber-500",
  },
  {
    icon: Clock,
    title: "Fatigue Mode",
    desc: "Extended sessions to train endurance and focus",
    mode: "fatigue",
    color: "text-rose-500",
  },
];

export default function DashboardPage() {
  const { user, logoutMutation } = useAuth();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const selectedTestSlug = params.get("test");

  useSEO({
    title: selectedTestSlug
      ? `${selectedTestSlug.toUpperCase()} Study Dashboard | CogniTest`
      : "Test Preparation Dashboard | CogniTest",
    description: "Choose your test type and study mode. Track your progress with AI-powered cognitive profiling for SAT, ACT, GRE, MCAT, and TOEFL preparation.",
    keywords: "test dashboard, study modes, SAT practice, ACT practice, GRE practice, MCAT practice, TOEFL practice, adaptive learning",
    canonical: "/dashboard",
  });

  const { data: testTypes, isLoading } = useQuery<TestType[]>({
    queryKey: ["/api/test-types"],
  });

  const selectedTest = testTypes?.find((t) => t.slug === selectedTestSlug);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-48 mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (selectedTest) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <Button variant="ghost" size="icon" data-testid="button-back">
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                </Link>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${testColors[selectedTest.slug]} flex items-center justify-center`}>
                    <span className="text-lg font-bold text-white">{selectedTest.name[0]}</span>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold" data-testid="text-test-name">{selectedTest.name} Preparation</h1>
                    <p className="text-sm text-muted-foreground">{selectedTest.description}</p>
                  </div>
                </div>
              </div>
              <Link href={`/profile?test=${selectedTest.slug}`}>
                <Button variant="outline" size="sm" data-testid="button-view-profile">
                  <BarChart3 className="w-4 h-4 mr-2" /> Cognitive Profile
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Questions Attempted", value: "0", icon: BookOpen },
              { label: "Accuracy", value: "--", icon: Target },
              { label: "Study Time", value: "0h", icon: Clock },
              { label: "Score Estimate", value: "--", icon: TrendingUp },
            ].map((stat, i) => (
              <Card key={i} className="p-4" data-testid={`card-stat-${i}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-md ${testBgColors[selectedTest.slug]} flex items-center justify-center`}>
                    <stat.icon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="text-lg font-bold">{stat.value}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Test Info & Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <Card className="p-6" data-testid="card-test-info">
                <h2 className="text-lg font-semibold mb-3">About {selectedTest.name}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{selectedTest.fullDescription}</p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Total Score</p>
                    <p className="font-bold">{selectedTest.totalScore}</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Duration</p>
                    <p className="font-bold">{selectedTest.duration}</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Questions</p>
                    <p className="font-bold">{selectedTest.questionCount}</p>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6" data-testid="card-sections">
              <h2 className="text-lg font-semibold mb-3">Test Sections</h2>
              <div className="space-y-3">
                {selectedTest.sections.map((section, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${testColors[selectedTest.slug]}`} />
                      <span className="text-sm font-medium">{section}</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">--</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Free Trial Banner */}
          {!user?.subscriptionStatus || user.subscriptionStatus !== "active" ? (
            <Card className="p-5 mb-6 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20" data-testid="card-free-trial-banner">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-amber-700 dark:text-amber-400">Free Trial — 5 Sample Questions per Session</p>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      You're on the free trial. Each practice session includes 5 AI-generated questions. Subscribe to unlock unlimited sessions, full mock exams, and AI coaching.
                    </p>
                  </div>
                </div>
                <Link href="/checkout?plan=starter">
                  <Button size="sm" className="bg-amber-600 hover:bg-amber-700 flex-shrink-0" data-testid="button-upgrade-trial">
                    <Star className="w-4 h-4 mr-1" /> Upgrade Now
                  </Button>
                </Link>
              </div>
            </Card>
          ) : null}

          {/* Study Modes */}
          <h2 className="text-lg font-semibold mb-4">Choose Your Study Mode</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {studyModes.map((mode) => (
              <Link key={mode.mode} href={`/practice?test=${selectedTest.slug}&mode=${mode.mode}&section=${encodeURIComponent(selectedTest.sections[0])}`}>
                <Card className="p-5 hover-elevate cursor-pointer h-full" data-testid={`card-mode-${mode.mode}`}>
                  <mode.icon className={`w-8 h-8 ${mode.color} mb-3`} />
                  <h3 className="font-semibold mb-1">{mode.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{mode.desc}</p>
                </Card>
              </Link>
            ))}
          </div>

          {/* Full Mock Exam */}
          {mockExamConfigs[selectedTest.slug] && (
            <Card className={`p-6 mb-6 ${user?.subscriptionStatus === "active" ? "bg-gradient-to-r from-indigo-500/5 to-purple-500/10 border-indigo-500/20" : "border-dashed opacity-80"}`} data-testid="card-mock-exam">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${user?.subscriptionStatus === "active" ? "bg-indigo-500/10" : "bg-muted"}`}>
                    {user?.subscriptionStatus === "active" ? (
                      <FileText className="w-6 h-6 text-indigo-500" />
                    ) : (
                      <Lock className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">Full Mock Exam</h3>
                      {user?.subscriptionStatus !== "active" && (
                        <Badge variant="secondary" className="text-xs">Subscribers Only</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {mockExamConfigs[selectedTest.slug].totalQuestions} questions · {formatDuration(mockExamConfigs[selectedTest.slug].totalTimeMinutes)} · {mockExamConfigs[selectedTest.slug].sections.length} timed sections — real test conditions
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      100+ unique exams available with AI-generated questions
                    </p>
                  </div>
                </div>
                {user?.subscriptionStatus === "active" ? (
                  <Link href={`/mock-exam?test=${selectedTest.slug}`}>
                    <Button className="bg-indigo-600 hover:bg-indigo-700" data-testid="button-mock-exam">
                      <Timer className="w-4 h-4 mr-2" /> Start Mock Exam
                    </Button>
                  </Link>
                ) : (
                  <Link href="/checkout?plan=starter">
                    <Button variant="outline" data-testid="button-mock-exam-upgrade">
                      <Star className="w-4 h-4 mr-2" /> Upgrade to Access
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          )}

          {/* Quick Start */}
          <Card className="p-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20" data-testid="card-quick-start">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Play className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Quick Practice Session</h3>
                  <p className="text-sm text-muted-foreground">
                    10 AI-selected questions based on your cognitive profile
                  </p>
                </div>
              </div>
              <Link href={`/practice?test=${selectedTest.slug}&mode=learning&section=${encodeURIComponent(selectedTest.sections[0])}`}>
                <Button data-testid="button-quick-practice">
                  Start Practice <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold" data-testid="text-dashboard-title">CogniTest Dashboard</h1>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mr-2">
                  <User className="w-4 h-4" />
                  <span data-testid="text-user-name">{user.name}</span>
                  {user.planName && (
                    <Badge variant="secondary" className="text-xs" data-testid="badge-plan">{user.planName}</Badge>
                  )}
                </div>
              )}
              <Link href="/">
                <Button variant="outline" size="sm" data-testid="button-home">Home</Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logoutMutation.mutate()}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-1" /> Log Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-1" data-testid="text-welcome">Welcome{user ? `, ${user.name.split(" ")[0]}` : ""}</h2>
          <p className="text-muted-foreground">Select a test to begin your AI-powered preparation journey.</p>
        </div>

        {/* Free Trial Banner on Home */}
        {(!user?.subscriptionStatus || user.subscriptionStatus !== "active") && (
          <Card className="p-5 mb-8 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20" data-testid="card-home-trial-banner">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-amber-700 dark:text-amber-400">You're on the Free Trial</p>
                  <p className="text-sm text-muted-foreground">
                    Try 5 free sample questions on any test. Subscribe to unlock unlimited sessions, full mock exams, and AI coaching for all 5 tests.
                  </p>
                </div>
              </div>
              <Link href="/checkout?plan=starter">
                <Button size="sm" className="bg-amber-600 hover:bg-amber-700 flex-shrink-0" data-testid="button-upgrade-home">
                  <Star className="w-4 h-4 mr-1" /> Upgrade — From $19.99/mo
                </Button>
              </Link>
            </div>
          </Card>
        )}

        {/* Test Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {testTypes?.map((test) => (
            <Link key={test.id} href={`/dashboard?test=${test.slug}`}>
              <Card className="p-6 hover-elevate cursor-pointer h-full" data-testid={`card-test-select-${test.slug}`}>
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${testColors[test.slug]} flex items-center justify-center mb-4`}>
                  <span className="text-2xl font-bold text-white">{test.name[0]}</span>
                </div>
                <h3 className="text-lg font-bold mb-1">{test.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{test.description}</p>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{test.duration}</span>
                  <span>{test.questionCount} questions</span>
                </div>
                <div className="mt-4 flex items-center gap-1 text-sm text-primary font-medium">
                  Start Prep <ChevronRight className="w-4 h-4" />
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* AI Tutor CTA */}
        <Card className="mt-8 p-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20" data-testid="card-ai-tutor">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">AI Study Assistant</h3>
                <p className="text-sm text-muted-foreground">
                  Chat with your AI tutor for personalized study guidance and explanations
                </p>
              </div>
            </div>
            <Link href="/chat">
              <Button data-testid="button-ai-tutor">
                <Zap className="w-4 h-4 mr-2" /> Open AI Tutor
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
