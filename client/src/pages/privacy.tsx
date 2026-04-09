import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Brain, ArrowLeft } from "lucide-react";
import { useSEO } from "@/components/seo";

export default function PrivacyPage() {
  useSEO({
    title: "Privacy Policy | CogniTest",
    description: "CogniTest's Privacy Policy — how we collect, use, and protect your personal data.",
    canonical: "/privacy",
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
        <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground mb-8 text-sm">Last updated: April 2026</p>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8 text-sm leading-7">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Information We Collect</h2>
            <p>We collect information you provide directly, including your name, email address, and payment information when you create an account or purchase a subscription. We also collect usage data such as practice session results, quiz responses, and study patterns to power the Cognitive Twin technology.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. How We Use Your Information</h2>
            <p>We use your information to provide and improve our services, personalize your learning experience, process payments, send service-related communications, and provide customer support. Your study data is used exclusively to build and refine your Cognitive Twin profile.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Data Sharing</h2>
            <p>We do not sell your personal information. We may share data with trusted service providers (such as payment processors and AI infrastructure providers) solely to deliver our services. All third parties are contractually bound to protect your data.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Data Security</h2>
            <p>We implement industry-standard security measures including encrypted data transmission (TLS), hashed passwords (bcrypt), and secure session management. Payment information is handled exclusively by PCI DSS-compliant processors — we never store card details.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Your Rights</h2>
            <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us at <a href="mailto:info@n-aitech.com" className="text-primary underline">info@n-aitech.com</a>. You may also cancel your subscription at any time from your account settings.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Cookies</h2>
            <p>We use session cookies to keep you logged in. We do not use tracking cookies for advertising purposes. You can disable cookies in your browser settings, though this may affect login functionality.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Children's Privacy</h2>
            <p>CogniTest is not directed to children under 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us immediately.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. Contact</h2>
            <p>For privacy-related questions, contact us at <a href="mailto:info@n-aitech.com" className="text-primary underline">info@n-aitech.com</a> or call <a href="tel:+15712382689" className="text-primary underline">1-571-238-2689</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
