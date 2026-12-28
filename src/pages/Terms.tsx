import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SITE = "AgriLink";
const LAST_UPDATED = "December 27, 2026";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: `By accessing or using ${SITE}, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these Terms, you must discontinue use of the platform immediately.`,
  },
  {
    title: "2. Eligibility",
    body: `You must be at least 18 years old to register and order from ${SITE}. By creating an account, you confirm that you meet this minimum age requirement and that the details you provide are accurate.`,
  },
  {
    title: "3. Account Registration & One Account Policy",
    body: `Each user is permitted to hold only one (1) account on the platform. The creation of multiple accounts by a single individual is strictly prohibited and constitutes a violation of these Terms. Any user found to have created multiple accounts will have all associated accounts permanently suspended.`,
  },
  {
    title: "4. What AgriLink Sells",
    body: `${SITE} sells physical goods only — farm inputs and agro supplies such as fertilizer, compost, LPG refills, oxygen refills and solar pump equipment. ${SITE} does not sell investment products and does not operate a deposit, savings or investment scheme. No purchase earns returns, interest, profits or income of any kind, and no product is offered with a guaranteed payout.`,
  },
  {
    title: "5. Prices, Payment & Wallet",
    body: `All prices are listed in Ghana cedis, starting from ₵120, and include delivery and handling. The price shown on each product card is the amount charged to your wallet. Payment is made from your wallet after a top-up by Mobile Money or card; any payment processing charge is displayed before you confirm the top-up. Wallet top-ups are store credit for buying goods and are not deposits for investment.`,
  },
  {
    title: "6. Orders & Delivery",
    body: `Orders are dispatched within 24 hours of confirmed payment. Delivery takes 1–2 working days in Accra and 2–5 working days in other regions, and may take longer for the Solar Pump Converter Kit. We will call the phone number on your account to arrange delivery. If a delivery attempt fails, we will contact you to reschedule.`,
  },
  {
    title: "7. Inspection, Claims & Returns",
    body: `Inspect your goods on arrival. If an item is short, damaged or off-spec, report it through the support panel within 48 hours of delivery with a photo; verified claims receive a replacement or a refund to your wallet. Unopened, undamaged goods may be returned within 7 days of delivery. Gas and oxygen refills cannot be returned once the tamper seal is broken, unless they are faulty.`,
  },
  {
    title: "8. Balances & Withdrawals",
    body: `Your wallet shows a shopping balance, used to pay for orders, and a cash balance, which holds refunds and account credits. The cash balance can be withdrawn to Mobile Money: the minimum withdrawal is ₵20, a 15% processing fee applies, and requests are reviewed within 24 to 72 hours, excluding weekends and public holidays. Unused shopping balance can be refunded to your cash balance by contacting support.`,
  },
  {
    title: "9. User Conduct",
    body: `You agree not to engage in fraudulent activity, abuse of the platform, harassment of other users, or any behavior that disrupts the normal operation of the site. Violations may result in account suspension or termination without notice.`,
  },
  {
    title: "10. Intellectual Property",
    body: `All content on this platform, including but not limited to logos, text, graphics, and software, is the exclusive property of ${SITE} and may not be copied, reproduced, or distributed without prior written permission.`,
  },
  {
    title: "11. Privacy",
    body: `By using this site, you consent to the collection and use of your personal data as needed to process orders, deliver goods, and provide support. We do not sell user data to third parties.`,
  },
  {
    title: "12. Limitation of Liability",
    body: `${SITE} shall not be held liable for any indirect, incidental, or consequential damages arising from the use or inability to use the platform, or from misuse of goods after delivery, including but not limited to loss due to user error or improper storage.`,
  },
  {
    title: "13. Account Suspension & Termination",
    body: `We reserve the right to suspend or permanently terminate any account at our discretion if a user is found to be in violation of these Terms, engaged in suspicious activity, or acting in a manner harmful to the platform or its users.`,
  },
  {
    title: "14. Modifications to Terms",
    body: `${SITE} reserves the right to update or modify these Terms at any time. Continued use of the platform after changes are published constitutes acceptance of the revised Terms.`,
  },
  {
    title: "15. Governing Law",
    body: `These Terms shall be governed and interpreted in accordance with the laws of the Republic of Ghana. Any disputes arising shall be resolved through the appropriate legal channels.`,
  },
  {
    title: "16. Contact Us",
    body: `If you have any questions about these Terms, contact our support team via the support panel available within the user interface.`,
  },
];

const Terms = () => {
  return (
    <div className="min-h-screen bg-transparent text-foreground">
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur border-b border-border">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-heading transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back</span>
          </Link>
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/agrilink-mark.jpg"
              alt="AgriLink logo"
              className="w-8 h-8 rounded-full object-cover border border-gold/30"
            />
            <span className="font-semibold text-heading tracking-tight">{SITE}</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-16">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Legal</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-heading mb-3 leading-tight">
            Terms and Conditions
          </h1>
          <p className="text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
          <p className="mt-6 text-base leading-relaxed text-foreground">
            Welcome to {SITE}. These Terms and Conditions outline the rules and regulations for the use of our
            platform. Please read them carefully before using our services.
          </p>
        </div>

        <div className="space-y-8">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-lg sm:text-xl font-semibold text-heading mb-2">{s.title}</h2>
              <p className="text-[15px] leading-relaxed text-foreground">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 p-5 rounded-xl bg-card/60 border border-border">
          <p className="text-sm text-muted-foreground">
            By continuing to use {SITE}, you acknowledge that you have read, understood, and agreed to these Terms and
            Conditions.
          </p>
        </div>
      </main>

      <footer className="border-t border-border bg-transparent">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 py-6 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {SITE}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Terms;
