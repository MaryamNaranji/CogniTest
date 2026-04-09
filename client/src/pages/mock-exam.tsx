import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useSearch, Link } from "wouter";
import { useSEO } from "@/components/seo";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import {
  Brain,
  ArrowLeft,
  ChevronRight,
  Clock,
  Target,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  Coffee,
  BarChart3,
  FileText,
  Timer,
  Trophy,
  Pause,
  Lock,
  Star,
} from "lucide-react";
import type { Question } from "@shared/schema";
import { type MockExamConfig, type MockExamSection, formatDuration, mockExamConfigs } from "@shared/mockExamConfig";

type ExamPhase = "overview" | "loading" | "section" | "break" | "results";

interface SectionResult {
  sectionName: string;
  correct: number;
  total: number;
  timeUsed: number;
  answers: Map<number, { selected: number; isCorrect: boolean }>;
}

export default function MockExamPage() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const testSlug = params.get("test") || "sat";

  const config = mockExamConfigs[testSlug];

  useSEO({
    title: `${config?.testName || testSlug.toUpperCase()} Full Mock Exam | CogniTest`,
    description: `Take a full-length ${config?.testName || testSlug.toUpperCase()} mock exam under real test conditions with timed sections and realistic questions.`,
    keywords: `${testSlug.toUpperCase()} mock exam, full length practice test, timed exam simulation`,
    canonical: "/mock-exam",
  });

  const { user } = useAuth();
  const isSubscribed = user?.subscriptionStatus === "active";

  const [phase, setPhase] = useState<ExamPhase>("overview");
  const [examId, setExamId] = useState<number | null>(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [sectionResults, setSectionResults] = useState<SectionResult[]>([]);
  const [currentSectionCorrect, setCurrentSectionCorrect] = useState(0);
  const [currentSectionTotal, setCurrentSectionTotal] = useState(0);
  const [sectionStartTime, setSectionStartTime] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [breakTimeRemaining, setBreakTimeRemaining] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const autoSubmittedRef = useRef(false);
  const breakStartedRef = useRef(false);
  const finishSectionRef = useRef<(() => void) | null>(null);

  const currentSection: MockExamSection | undefined = config?.sections[currentSectionIndex];

  useEffect(() => {
    finishSectionRef.current = () => finishCurrentSection();
  });

  useEffect(() => {
    if (phase !== "section") return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeRemaining((t) => {
        if (t <= 1) {
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            if (timerRef.current) clearInterval(timerRef.current);
            setTimeout(() => finishSectionRef.current?.(), 0);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, currentSectionIndex]);

  useEffect(() => {
    if (phase !== "break") return;
    breakStartedRef.current = false;
    const timer = setInterval(() => {
      setBreakTimeRemaining((t) => {
        if (t <= 1) {
          clearInterval(timer);
          if (!breakStartedRef.current) {
            breakStartedRef.current = true;
            setTimeout(() => startNextSection(), 0);
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, currentSectionIndex]);

  const startExam = async () => {
    try {
      const res = await apiRequest("POST", "/api/mock-exams", { testSlug });
      const exam = await res.json();
      setExamId(exam.id);
      setCurrentSectionIndex(0);
      setSectionResults([]);
      await loadSectionQuestions(0, exam.id);
    } catch (error) {
      console.error("Failed to start exam:", error);
    }
  };

  const loadSectionQuestions = async (sectionIdx: number, eid?: number) => {
    if (!config) return;
    const section = config.sections[sectionIdx];
    setPhase("loading");
    setLoadingMessage(`Preparing ${section.name} section (${section.questionCount} questions)...`);

    try {
      const seenKey = `cognitest_mock_seen_${testSlug}_${section.name}`;
      const seenIds: number[] = JSON.parse(localStorage.getItem(seenKey) || "[]");

      const res = await apiRequest("POST", "/api/mock-exams/generate-section", {
        testSlug,
        section: section.name,
        count: section.questionCount,
        excludeIds: seenIds.slice(-2000),
      });
      const qs: Question[] = await res.json();

      if (qs.length > 0) {
        const newSeenIds = [...seenIds, ...qs.map(q => q.id)].slice(-5000);
        localStorage.setItem(seenKey, JSON.stringify(newSeenIds));
      }

      setQuestions(qs);
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setShowAnswer(false);
      setCurrentSectionCorrect(0);
      setCurrentSectionTotal(0);
      setTimeRemaining(section.timeMinutes * 60);
      setSectionStartTime(Date.now());
      setQuestionStartTime(Date.now());
      autoSubmittedRef.current = false;
      setPhase("section");
    } catch (error) {
      console.error("Failed to load section questions:", error);
      setLoadingMessage("Failed to load questions. Please try again.");
    }
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null || !questions[currentQuestionIndex]) return;

    const question = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === question.correctAnswer;
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);

    setShowAnswer(true);
    setCurrentSectionTotal((t) => t + 1);
    if (isCorrect) setCurrentSectionCorrect((c) => c + 1);

    if (examId) {
      try {
        await apiRequest("POST", `/api/mock-exams/${examId}/respond`, {
          questionId: question.id,
          selectedAnswer,
          sectionIndex: currentSectionIndex,
          sectionName: currentSection?.name || "",
          timeSpent,
          isCorrect,
        });
      } catch (e) {}
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex + 1 >= questions.length) {
      finishCurrentSection();
      return;
    }
    setCurrentQuestionIndex((i) => i + 1);
    setSelectedAnswer(null);
    setShowAnswer(false);
    setQuestionStartTime(Date.now());
  };

  const finishCurrentSection = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const section = config?.sections[currentSectionIndex];
    if (!section) return;

    const timeUsed = Math.round((Date.now() - sectionStartTime) / 1000);
    const result: SectionResult = {
      sectionName: section.name,
      correct: currentSectionCorrect,
      total: currentSectionTotal || questions.length,
      timeUsed,
      answers: new Map(),
    };

    const newResults = [...sectionResults, result];
    setSectionResults(newResults);

    if (examId) {
      try {
        await apiRequest("POST", `/api/mock-exams/${examId}/complete-section`, {
          sectionName: section.name,
          correct: result.correct,
          total: result.total,
          timeUsed,
        });
      } catch (e) {}
    }

    if (currentSectionIndex + 1 >= (config?.sections.length || 0)) {
      if (examId) {
        try {
          await apiRequest("POST", `/api/mock-exams/${examId}/complete`);
        } catch (e) {}
      }
      setPhase("results");
    } else if (section.breakAfter && section.breakAfter > 0) {
      setBreakTimeRemaining(section.breakAfter * 60);
      setPhase("break");
    } else {
      startNextSection();
    }
  };

  const startNextSection = () => {
    if (breakStartedRef.current && phase === "break") return;
    breakStartedRef.current = true;
    const nextIdx = currentSectionIndex + 1;
    setCurrentSectionIndex(nextIdx);
    loadSectionQuestions(nextIdx);
  };

  const formatTimer = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const getTimerColor = () => {
    if (!currentSection) return "text-foreground";
    const totalSeconds = currentSection.timeMinutes * 60;
    const pct = timeRemaining / totalSeconds;
    if (pct <= 0.1) return "text-red-500 animate-pulse";
    if (pct <= 0.25) return "text-amber-500";
    return "text-foreground";
  };

  if (!config) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Test Not Found</h2>
          <p className="text-sm text-muted-foreground mb-4">Mock exam configuration not available for this test.</p>
          <Link href="/dashboard">
            <Button data-testid="button-back-dashboard">Back to Dashboard</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (phase === "overview" && !isSubscribed) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <Link href={`/dashboard?test=${testSlug}`}>
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">{config.testName} Full Mock Exam</h1>
                <p className="text-sm text-muted-foreground">Subscribers only</p>
              </div>
            </div>
          </div>
        </header>
        <div className="max-w-2xl mx-auto px-4 py-12">
          <Card className="p-8 text-center" data-testid="card-mock-exam-paywall">
            <div className="w-20 h-20 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-6">
              <Lock className="w-10 h-10 text-indigo-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Full Mock Exams Require a Subscription</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              You're on the free trial which includes 5 sample questions per session. Subscribe to unlock full-length {config.testName} mock exams with real test conditions.
            </p>
            <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-6 mb-6 text-left">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">{config.testName} Full Mock Exam Includes:</h3>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {config.totalQuestions} questions across {config.sections.length} timed sections</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Real {config.testName} timing: {formatDuration(config.totalTimeMinutes)} total</li>
                {config.sections.map((s, i) => (
                  <li key={i} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {s.name}: {s.questionCount} questions / {formatDuration(s.timeMinutes)}</li>
                ))}
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> 100+ unique exams with AI-generated questions</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Auto-submit when time expires — true test pressure</li>
              </ul>
              <Link href="/checkout?plan=starter">
                <Button className="w-full" size="lg" data-testid="button-upgrade-mock-exam">
                  <Star className="w-4 h-4 mr-2" /> Subscribe to Unlock — From $19.99/mo
                </Button>
              </Link>
            </div>
            <Link href={`/practice?test=${testSlug}&mode=learning&section=${encodeURIComponent(config.sections[0].name)}`}>
              <Button variant="ghost" size="sm" data-testid="button-try-sample">
                Try 5 Free Sample Questions Instead
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  if (phase === "overview") {
    const totalTime = formatDuration(config.totalTimeMinutes);
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <Link href={`/dashboard?test=${testSlug}`}>
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold" data-testid="text-exam-title">{config.testName} Full Mock Exam</h1>
                <p className="text-sm text-muted-foreground">Simulating real test conditions</p>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="p-8 mb-6" data-testid="card-exam-overview">
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">{config.testName} Full-Length Practice Test</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                This mock exam replicates real {config.testName} test conditions including timed sections, 
                real question counts, and automatic section transitions.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold" data-testid="text-total-questions">{config.totalQuestions}</p>
                <p className="text-xs text-muted-foreground">Total Questions</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold" data-testid="text-total-time">{totalTime}</p>
                <p className="text-xs text-muted-foreground">Total Time</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold" data-testid="text-total-sections">{config.sections.length}</p>
                <p className="text-xs text-muted-foreground">Sections</p>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold mb-3">Exam Sections</h3>
              <div className="space-y-3">
                {config.sections.map((section, i) => (
                  <div key={i} className="flex items-center justify-between gap-4 p-4 rounded-lg border bg-card" data-testid={`section-info-${i}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-medium">{section.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {section.questionCount} questions · {formatDuration(section.timeMinutes)}
                        </p>
                      </div>
                    </div>
                    {section.breakAfter && section.breakAfter > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        <Coffee className="w-3 h-3 mr-1" /> {section.breakAfter}min break
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-1">Real Test Conditions</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Each section has a strict countdown timer — unanswered questions count as incorrect</li>
                    <li>• Sections auto-submit when time expires</li>
                    <li>• You cannot go back to previous sections</li>
                    <li>• Breaks between sections mirror the real test schedule</li>
                    <li>• {config.scoringDescription}</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="text-center">
              <Button size="lg" onClick={startExam} data-testid="button-start-exam" className="px-8">
                <Play className="w-5 h-5 mr-2" /> Begin Full Mock Exam
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Brain className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2" data-testid="text-loading-title">Preparing Your Exam</h3>
          <p className="text-muted-foreground text-sm" data-testid="text-loading-message">{loadingMessage}</p>
          <div className="mt-6 flex items-center justify-center gap-1">
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            This may take a moment for large sections
          </p>
        </div>
      </div>
    );
  }

  if (phase === "break") {
    const nextSection = config.sections[currentSectionIndex + 1];
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-lg" data-testid="card-break">
          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-6">
            <Coffee className="w-8 h-8 text-blue-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Section Break</h2>
          <p className="text-muted-foreground mb-6">
            You've completed {currentSection?.name}. Take a moment to rest before the next section.
          </p>

          {sectionResults.length > 0 && (
            <div className="bg-muted/50 rounded-lg p-4 mb-6">
              <p className="text-sm font-medium mb-1">Last Section Results</p>
              <p className="text-2xl font-bold">
                {sectionResults[sectionResults.length - 1].correct}/{sectionResults[sectionResults.length - 1].total}
              </p>
              <p className="text-xs text-muted-foreground">
                {Math.round((sectionResults[sectionResults.length - 1].correct / Math.max(sectionResults[sectionResults.length - 1].total, 1)) * 100)}% accuracy
              </p>
            </div>
          )}

          <div className="mb-6">
            <p className="text-4xl font-bold font-mono" data-testid="text-break-timer">{formatTimer(breakTimeRemaining)}</p>
            <p className="text-xs text-muted-foreground mt-1">until next section starts</p>
          </div>

          {nextSection && (
            <div className="bg-muted/50 rounded-lg p-4 mb-6">
              <p className="text-sm font-medium">Next: {nextSection.name}</p>
              <p className="text-xs text-muted-foreground">
                {nextSection.questionCount} questions · {formatDuration(nextSection.timeMinutes)}
              </p>
            </div>
          )}

          <Button onClick={startNextSection} data-testid="button-skip-break">
            Skip Break & Start Next Section <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </Card>
      </div>
    );
  }

  if (phase === "results") {
    const totalCorrect = sectionResults.reduce((sum, r) => sum + r.correct, 0);
    const totalAnswered = sectionResults.reduce((sum, r) => sum + r.total, 0);
    const totalTimeUsed = sectionResults.reduce((sum, r) => sum + r.timeUsed, 0);
    const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <Link href={`/dashboard?test=${testSlug}`}>
                <Button variant="ghost" size="icon" data-testid="button-back-results">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">{config.testName} Mock Exam Results</h1>
                <p className="text-sm text-muted-foreground">Complete exam analysis</p>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="p-8 text-center mb-6" data-testid="card-overall-results">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              {overallAccuracy >= 70 ? (
                <Trophy className="w-10 h-10 text-emerald-500" />
              ) : (
                <Target className="w-10 h-10 text-amber-500" />
              )}
            </div>

            <h2 className="text-2xl font-bold mb-2" data-testid="text-exam-complete">Mock Exam Complete</h2>
            <p className="text-muted-foreground mb-6">{config.testName} Full-Length Practice Test</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold" data-testid="text-result-correct">{totalCorrect}/{totalAnswered}</p>
                <p className="text-xs text-muted-foreground">Correct</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold" data-testid="text-result-accuracy">{overallAccuracy}%</p>
                <p className="text-xs text-muted-foreground">Accuracy</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold">{config.sections.length}</p>
                <p className="text-xs text-muted-foreground">Sections</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold">{formatDuration(Math.round(totalTimeUsed / 60))}</p>
                <p className="text-xs text-muted-foreground">Time Used</p>
              </div>
            </div>

            <div className="text-left mb-8">
              <h3 className="font-semibold mb-3 text-center">Section Breakdown</h3>
              <div className="space-y-3">
                {sectionResults.map((result, i) => {
                  const accuracy = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;
                  const section = config.sections[i];
                  const timeAllowed = section ? section.timeMinutes * 60 : 0;
                  const timePct = timeAllowed > 0 ? Math.round((result.timeUsed / timeAllowed) * 100) : 0;

                  return (
                    <Card key={i} className="p-4" data-testid={`result-section-${i}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                            {i + 1}
                          </div>
                          <span className="font-medium text-sm">{result.sectionName}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={accuracy >= 70 ? "default" : "secondary"}>
                            {result.correct}/{result.total} ({accuracy}%)
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDuration(Math.round(result.timeUsed / 60))} / {section ? formatDuration(section.timeMinutes) : "—"}
                        </span>
                        <span>
                          Time used: {Math.min(timePct, 100)}%
                        </span>
                      </div>
                      <Progress value={accuracy} className="mt-2 h-1.5" />
                    </Card>
                  );
                })}
              </div>
            </div>
          </Card>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href={`/mock-exam?test=${testSlug}`}>
              <Button variant="outline" data-testid="button-retake-exam">
                <Target className="w-4 h-4 mr-2" /> Take Another Mock Exam
              </Button>
            </Link>
            <Link href={`/profile?test=${testSlug}`}>
              <Button data-testid="button-view-profile">
                <BarChart3 className="w-4 h-4 mr-2" /> View Cognitive Profile
              </Button>
            </Link>
            <Link href={`/dashboard?test=${testSlug}`}>
              <Button variant="outline" data-testid="button-back-to-dashboard">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const progressPercent = ((currentQuestionIndex) / Math.max(totalQuestions, 1)) * 100;

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No Questions Available</h2>
          <p className="text-sm text-muted-foreground mb-4">Could not load questions for this section.</p>
          <Button onClick={() => finishCurrentSection()} data-testid="button-skip-section">Skip Section</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-sm font-medium" data-testid="text-section-name">
                  Section {currentSectionIndex + 1}: {currentSection?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Question {currentQuestionIndex + 1} of {totalQuestions}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-1.5 text-sm font-mono font-bold ${getTimerColor()}`}>
                <Timer className="w-4 h-4" />
                <span data-testid="text-countdown">{formatTimer(timeRemaining)}</span>
              </div>
              <Badge variant="secondary" data-testid="badge-section-score">
                {currentSectionCorrect}/{currentSectionTotal}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {currentSectionIndex + 1}/{config.sections.length}
              </Badge>
            </div>
          </div>
          <Progress value={progressPercent} className="mt-2 h-1.5" />
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="space-y-5">
          <Card className="p-6" data-testid="card-question">
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="secondary" className="capitalize text-xs">{currentQuestion.difficulty}</Badge>
              <Badge variant="secondary" className="text-xs">{currentQuestion.topic}</Badge>
            </div>
            <p className="text-base leading-relaxed whitespace-pre-wrap" data-testid="text-question-content">
              {currentQuestion.content}
            </p>
          </Card>

          <div className="space-y-2" data-testid="options-container">
            {currentQuestion.options.map((option, i) => {
              let borderClass = "";
              if (showAnswer) {
                if (i === currentQuestion.correctAnswer) {
                  borderClass = "ring-2 ring-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20";
                } else if (i === selectedAnswer && i !== currentQuestion.correctAnswer) {
                  borderClass = "ring-2 ring-red-500 bg-red-50/50 dark:bg-red-950/20";
                }
              } else if (i === selectedAnswer) {
                borderClass = "ring-2 ring-primary";
              }

              return (
                <Card
                  key={i}
                  className={`p-3 cursor-pointer transition-all ${borderClass} ${!showAnswer ? "hover:bg-muted/50" : ""}`}
                  onClick={() => !showAnswer && setSelectedAnswer(i)}
                  data-testid={`option-${i}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 ${
                      showAnswer && i === currentQuestion.correctAnswer
                        ? "bg-emerald-500 text-white"
                        : showAnswer && i === selectedAnswer && i !== currentQuestion.correctAnswer
                          ? "bg-red-500 text-white"
                          : i === selectedAnswer
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <p className="text-sm leading-relaxed pt-0.5">{option}</p>
                    {showAnswer && i === currentQuestion.correctAnswer && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 ml-auto flex-shrink-0 mt-1" />
                    )}
                    {showAnswer && i === selectedAnswer && i !== currentQuestion.correctAnswer && (
                      <XCircle className="w-4 h-4 text-red-500 ml-auto flex-shrink-0 mt-1" />
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4">
            {!showAnswer ? (
              <Button
                onClick={handleSubmitAnswer}
                disabled={selectedAnswer === null}
                className="ml-auto"
                data-testid="button-submit-answer"
              >
                Submit Answer <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleNextQuestion} className="ml-auto" data-testid="button-next-question">
                {currentQuestionIndex + 1 >= totalQuestions ? "Finish Section" : "Next Question"}{" "}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
