import { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { useSEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  ArrowLeft,
  Send,
  Loader2,
  User,
  Sparkles,
  Shield,
  Zap,
  Wrench,
  Phone,
  Mail,
  MessageSquare,
  ChevronRight,
  CheckCircle,
} from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

type Tier = 1 | 2 | 3;

const TIERS = [
  {
    id: 1 as Tier,
    label: "Tier 1",
    name: "General Support",
    icon: Zap,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10 border-emerald-500/30",
    badge: "Instant Response",
    badgeVariant: "secondary" as const,
    description: "Account setup, subscription questions, navigation help, and general how-to guidance.",
    examples: ["How do I reset my password?", "How do I cancel my subscription?", "How do I start a practice session?"],
    welcome: "Hi! I'm your Tier 1 General Support agent. I can help with account setup, subscriptions, navigation, and general questions about CogniTest. What can I help you with today?",
  },
  {
    id: 2 as Tier,
    label: "Tier 2",
    name: "Technical Support",
    icon: Wrench,
    color: "text-blue-500",
    bg: "bg-blue-500/10 border-blue-500/30",
    badge: "Step-by-Step Troubleshooting",
    badgeVariant: "secondary" as const,
    description: "Login failures, payment errors, app bugs, performance issues, and browser compatibility.",
    examples: ["I can't log in to my account", "My payment failed but I was charged", "The practice timer isn't working"],
    welcome: "Hi! I'm your Tier 2 Technical Support agent. I specialize in diagnosing login issues, payment problems, app errors, and performance issues. Describe what's happening and I'll walk you through fixing it step by step.",
  },
  {
    id: 3 as Tier,
    label: "Tier 3",
    name: "Advanced Technical Support",
    icon: Shield,
    color: "text-purple-500",
    bg: "bg-purple-500/10 border-purple-500/30",
    badge: "Deep Diagnosis",
    badgeVariant: "secondary" as const,
    description: "Complex bugs, data integrity issues, account recovery, and escalated technical cases.",
    examples: ["My progress data was lost", "My account is locked and I can't recover it", "I'm getting persistent system errors"],
    welcome: "Hi! I'm your Tier 3 Advanced Technical Support agent. I handle complex technical issues including account recovery, data problems, system-level bugs, and cases that couldn't be resolved at Tier 1 or Tier 2. Please describe your issue in as much detail as possible.",
  },
];

export default function SupportPage() {
  useSEO({
    title: "Support Center | CogniTest",
    description: "Get help from CogniTest's AI-powered support team. Tier 1 general support, Tier 2 technical troubleshooting, and Tier 3 advanced technical assistance.",
    keywords: "CogniTest support, help center, technical support, contact us",
    canonical: "/support",
  });

  const [activeTier, setActiveTier] = useState<Tier | null>(null);
  const [messagesByTier, setMessagesByTier] = useState<Record<Tier, ChatMessage[]>>({
    1: [],
    2: [],
    3: [],
  });
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentTierConfig = activeTier ? TIERS.find((t) => t.id === activeTier)! : null;
  const currentMessages = activeTier ? messagesByTier[activeTier] : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesByTier]);

  const openTier = (tier: Tier) => {
    setActiveTier(tier);
    const config = TIERS.find((t) => t.id === tier)!;
    if (messagesByTier[tier].length === 0) {
      setMessagesByTier((prev) => ({
        ...prev,
        [tier]: [{ role: "assistant", content: config.welcome }],
      }));
    }
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleSend = async () => {
    if (!input.trim() || isStreaming || !activeTier) return;

    const userMessage = input.trim();
    setInput("");

    const updatedMessages: ChatMessage[] = [...currentMessages, { role: "user", content: userMessage }];
    setMessagesByTier((prev) => ({ ...prev, [activeTier]: updatedMessages }));
    setIsStreaming(true);

    try {
      const response = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages, tier: activeTier }),
      });

      if (!response.ok) throw new Error("Failed to get response");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantMessage = "";
      let buffer = "";

      setMessagesByTier((prev) => ({
        ...prev,
        [activeTier]: [...updatedMessages, { role: "assistant", content: "" }],
      }));

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              assistantMessage += data.content;
              setMessagesByTier((prev) => {
                const msgs = [...prev[activeTier!]];
                msgs[msgs.length - 1] = { role: "assistant", content: assistantMessage };
                return { ...prev, [activeTier!]: msgs };
              });
            }
          } catch {}
        }
      }
    } catch {
      setMessagesByTier((prev) => ({
        ...prev,
        [activeTier]: [
          ...updatedMessages,
          { role: "assistant", content: "Sorry, I'm having trouble connecting right now. Please try again or contact us directly at info@n-aitech.com or call 1-571-238-2689." },
        ],
      }));
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm">CogniTest</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            <span className="font-semibold text-sm">Support Center</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {/* Hero */}
        <div className="text-center mb-10">
          <Badge variant="secondary" className="mb-4">AI-Powered Support</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3" data-testid="text-support-title">How can we help you?</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Choose your support tier below. Our AI agents are trained to solve issues at every level — from basic questions to complex technical problems.
          </p>
        </div>

        {/* Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            const isActive = activeTier === tier.id;
            const hasMessages = messagesByTier[tier.id].length > 0;
            return (
              <Card
                key={tier.id}
                className={`cursor-pointer transition-all duration-200 border-2 ${isActive ? tier.bg + " shadow-lg" : "hover:border-primary/30"}`}
                onClick={() => openTier(tier.id)}
                data-testid={`card-tier-${tier.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isActive ? tier.bg : "bg-muted"}`}>
                      <Icon className={`w-5 h-5 ${isActive ? tier.color : "text-muted-foreground"}`} />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline" className="text-xs">{tier.label}</Badge>
                      {hasMessages && (
                        <Badge variant="secondary" className="text-xs gap-1">
                          <CheckCircle className="w-3 h-3" /> Active
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-base">{tier.name}</CardTitle>
                  <CardDescription className="text-xs leading-relaxed">{tier.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1 mb-4">
                    {tier.examples.map((ex) => (
                      <div key={ex} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <ChevronRight className="w-3 h-3 mt-0.5 shrink-0" />
                        <span>{ex}</span>
                      </div>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    className="w-full"
                    variant={isActive ? "default" : "outline"}
                    data-testid={`button-open-tier-${tier.id}`}
                  >
                    {isActive ? "Currently Active" : hasMessages ? "Continue Chat" : "Start Chat"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Chat Area */}
        {activeTier && currentTierConfig && (
          <Card className="mb-10 border-2" data-testid="card-support-chat">
            <CardHeader className={`rounded-t-xl border-b ${currentTierConfig.bg} py-4`}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center bg-background`}>
                  <currentTierConfig.icon className={`w-5 h-5 ${currentTierConfig.color}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{currentTierConfig.name}</span>
                    <Badge variant="outline" className="text-xs">{currentTierConfig.label}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{currentTierConfig.badge}</p>
                </div>
              </div>
            </CardHeader>

            {/* Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-4" data-testid="container-support-messages">
              {currentMessages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600`}>
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    }`}
                    data-testid={`message-${msg.role}-${i}`}
                  >
                    {msg.content || (
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Loader2 className="w-3 h-3 animate-spin" /> Thinking…
                      </span>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t p-4 flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Describe your issue to ${currentTierConfig.name}…`}
                disabled={isStreaming}
                className="flex-1 px-4 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                data-testid="input-support-message"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isStreaming}
                size="sm"
                className="h-10 px-4"
                data-testid="button-send-support"
              >
                {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </Card>
        )}

        {/* Contact Us */}
        <div id="contact" className="border rounded-xl p-8 bg-card/50">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2" data-testid="text-contact-title">Contact Us Directly</h2>
            <p className="text-muted-foreground text-sm">
              Prefer to reach a human? Our support team is available during business hours.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <a
              href="tel:+15712382689"
              className="flex items-center gap-3 px-6 py-4 rounded-xl border bg-background hover:bg-muted transition-colors group"
              data-testid="link-contact-phone"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                <Phone className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Call us</p>
                <p className="font-semibold text-sm">1-571-238-2689</p>
              </div>
            </a>
            <a
              href="mailto:info@n-aitech.com"
              className="flex items-center gap-3 px-6 py-4 rounded-xl border bg-background hover:bg-muted transition-colors group"
              data-testid="link-contact-email"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                <Mail className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Email us</p>
                <p className="font-semibold text-sm">info@n-aitech.com</p>
              </div>
            </a>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-5">
            Business hours: Monday – Friday, 9 AM – 6 PM ET
          </p>
        </div>

        {/* Mini Footer */}
        <div className="border-t mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© 2026 CogniTest. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors" data-testid="link-footer-privacy">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors" data-testid="link-footer-terms">
              Terms of Service
            </Link>
            <Link href="/" className="hover:text-foreground transition-colors" data-testid="link-footer-home">
              Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
