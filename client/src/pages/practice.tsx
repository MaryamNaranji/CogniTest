import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useSearch, Link } from "wouter";
import { useSEO } from "@/components/seo";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Brain,
  ArrowLeft,
  ChevronRight,
  Clock,
  Target,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  BarChart3,
  Zap,
  BookOpen,
  Lock,
  Star,
  Sparkles,
} from "lucide-react";
import type { Question, PracticeSession } from "@shared/schema";

export default function PracticePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const testSlug = params.get("test") || "sat";
  const mode = params.get("mode") || "learning";
  const section = params.get("section") || "";

  const isSubscribed = user?.subscriptionStatus === "active";

  useSEO({
    title: `${testSlug.toUpperCase()} ${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode Practice | CogniTest`,
    description: `Practice ${testSlug.toUpperCase()} questions in ${mode} mode with real-time AI coaching. Get personalized explanations and cognitive error analysis.`,
    keywords: `${testSlug.toUpperCase()} practice questions, ${mode} mode, AI coaching, test preparation, exam practice`,
    canonical: "/practice",
  });

  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showCoaching, setShowCoaching] = useState(false);
  const [coachingMessage, setCoachingMessage] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [results, setResults] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 });
  const [sessionComplete, setSessionComplete] = useState(false);
  const [errorSignatures, setErrorSignatures] = useState<Record<string, number>>({});

  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [generatingMessage, setGeneratingMessage] = useState("");

  const questionCount = isSubscribed ? 10 : 5;

  useEffect(() => {
    if (!testSlug || !section) return;
    let cancelled = false;

    async function loadQuestions() {
      setLoadingQuestions(true);
      setGeneratingMessage("Preparing your personalized practice questions...");
      try {
        const seenKey = `cognitest_seen_${testSlug}_${section}`;
        const seenIds: number[] = JSON.parse(localStorage.getItem(seenKey) || "[]");

        const res = await apiRequest("POST", "/api/questions/generate", {
          testSlug,
          section,
          count: questionCount,
          excludeIds: seenIds.slice(-500),
        });
        const qs: Question[] = await res.json();

        if (!cancelled && qs.length > 0) {
          const newSeenIds = [...seenIds, ...qs.map(q => q.id)].slice(-1000);
          localStorage.setItem(seenKey, JSON.stringify(newSeenIds));
          setQuestions(qs);

          const sessionRes = await apiRequest("POST", "/api/practice-sessions", {
            testSlug,
            section,
            mode,
            totalQuestions: qs.length,
          });
          const sessionData = await sessionRes.json();
          setSessionId(sessionData.id);
        } else if (!cancelled) {
          setQuestions([]);
        }
      } catch (err) {
        console.error("Failed to load questions:", err);
        if (!cancelled) setQuestions([]);
      } finally {
        if (!cancelled) {
          setLoadingQuestions(false);
          setGeneratingMessage("");
        }
      }
    }

    loadQuestions();
    return () => { cancelled = true; };
  }, [testSlug, section]);

  const submitAnswerMutation = useMutation({
    mutationFn: async (data: { questionId: number; selectedAnswer: number; timeSpent: number }) => {
      const res = await apiRequest("POST", `/api/practice-sessions/${sessionId}/respond`, data);
      return res.json();
    },
  });

  useEffect(() => {
    if (showResult || sessionComplete) return;
    const timer = setInterval(() => setTimeElapsed((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [showResult, sessionComplete]);

  const currentQuestion = questions?.[currentIndex];

  const handleGetCoaching = useCallback(async () => {
    if (!currentQuestion) return;
    setShowCoaching(true);
    try {
      const res = await apiRequest("POST", "/api/ai/coaching", {
        questionContent: currentQuestion.content,
        options: currentQuestion.options,
        difficulty: currentQuestion.difficulty,
        topic: currentQuestion.topic,
        trapType: currentQuestion.trapType,
        section: currentQuestion.section,
      });
      const data = await res.json();
      setCoachingMessage(data.coaching);
    } catch {
      setCoachingMessage("Take a moment to carefully re-read the question. Look for key words and eliminate obviously wrong answers first.");
    }
  }, [currentQuestion]);

  const handleSubmit = useCallback(async () => {
    if (selectedAnswer === null || !currentQuestion) return;

    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    setShowResult(true);

    if (sessionId) {
      try {
        const data = await submitAnswerMutation.mutateAsync({
          questionId: currentQuestion.id,
          selectedAnswer,
          timeSpent: timeElapsed,
        });
        if (data.errorSignature) {
          setErrorSignatures((prev) => {
            const updated = { ...prev };
            Object.entries(data.errorSignature as Record<string, number>).forEach(([key, val]) => {
              updated[key] = (updated[key] || 0) + (val as number);
            });
            return updated;
          });
        }
      } catch (e) {}
    }

    setResults((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));

    if (mode === "learning") {
      setLoadingExplanation(true);
      try {
        const res = await apiRequest("POST", "/api/ai/explain", {
          questionContent: currentQuestion.content,
          options: currentQuestion.options,
          correctAnswer: currentQuestion.correctAnswer,
          selectedAnswer,
          explanation: currentQuestion.explanation,
        });
        const data = await res.json();
        setExplanation(data.explanation);
      } catch {
        setExplanation(currentQuestion.explanation);
      }
      setLoadingExplanation(false);
    }
  }, [selectedAnswer, currentQuestion, sessionId, timeElapsed, mode]);

  const handleNext = useCallback(() => {
    if (!questions) return;
    if (currentIndex + 1 >= questions.length) {
      setSessionComplete(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedAnswer(null);
    setShowResult(false);
    setShowCoaching(false);
    setCoachingMessage("");
    setExplanation("");
    setTimeElapsed(0);
  }, [currentIndex, questions]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  if (loadingQuestions) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Brain className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2" data-testid="text-loading-title">Generating Fresh Questions</h3>
          <p className="text-muted-foreground text-sm" data-testid="text-loading-message">
            {generatingMessage || "Our AI is creating unique, exam-realistic questions just for you. Each attempt features different questions to maximize your preparation."}
          </p>
          <div className="mt-6 flex items-center justify-center gap-1">
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No Questions Available</h2>
          <p className="text-sm text-muted-foreground mb-4">Questions for this section are being prepared. Try another section or test type.</p>
          <Link href={`/dashboard?test=${testSlug}`}>
            <Button data-testid="button-back-to-dashboard">Back to Dashboard</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (sessionComplete) {
    const accuracy = results.total > 0 ? Math.round((results.correct / results.total) * 100) : 0;
    const topErrors = Object.entries(errorSignatures)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);

    if (!isSubscribed) {
      return (
        <div className="min-h-screen bg-background">
          <div className="max-w-2xl mx-auto px-4 py-12">
            <Card className="p-8 text-center" data-testid="card-trial-complete">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                {accuracy >= 70 ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                ) : (
                  <Target className="w-8 h-8 text-amber-500" />
                )}
              </div>

              <Badge className="mb-4 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" data-testid="badge-trial">
                Free Trial Complete
              </Badge>

              <h2 className="text-2xl font-bold mb-2" data-testid="text-trial-complete">You've completed your 5 free sample questions!</h2>
              <p className="text-muted-foreground mb-6">
                You scored {results.correct}/{results.total} ({accuracy}%). Great start!
                Subscribe to unlock unlimited practice, all study modes, full mock exams, and AI coaching.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold">{results.correct}/{results.total}</p>
                  <p className="text-xs text-muted-foreground">Correct</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold">{accuracy}%</p>
                  <p className="text-xs text-muted-foreground">Accuracy</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-6 mb-6 text-left">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold">Unlock Full Access</h3>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Unlimited practice questions per session (10 at a time)</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Full-length mock exams replicating real test conditions</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> AI coaching tips before every question</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Detailed AI explanations after every answer</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Cognitive error profile and adaptive recommendations</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> All 5 test types: SAT, ACT, GRE, MCAT, TOEFL</li>
                </ul>
                <Link href="/checkout?plan=starter">
                  <Button className="w-full" size="lg" data-testid="button-upgrade-now">
                    <Star className="w-4 h-4 mr-2" /> Upgrade Now — Start from $19.99/mo
                  </Button>
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href={`/practice?test=${testSlug}&mode=${mode}&section=${section}`}>
                  <Button variant="outline" size="sm" data-testid="button-retry-trial">
                    <RotateCcw className="w-4 h-4 mr-2" /> Try Another 5 Questions
                  </Button>
                </Link>
                <Link href={`/dashboard?test=${testSlug}`}>
                  <Button variant="ghost" size="sm" data-testid="button-back-to-dashboard">
                    Back to Dashboard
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
        <div className="max-w-2xl mx-auto px-4 py-12">
          <Card className="p-8 text-center" data-testid="card-session-results">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              {accuracy >= 70 ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              ) : (
                <Target className="w-8 h-8 text-amber-500" />
              )}
            </div>

            <h2 className="text-2xl font-bold mb-2" data-testid="text-session-complete">Session Complete</h2>
            <p className="text-muted-foreground mb-6">Here's your performance summary</p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold">{results.correct}/{results.total}</p>
                <p className="text-xs text-muted-foreground">Correct</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold">{accuracy}%</p>
                <p className="text-xs text-muted-foreground">Accuracy</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold capitalize">{mode}</p>
                <p className="text-xs text-muted-foreground">Mode</p>
              </div>
            </div>

            {topErrors.length > 0 && (
              <div className="mb-8 text-left">
                <h3 className="font-semibold mb-3 text-center">Error Patterns Detected</h3>
                <div className="space-y-2">
                  {topErrors.map(([key, val]) => (
                    <div key={key} className="flex items-center justify-between gap-2 p-3 rounded-lg bg-muted/50">
                      <span className="text-sm capitalize">{key.replace(/_/g, " ")}</span>
                      <Badge variant="secondary">{val}x</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href={`/practice?test=${testSlug}&mode=${mode}&section=${section}`}>
                <Button variant="outline" data-testid="button-practice-again">
                  <RotateCcw className="w-4 h-4 mr-2" /> Practice Again
                </Button>
              </Link>
              <Link href={`/profile?test=${testSlug}`}>
                <Button data-testid="button-view-profile">
                  <BarChart3 className="w-4 h-4 mr-2" /> View Profile
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const totalQuestions = Math.min(questions.length, 10);
  const progressPercent = ((currentIndex) / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Practice Header */}
      <header className="border-b bg-card/50 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href={`/dashboard?test=${testSlug}`}>
                <Button variant="ghost" size="icon" data-testid="button-exit">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <p className="text-sm font-medium" data-testid="text-question-counter">
                  Question {currentIndex + 1} of {totalQuestions}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{mode} Mode - {section}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono" data-testid="text-timer">{formatTime(timeElapsed)}</span>
              </div>
              <Badge variant="secondary" data-testid="badge-score">
                {results.correct}/{results.total}
              </Badge>
            </div>
          </div>
          <Progress value={progressPercent} className="mt-2 h-1.5" />
        </div>
      </header>

      {/* Question Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {currentQuestion && (
          <div className="space-y-6">
            {/* Question */}
            <Card className="p-6" data-testid="card-question">
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="secondary" className="capitalize">{currentQuestion.difficulty}</Badge>
                <Badge variant="secondary">{currentQuestion.topic}</Badge>
                {currentQuestion.trapType && (
                  <Badge variant="secondary" className="text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-3 h-3 mr-1" /> Trap: {currentQuestion.trapType}
                  </Badge>
                )}
              </div>
              <p className="text-base leading-relaxed whitespace-pre-wrap" data-testid="text-question-content">
                {currentQuestion.content}
              </p>
            </Card>

            {/* AI Coaching Prompt */}
            {mode === "learning" && !showResult && (
              <div>
                {showCoaching ? (
                  <Card className="p-4 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20" data-testid="card-coaching">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium mb-1 text-amber-700 dark:text-amber-400">AI Coaching Tip</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {coachingMessage || "Analyzing the question..."}
                        </p>
                      </div>
                    </div>
                  </Card>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGetCoaching}
                    className="text-amber-600 dark:text-amber-400"
                    data-testid="button-get-coaching"
                  >
                    <Lightbulb className="w-4 h-4 mr-2" /> Get AI Coaching Tip
                  </Button>
                )}
              </div>
            )}

            {/* Answer Options */}
            <div className="space-y-3" data-testid="options-container">
              {currentQuestion.options.map((option, i) => {
                let variant = "default";
                let borderClass = "";
                if (showResult) {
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
                    className={`p-4 cursor-pointer transition-all ${borderClass} ${!showResult ? "hover-elevate" : ""}`}
                    onClick={() => !showResult && setSelectedAnswer(i)}
                    data-testid={`option-${i}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 ${
                        showResult && i === currentQuestion.correctAnswer
                          ? "bg-emerald-500 text-white"
                          : showResult && i === selectedAnswer && i !== currentQuestion.correctAnswer
                            ? "bg-red-500 text-white"
                            : i === selectedAnswer
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                      }`}>
                        {String.fromCharCode(65 + i)}
                      </div>
                      <p className="text-sm leading-relaxed pt-1">{option}</p>
                      {showResult && i === currentQuestion.correctAnswer && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto flex-shrink-0 mt-1" />
                      )}
                      {showResult && i === selectedAnswer && i !== currentQuestion.correctAnswer && (
                        <XCircle className="w-5 h-5 text-red-500 ml-auto flex-shrink-0 mt-1" />
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Explanation */}
            {showResult && mode === "learning" && (
              <Card className="p-5 border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20" data-testid="card-explanation">
                <div className="flex items-start gap-3">
                  <Brain className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium mb-2 text-blue-700 dark:text-blue-400">AI Explanation</p>
                    {loadingExplanation ? (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{explanation}</p>
                    )}
                  </div>
                </div>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-4">
              {!showResult ? (
                <Button
                  onClick={handleSubmit}
                  disabled={selectedAnswer === null}
                  className="ml-auto"
                  data-testid="button-submit-answer"
                >
                  Submit Answer <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button onClick={handleNext} className="ml-auto" data-testid="button-next-question">
                  {currentIndex + 1 >= totalQuestions ? "View Results" : "Next Question"} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
