import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "wouter";
import { useSEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Brain,
  ArrowLeft,
  Target,
  Clock,
  TrendingUp,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  Zap,
  BookOpen,
} from "lucide-react";
import type { PracticeSession } from "@shared/schema";

const errorCategories = [
  { key: "conceptual_gap", label: "Conceptual Gap", desc: "Misunderstanding underlying concept or rule", color: "bg-red-500" },
  { key: "misread", label: "Misread / Comprehension", desc: "Missed key detail, negation, or condition", color: "bg-amber-500" },
  { key: "time_panic", label: "Time Panic", desc: "Accuracy drops under time pressure", color: "bg-orange-500" },
  { key: "trap_selection", label: "Trap Selection", desc: "Chosen distractor matching known trap pattern", color: "bg-purple-500" },
  { key: "arithmetic_slip", label: "Arithmetic Slip", desc: "Minor computation or transcription error", color: "bg-blue-500" },
  { key: "elimination_failure", label: "Elimination Failure", desc: "Poor use of elimination strategy", color: "bg-teal-500" },
  { key: "fatigue", label: "Fatigue", desc: "Accuracy deteriorates over time", color: "bg-rose-500" },
  { key: "wrong_assumption", label: "Wrong Assumption", desc: "Overgeneralization or inferred untrue relationship", color: "bg-indigo-500" },
];

export default function ProfilePage() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const testSlug = params.get("test") || "sat";

  useSEO({
    title: `${testSlug.toUpperCase()} Cognitive Profile & Error Analysis | CogniTest`,
    description: `View your cognitive profile for ${testSlug.toUpperCase()} preparation. Analyze error patterns, track progress, and understand your learning strengths and weaknesses.`,
    keywords: `cognitive profile, error analysis, ${testSlug.toUpperCase()} performance, learning patterns, study analytics`,
    canonical: "/profile",
  });

  const { data: sessions, isLoading } = useQuery<PracticeSession[]>({
    queryKey: [`/api/practice-sessions/${testSlug}`],
  });

  const totalSessions = sessions?.length || 0;
  const totalQuestions = sessions?.reduce((acc, s) => acc + s.completedQuestions, 0) || 0;
  const totalCorrect = sessions?.reduce((acc, s) => acc + s.correctAnswers, 0) || 0;
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const aggregatedErrors: Record<string, number> = {};
  sessions?.forEach((s) => {
    if (s.cognitiveProfile) {
      Object.entries(s.cognitiveProfile).forEach(([key, val]) => {
        aggregatedErrors[key] = (aggregatedErrors[key] || 0) + val;
      });
    }
  });

  const maxErrorCount = Math.max(...Object.values(aggregatedErrors), 1);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href={`/dashboard?test=${testSlug}`}>
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold" data-testid="text-profile-title">Cognitive Profile</h1>
                <p className="text-sm text-muted-foreground uppercase">{testSlug} Preparation</p>
              </div>
            </div>
            <Badge variant="secondary">
              <Brain className="w-3 h-3 mr-1" /> AI-Powered Analysis
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Sessions", value: totalSessions.toString(), icon: BookOpen, color: "text-blue-500" },
            { label: "Questions Done", value: totalQuestions.toString(), icon: Target, color: "text-emerald-500" },
            { label: "Accuracy", value: `${accuracy}%`, icon: TrendingUp, color: "text-amber-500" },
            { label: "Error Patterns", value: Object.keys(aggregatedErrors).length.toString(), icon: AlertTriangle, color: "text-rose-500" },
          ].map((stat, i) => (
            <Card key={i} className="p-4" data-testid={`card-profile-stat-${i}`}>
              {isLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted/80 flex items-center justify-center">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="text-xl font-bold">{stat.value}</p>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Cognitive Twin Visualization */}
        <Card className="p-6 mb-8" data-testid="card-cognitive-twin">
          <div className="flex items-center gap-2 mb-6">
            <Brain className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Your Cognitive Twin</h2>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : totalSessions === 0 ? (
            <div className="text-center py-8">
              <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="font-medium mb-2">No Data Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Complete practice sessions to build your Cognitive Twin profile
              </p>
              <Link href={`/dashboard?test=${testSlug}`}>
                <Button size="sm" data-testid="button-start-practicing">Start Practicing</Button>
              </Link>
            </div>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground mb-6">
                Your Cognitive Twin tracks error patterns across all practice sessions. Higher bars indicate more frequent error types that need attention.
              </p>
              <div className="space-y-4">
                {errorCategories.map((cat) => {
                  const count = aggregatedErrors[cat.key] || 0;
                  const percent = (count / maxErrorCount) * 100;
                  return (
                    <div key={cat.key} data-testid={`error-bar-${cat.key}`}>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className={`w-2.5 h-2.5 rounded-full ${cat.color}`} />
                          <span className="text-sm font-medium">{cat.label}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{count} occurrences</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{cat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        {/* Recent Sessions */}
        <Card className="p-6" data-testid="card-recent-sessions">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Recent Sessions</h2>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : !sessions || sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No sessions yet</p>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 10).map((s, i) => {
                const sessionAccuracy = s.completedQuestions > 0
                  ? Math.round((s.correctAnswers / s.completedQuestions) * 100)
                  : 0;
                return (
                  <div key={s.id} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/50" data-testid={`session-row-${i}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-md flex items-center justify-center ${sessionAccuracy >= 70 ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
                        {sessionAccuracy >= 70 ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium capitalize">{s.section} - {s.mode} Mode</p>
                        <p className="text-xs text-muted-foreground">
                          {s.correctAnswers}/{s.completedQuestions} correct
                        </p>
                      </div>
                    </div>
                    <Badge variant={sessionAccuracy >= 70 ? "secondary" : "secondary"}>
                      {sessionAccuracy}%
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
