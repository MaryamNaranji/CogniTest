import { useState, useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Brain,
  Loader2,
  Eye,
  EyeOff,
  CheckCircle2,
  Shield,
  Lock,
  CreditCard,
  Smartphone,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

const plans = [
  {
    key: "starter",
    name: "Starter",
    price: "$29/month",
    amount: "29.00",
    features: ["1 test type", "Basic diagnostic", "500 practice questions", "Progress tracking", "Email support"],
  },
  {
    key: "pro",
    name: "Pro",
    price: "$49/month",
    amount: "49.00",
    popular: true,
    features: [
      "All 5 test types",
      "Full Cognitive Twin",
      "Unlimited questions",
      "Predictive coaching",
      "Adaptive simulations",
      "Priority support",
    ],
  },
  {
    key: "elite",
    name: "Elite",
    price: "$99/month",
    amount: "99.00",
    features: [
      "Everything in Pro",
      "1-on-1 AI tutoring sessions",
      "Custom study plans",
      "Score guarantee",
      "Parent dashboard",
      "24/7 support",
    ],
  },
];

export default function SignupPage() {
  const { user, signupMutation } = useAuth();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialPlan = params.get("plan") || "";

  const { toast } = useToast();
  const [step, setStep] = useState<"account" | "plan" | "payment">(initialPlan ? "account" : "account");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(initialPlan || "pro");
  const [loading, setLoading] = useState(false);
  const [paypalReady, setPaypalReady] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [signedUp, setSignedUp] = useState(false);

  useSEO({
    title: "Sign Up | CogniTest - AI-Powered Test Prep",
    description: "Create your CogniTest account and start preparing for SAT, ACT, GRE, MCAT, or TOEFL with AI-powered coaching.",
    canonical: "/signup",
  });

  if (user && !signedUp) {
    setLocation("/dashboard");
    return null;
  }

  const plan = plans.find((p) => p.key === selectedPlan) || plans[1];

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: "Please enter your name", variant: "destructive" });
      return;
    }
    if (!email || !email.includes("@")) {
      toast({ title: "Please enter a valid email", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    setStep("plan");
  };

  const handlePlanSelect = () => {
    signupMutation.mutate(
      { email, name, password },
      {
        onSuccess: () => {
          setSignedUp(true);
          setStep("payment");
        },
        onError: (err: Error) => {
          const msg = err.message.includes("409")
            ? "An account with this email already exists. Please log in instead."
            : "Something went wrong. Please try again.";
          toast({ title: "Signup Failed", description: msg, variant: "destructive" });
        },
      }
    );
  };

  const handleSkipPayment = () => {
    setLocation("/dashboard");
  };

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2" data-testid="text-signup-success">Welcome to CogniTest!</h1>
          <p className="text-muted-foreground mb-6">
            Your {plan.name} subscription is active. Start preparing for your exams with AI-powered coaching.
          </p>
          <Link href="/dashboard">
            <Button className="w-full" data-testid="button-go-dashboard">
              Go to Dashboard
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex items-center gap-2 mb-4 cursor-pointer" data-testid="link-home">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">CogniTest</span>
            </div>
          </Link>

          <div className="flex items-center justify-center gap-2 mb-6">
            {["account", "plan", "payment"].map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === s
                      ? "bg-primary text-primary-foreground"
                      : ["account", "plan", "payment"].indexOf(step) > i
                        ? "bg-emerald-500 text-white"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {["account", "plan", "payment"].indexOf(step) > i ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    i + 1
                  )}
                </div>
                {i < 2 && <div className="w-12 h-0.5 bg-muted" />}
              </div>
            ))}
          </div>
        </div>

        {step === "account" && (
          <Card className="p-6 max-w-md mx-auto">
            <h2 className="text-xl font-bold mb-1" data-testid="text-step-account">Create your account</h2>
            <p className="text-sm text-muted-foreground mb-6">Get started with CogniTest in minutes</p>
            <form onSubmit={handleAccountSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Full Name</label>
                <Input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-signup-name"
                  autoComplete="name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Email</label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-signup-email"
                  autoComplete="email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Password</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    data-testid="input-signup-password"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full" data-testid="button-next-step">
                Continue <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>
            <p className="text-center mt-6 text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline" data-testid="link-login">
                Log in
              </Link>
            </p>
          </Card>
        )}

        {step === "plan" && (
          <div>
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold" data-testid="text-step-plan">Choose your plan</h2>
              <p className="text-sm text-muted-foreground mt-1">Select the plan that fits your needs</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {plans.map((p) => (
                <Card
                  key={p.key}
                  className={`p-5 cursor-pointer transition-all ${
                    selectedPlan === p.key
                      ? "ring-2 ring-primary border-primary"
                      : "hover:border-primary/50"
                  } ${p.popular ? "relative" : ""}`}
                  onClick={() => setSelectedPlan(p.key)}
                  data-testid={`card-plan-${p.key}`}
                >
                  {p.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-medium px-3 py-0.5 rounded-full">
                      Most Popular
                    </div>
                  )}
                  <h3 className="font-semibold text-lg">{p.name}</h3>
                  <p className="text-2xl font-bold mt-1">{p.price}</p>
                  <ul className="mt-4 space-y-2">
                    {p.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
            <div className="flex items-center justify-between max-w-md mx-auto">
              <Button variant="ghost" onClick={() => setStep("account")} data-testid="button-back-account">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              <Button onClick={handlePlanSelect} disabled={signupMutation.isPending} data-testid="button-continue-payment">
                {signupMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Continue to Payment <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {step === "payment" && <PaymentStep plan={plan} onComplete={() => setPaymentComplete(true)} onSkip={handleSkipPayment} />}
      </div>
    </div>
  );
}

function PaymentStep({
  plan,
  onComplete,
  onSkip,
}: {
  plan: { key: string; name: string; price: string; amount: string; features: string[] };
  onComplete: () => void;
  onSkip: () => void;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [paypalReady, setPaypalReady] = useState(false);

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    const loadPayPalSDK = async () => {
      try {
        if (!(window as any).paypal) {
          const script = document.createElement("script");
          script.src = "https://www.paypal.com/web-sdk/v6/core";
          script.async = true;
          script.onload = () => initPayPal();
          document.body.appendChild(script);
        } else {
          await initPayPal();
        }
      } catch (e) {
        console.error("Failed to load PayPal SDK", e);
      }
    };

    const initPayPal = async () => {
      try {
        const clientToken: string = await fetch("/paypal/setup")
          .then((res) => res.json())
          .then((data) => data.clientToken);

        const sdkInstance = await (window as any).paypal.createInstance({
          clientToken,
          components: ["paypal-payments"],
        });

        const paypalCheckout = sdkInstance.createPayPalOneTimePaymentSession({
          onApprove: async (data: any) => {
            try {
              const captureResponse = await fetch(`/paypal/order/${data.orderId}/capture`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
              });
              const captureData = await captureResponse.json();

              if (captureData.status === "COMPLETED") {
                await fetch("/api/auth/activate-subscription", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  credentials: "include",
                  body: JSON.stringify({
                    planName: plan.name,
                    amount: plan.amount,
                    paypalOrderId: data.orderId,
                  }),
                });

                toast({
                  title: "Payment Successful!",
                  description: `You're now subscribed to the ${plan.name} plan. Welcome to CogniTest!`,
                });
                onComplete();
              }
            } catch (e) {
              console.error("Capture error:", e);
              toast({
                title: "Payment Error",
                description: "There was an issue processing your payment. Please try again.",
                variant: "destructive",
              });
            }
          },
          onCancel: () => {
            toast({
              title: "Payment Cancelled",
              description: "Your payment was cancelled. No charges were made.",
            });
          },
          onError: (err: any) => {
            console.error("PayPal error:", err);
            toast({
              title: "Payment Error",
              description: "Something went wrong. Please try again.",
              variant: "destructive",
            });
          },
        });

        const onClick = async () => {
          setLoading(true);
          try {
            const checkoutOptionsPromise = (async () => {
              const response = await fetch("/paypal/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  amount: plan.amount,
                  currency: "USD",
                  intent: "CAPTURE",
                }),
              });
              const output = await response.json();
              return { orderId: output.id };
            })();

            await paypalCheckout.start(
              { paymentFlow: "auto" },
              checkoutOptionsPromise
            );
          } catch (e) {
            console.error(e);
          } finally {
            setLoading(false);
          }
        };

        const paypalBtn = document.getElementById("signup-paypal-btn");
        if (paypalBtn) {
          paypalBtn.addEventListener("click", onClick);
          cleanup = () => paypalBtn.removeEventListener("click", onClick);
        }

        setPaypalReady(true);
      } catch (e) {
        console.error("PayPal init error:", e);
      }
    };

    loadPayPalSDK();
    return () => {
      if (cleanup) cleanup();
    };
  }, [plan]);

  return (
    <div className="max-w-lg mx-auto">
      <Card className="p-6 mb-4">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
          <div>
            <h3 className="font-semibold">CogniTest {plan.name} Plan</h3>
            <p className="text-sm text-muted-foreground">Monthly subscription</p>
          </div>
          <p className="text-xl font-bold" data-testid="text-payment-price">{plan.price}</p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-3">Pay securely with</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-border bg-muted/30">
              <CreditCard className="w-5 h-5 text-blue-600" />
              <span className="text-xs font-medium">Credit Card</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-border bg-muted/30">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              <span className="text-xs font-medium">Debit Card</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-border bg-muted/30">
              <Smartphone className="w-5 h-5 text-gray-800 dark:text-gray-200" />
              <span className="text-xs font-medium">Apple Pay</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-border bg-muted/30">
              <Smartphone className="w-5 h-5 text-red-500" />
              <span className="text-xs font-medium">Google Pay</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            All payment methods processed securely through PayPal
          </p>
        </div>

        <button
          id="signup-paypal-btn"
          disabled={!paypalReady || loading}
          className="w-full h-12 rounded-lg bg-[#0070ba] hover:bg-[#005ea6] text-white font-semibold text-base transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          data-testid="button-signup-pay"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : !paypalReady ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading PayPal...
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788l.038-.2.728-4.616.047-.255a.924.924 0 0 1 .912-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.777-4.49z" />
              </svg>
              Pay {plan.price} with PayPal
            </>
          )}
        </button>

        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Lock className="w-3 h-3" />
            <span>SSL Encrypted</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="w-3 h-3" />
            <span>Fraud Protected</span>
          </div>
        </div>
      </Card>

      <div className="text-center">
        <button
          onClick={onSkip}
          className="text-sm text-muted-foreground hover:text-foreground underline"
          data-testid="button-skip-payment"
        >
          Skip for now — start with free access
        </button>
      </div>
    </div>
  );
}
