import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Brain, ArrowLeft } from "lucide-react";
import { useSEO } from "@/components/seo";

export default function TermsPage() {
  useSEO({
    title: "Terms of Service | CogniTest",
    description: "CogniTest Terms of Service — your rights and responsibilities when using our platform.",
    canonical: "/terms",
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm">CogniTest</span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
        <p className="text-muted-foreground mb-8 text-sm">Last updated: April 2026</p>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8 text-sm leading-7">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
            <p>By accessing or using CogniTest, you agree to be bound by these Terms of Service. If you do not agree, please discontinue use of the platform immediately.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. Account Responsibilities</h2>
            <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must provide accurate information during registration and keep it up to date.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Subscriptions and Payments</h2>
            <p>Paid subscriptions are billed in advance. You may cancel at any time; cancellation takes effect at the end of the current billing period. All payments are processed securely through PayPal. We do not offer refunds for partial billing periods except where required by applicable law.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Acceptable Use</h2>
            <p>You agree not to share, resell, or reproduce CogniTest content without permission. You agree not to reverse-engineer, scrape, or attempt to extract our AI models or question databases. One account is permitted per individual user.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Intellectual Property</h2>
            <p>All content on CogniTest, including questions, explanations, AI responses, and interface designs, is the intellectual property of CogniTest and its licensors. You are granted a limited, non-exclusive license to use the platform for personal educational purposes only.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Disclaimers</h2>
            <p>CogniTest is provided "as is." While we strive for accuracy, we do not guarantee specific score improvements. Practice questions are educational tools and are not affiliated with, endorsed by, or licensed by the College Board, ACT, ETS, AAMC, or ETS TOEFL.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Limitation of Liability</h2>
            <p>To the maximum extent permitted by law, CogniTest shall not be liable for indirect, incidental, or consequential damages. Our total liability shall not exceed the amount you paid in the 12 months preceding the claim.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. Changes to Terms</h2>
            <p>We may update these Terms periodically. Continued use after changes constitutes acceptance. We will notify users of material changes via email.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">9. Contact</h2>
            <p>For questions about these Terms, contact us at <a href="mailto:info@n-aitech.com" className="text-primary underline">info@n-aitech.com</a> or call <a href="tel:+15712382689" className="text-primary underline">1-571-238-2689</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
