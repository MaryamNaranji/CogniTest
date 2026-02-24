import { useState, useEffect } from "react";
import { Link, useSearch } from "wouter";
import { useSEO } from "@/components/seo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Brain,
  ArrowLeft,
  CheckCircle2,
  Shield,
  Lock,
  CreditCard,
  Smartphone,
  Loader2,
} from "lucide-react";

const plans: Record<string, { name: string; price: string; amount: string; features: string[] }> = {
  starter: {
    name: "Starter",
    price: "$29/month",
    amount: "29.00",
    features: ["1 test type", "Basic diagnostic", "500 practice questions", "Progress tracking", "Email support"],
  },
  pro: {
    name: "Pro",
    price: "$49/month",
    amount: "49.00",
    features: [
      "All 5 test types",
      "Full Cognitive Twin",
      "Unlimited questions",
      "Predictive coaching",
      "Adaptive simulations",
      "Priority support",
    ],
  },
  elite: {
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
};

export default function CheckoutPage() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const planKey = params.get("plan") || "pro";
  const plan = plans[planKey] || plans.pro;

  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [paypalReady, setPaypalReady] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);

  useSEO({
    title: `Subscribe to ${plan.name} Plan | CogniTest`,
    description: `Subscribe to CogniTest ${plan.name} plan for ${plan.price}. Pay securely with PayPal, credit card, debit card, Apple Pay, or Google Pay.`,
    keywords: "CogniTest subscription, test prep subscription, PayPal payment, secure checkout",
    canonical: "/checkout",
  });

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    const loadPayPalSDK = async () => {
      try {
        if (!(window as any).paypal) {
          const script = document.createElement("script");
          script.src = import.meta.env.PROD
            ? "https://www.paypal.com/web-sdk/v6/core"
            : "https://www.sandbox.paypal.com/web-sdk/v6/core";
          script.async = true;
          script.onload = () => {
            initPayPal();
          };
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
                await fetch("/api/subscriptions", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: email || "subscriber@cognitest.com",
                    planName: plan.name,
                    amount: plan.amount,
                    currency: "USD",
                    paypalOrderId: data.orderId,
                    status: "completed",
                  }),
                });

                setPaymentComplete(true);
                toast({
                  title: "Payment Successful!",
                  description: `You're now subscribed to the ${plan.name} plan. Welcome to CogniTest!`,
                });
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
          if (!email || !email.includes("@")) {
            toast({
              title: "Email Required",
              description: "Please enter a valid email address before proceeding.",
              variant: "destructive",
            });
            return;
          }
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

        const paypalBtn = document.getElementById("paypal-checkout-btn");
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
  }, [email, plan]);

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2" data-testid="text-payment-success">Payment Successful!</h1>
          <p className="text-muted-foreground mb-6">
            Welcome to CogniTest {plan.name}! Your subscription is now active. Start preparing for your exams with AI-powered coaching.
          </p>
          <Link href="/dashboard">
            <Button className="w-full" data-testid="button-go-to-dashboard">
              Go to Dashboard
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/#pricing">
          <Button variant="ghost" className="mb-6" data-testid="button-back-to-pricing">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Plans
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold" data-testid="text-checkout-title">Subscribe to {plan.name}</h1>
                <p className="text-muted-foreground text-sm">Secure checkout powered by PayPal</p>
              </div>
            </div>

            <Card className="p-6 mb-6">
              <h2 className="font-semibold mb-4">Order Summary</h2>
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                <div>
                  <p className="font-medium">CogniTest {plan.name} Plan</p>
                  <p className="text-sm text-muted-foreground">Monthly subscription</p>
                </div>
                <p className="text-xl font-bold" data-testid="text-plan-price">{plan.price}</p>
              </div>
              <div className="space-y-2">
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-emerald-600" />
                <h3 className="font-semibold">Security & Protection</h3>
              </div>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 mt-0.5 text-blue-500 flex-shrink-0" />
                  <span>Your payment information is encrypted and processed securely by PayPal. We never store your card details.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 mt-0.5 text-emerald-500 flex-shrink-0" />
                  <span>PayPal Buyer Protection covers all transactions. Full refund if you're not satisfied within 30 days.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 mt-0.5 text-purple-500 flex-shrink-0" />
                  <span>256-bit SSL encryption protects all data in transit. PCI DSS Level 1 compliant.</span>
                </div>
              </div>
            </Card>
          </div>

          <div>
            <Card className="p-6">
              <h2 className="font-semibold mb-4">Payment Details</h2>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-email"
                />
                <p className="text-xs text-muted-foreground mt-1">Receipt and account details will be sent here</p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">Payment Method</label>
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
                <p className="text-xs text-muted-foreground text-center mb-4">
                  All payment methods are processed securely through PayPal
                </p>
              </div>

              <div className="space-y-3">
                <button
                  id="paypal-checkout-btn"
                  disabled={!paypalReady || loading}
                  className="w-full h-12 rounded-lg bg-[#0070ba] hover:bg-[#005ea6] text-white font-semibold text-base transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid="button-paypal-checkout"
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
                      Pay with PayPal — {plan.price}
                    </>
                  )}
                </button>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    <span>SSL Encrypted</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    <span>Fraud Protected</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>PCI Compliant</span>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-4 text-center">
              <p className="text-xs text-muted-foreground">
                By subscribing, you agree to our Terms of Service and Privacy Policy.
                You can cancel your subscription at any time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
