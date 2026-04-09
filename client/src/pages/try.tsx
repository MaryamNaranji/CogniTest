import { useState } from "react";
import { Link } from "wouter";
import { useSEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import {
  Brain,
  ArrowRight,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Star,
  BookOpen,
  Trophy,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import type { TestType } from "@shared/schema";

const FREE_QUESTION_LIMIT = 5;

const testColors: Record<string, string> = {
  sat: "from-blue-500 to-indigo-600",
  act: "from-emerald-500 to-teal-600",
  gre: "from-purple-500 to-violet-600",
  mcat: "from-rose-500 to-pink-600",
  toefl: "from-amber-500 to-orange-600",
};

const testBgColors: Record<string, string> = {
  sat: "bg-blue-50 dark:bg-blue-950/30",
  act: "bg-emerald-50 dark:bg-emerald-950/30",
  gre: "bg-purple-50 dark:bg-purple-950/30",
  mcat: "bg-rose-50 dark:bg-rose-950/30",
  toefl: "bg-amber-50 dark:bg-amber-950/30",
};

interface Question {
  id: number;
  content: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  difficulty?: string;
  section?: string;
}

type Phase = "select-test" | "answering" | "complete";

export default function TryPage() {
  useSEO({
    title: "Try CogniTest Free — 5 Sample Questions, No Account Needed",
    description: "Experience AI-powered test prep for SAT, ACT, GRE, MCAT, and TOEFL. Try 5 free questions instantly — no account required.",
    keywords: "free test prep, SAT practice, GRE practice, MCAT practice, free trial",
    canonical: "/try",
  });

  const [phase, setPhase] = useState<Phase>("select-test");
  const [selectedTest, setSelectedTest] = useState<TestType | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [results, setResults] = useState<{ correct: boolean }[]>([]);

  const { data: testTypes, isLoading: loadingTests } = useQuery<TestType[]>({
    queryKey: ["/api/test-types"],
  });

  const startTrial = async (test: TestType) => {
    setSelectedTest(test);
    try {
      const section = encodeURIComponent(test.sections[0]);
      const res = await fetch(`/api/questions/${test.slug}/${section}`);
      const allQuestions: Question[] = await res.json();
      if (!Array.isArray(allQuestions) || allQuestions.length === 0) {
        alert("No questions available for this test yet. Please try another.");
        return;
      }
      const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, Math.min(FREE_QUESTION_LIMIT, shuffled.length));
      setQuestions(picked);
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setShowAnswer(false);
      setResults([]);
      setPhase("answering");
    } catch {
      alert("Failed to load questions. Please try again.");
    }
  };

  const handleAnswer = (optionIndex: number) => {
    if (showAnswer) return;
    setSelectedAnswer(optionIndex);
    setShowAnswer(true);
  };

  const handleNext = () => {
    if (selectedAnswer === null) return;
    const q = questions[currentIndex];
    if (!q) return;
    const correct = selectedAnswer === q.correctAnswer;
    const newResults = [...results, { correct }];
    setResults(newResults);

    if (currentIndex + 1 >= questions.length) {
      setPhase("complete");
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
      setShowAnswer(false);
    }
  };

  const resetToSelect = () => {
    setPhase("select-test");
    setSelectedTest(null);
    setQuestions([]);
    setResults([]);
  };

  if (phase === "select-test") {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer" data-testid="link-home">
                <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg">CogniTest</span>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" data-testid="button-login">Log In</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" data-testid="button-signup">Create Account</Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 py-10">
          <div className="text-center mb-10">
            <Badge className="mb-4 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border-0">
              <Sparkles className="w-3 h-3 mr-1" /> No Account Required
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold mb-3" data-testid="text-try-title">
              Try 5 Free Questions Instantly
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Pick a test below and get 5 real practice questions — no sign up, no credit card. Just learning.
            </p>
          </div>

          {loadingTests ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {testTypes?.map((test) => (
                <button
                  key={test.id}
                  onClick={() => startTrial(test)}
                  className="text-left w-full group"
                  data-testid={`button-try-${test.slug}`}
                >
                  <Card className="p-5 hover-elevate cursor-pointer h-full transition-all group-hover:border-primary/30">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${testColors[test.slug]} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-xl font-bold text-white">{test.name[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-bold text-base">{test.name}</h2>
                          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{test.description}</p>
                        <p className="text-xs text-primary mt-1 font-medium">5 free questions · {test.sections[0]}</p>
                      </div>
                    </div>
                  </Card>
                </button>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground mb-3">Want the full experience with AI coaching, mock exams, and unlimited practice?</p>
            <Link href="/signup">
              <Button data-testid="button-create-account">
                Create Free Account <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "answering" && questions.length > 0) {
    const q = questions[currentIndex];
    const totalQ = questions.length;
    const progress = (currentIndex / totalQ) * 100;

    if (!q) return null;

    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <button onClick={resetToSelect} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm" data-testid="button-back-select">
              <ArrowLeft className="w-4 h-4" /> Choose Different Test
            </button>
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded bg-gradient-to-br ${testColors[selectedTest!.slug]} flex items-center justify-center`}>
                <span className="text-xs font-bold text-white">{selectedTest!.name[0]}</span>
              </div>
              <span className="font-semibold text-sm">{selectedTest!.name} — Free Trial</span>
            </div>
            <Badge variant="outline" className="text-xs" data-testid="badge-question-count">
              {currentIndex + 1} / {totalQ}
            </Badge>
          </div>
          <div className="max-w-3xl mx-auto px-4 pb-3">
            <Progress value={progress} className="h-1.5" />
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="secondary" className="text-xs capitalize">{q.difficulty || "Medium"}</Badge>
            <span className="text-xs text-muted-foreground">{selectedTest!.sections[0]}</span>
          </div>

          <Card className="p-6 mb-6" data-testid="card-question">
            <p className="text-base leading-relaxed font-medium" data-testid="text-question">{q.content}</p>
          </Card>

          <div className="space-y-3 mb-6">
            {(q.options as string[]).map((option, i) => {
              let variant = "outline";
              let extraClass = "border-border hover:border-primary/50 hover:bg-primary/5 cursor-pointer";
              if (showAnswer) {
                if (i === q.correctAnswer) {
                  extraClass = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 cursor-default";
                } else if (i === selectedAnswer) {
                  extraClass = "border-red-400 bg-red-50 dark:bg-red-950/30 cursor-default";
                } else {
                  extraClass = "opacity-50 cursor-default";
                }
              } else if (selectedAnswer === i) {
                extraClass = "border-primary bg-primary/10 cursor-pointer";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={showAnswer}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${extraClass}`}
                  data-testid={`option-${i}`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5 ${
                      showAnswer && i === q.correctAnswer ? "border-emerald-500 text-emerald-600 bg-emerald-100 dark:bg-emerald-900" :
                      showAnswer && i === selectedAnswer && i !== q.correctAnswer ? "border-red-400 text-red-500 bg-red-100 dark:bg-red-900" :
                      "border-current"
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm leading-relaxed">{option}</span>
                    {showAnswer && i === q.correctAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-500 ml-auto flex-shrink-0 mt-0.5" />}
                    {showAnswer && i === selectedAnswer && i !== q.correctAnswer && <XCircle className="w-4 h-4 text-red-400 ml-auto flex-shrink-0 mt-0.5" />}
                  </div>
                </button>
              );
            })}
          </div>

          {showAnswer && q.explanation && (
            <Card className="p-4 mb-6 bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800" data-testid="card-explanation">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">Explanation</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{q.explanation}</p>
            </Card>
          )}

          {!showAnswer ? (
            <Button
              className="w-full"
              disabled={selectedAnswer === null}
              onClick={() => setShowAnswer(true)}
              data-testid="button-check-answer"
            >
              Check Answer
            </Button>
          ) : (
            <Button className="w-full" onClick={handleNext} data-testid="button-next">
              {currentIndex + 1 < questions.length ? (
                <>Next Question <ChevronRight className="w-4 h-4 ml-1" /></>
              ) : (
                <>See My Results <Trophy className="w-4 h-4 ml-1" /></>
              )}
            </Button>
          )}

          <p className="text-center text-xs text-muted-foreground mt-4">
            <Link href="/signup" className="underline underline-offset-2 hover:text-primary">Create a free account</Link> to unlock unlimited questions, AI coaching, and mock exams.
          </p>
        </div>
      </div>
    );
  }

  if (phase === "complete") {
    const correct = results.filter((r) => r.correct).length;
    const total = results.length;
    const pct = Math.round((correct / total) * 100);

    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/50">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold">CogniTest</span>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-10">
          <div className="text-center mb-8">
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${testColors[selectedTest!.slug]} flex items-center justify-center mx-auto mb-4`}>
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2" data-testid="text-results-title">Free Trial Complete!</h1>
            <p className="text-muted-foreground">You answered {correct} out of {total} correctly on {selectedTest!.name}</p>
          </div>

          <Card className="p-6 mb-6 text-center" data-testid="card-score">
            <div className="text-5xl font-bold mb-1" data-testid="text-score">{pct}%</div>
            <div className="text-sm text-muted-foreground mb-4">{correct}/{total} correct</div>
            <Progress value={pct} className="h-3" />
            <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t text-sm">
              <div>
                <div className="text-emerald-600 font-bold text-xl">{correct}</div>
                <div className="text-muted-foreground">Correct</div>
              </div>
              <div>
                <div className="text-red-500 font-bold text-xl">{total - correct}</div>
                <div className="text-muted-foreground">Incorrect</div>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 mb-4" data-testid="card-upgrade-prompt">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Keep Going with a Full Account</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              You just scratched the surface. With a CogniTest account you get:
            </p>
            <ul className="space-y-2 text-sm mb-5">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Unlimited practice questions across all sections</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> AI coaching that explains exactly why you got it wrong</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Cognitive Twin technology that learns your error patterns</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Full-length mock exams with real test conditions</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Score tracking and cognitive profile across all 5 tests</li>
            </ul>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/signup" className="flex-1">
                <Button className="w-full" size="lg" data-testid="button-create-account-results">
                  Create Free Account <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/checkout?plan=starter" className="flex-1">
                <Button variant="outline" className="w-full" size="lg" data-testid="button-subscribe-results">
                  <Star className="w-4 h-4 mr-2" /> Subscribe & Start Now
                </Button>
              </Link>
            </div>
          </Card>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={resetToSelect} className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground" data-testid="button-try-another">
              Try Another Test
            </button>
            <span className="hidden sm:inline text-muted-foreground text-sm">·</span>
            <button onClick={() => { setPhase("answering"); setCurrentIndex(0); setSelectedAnswer(null); setShowAnswer(false); setResults([]); }} className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground" data-testid="button-retry">
              Retry These Questions
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
