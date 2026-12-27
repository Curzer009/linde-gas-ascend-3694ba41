import { Link, useLocation, useNavigate } from "react-router-dom";

const linkClass = "block text-left text-muted-foreground text-sm hover:text-gold transition-colors";

const Footer = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const goToAnchor = (hash: string) => {
    if (location.pathname === "/") {
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    navigate("/");
    window.setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 350);
  };

  return (
    <footer id="contact" className="py-16 bg-secondary/30 border-t border-gold/10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/agrilink-mark.jpg"
                alt="AgriLink logo"
                className="w-10 h-10 rounded-full object-cover border border-gold/30"
              />
              <span className="font-serif text-xl font-bold text-gradient-gold">AgriLink</span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              AgriLink is a Ghanaian farm-supply storefront. We connect producers directly with farms and households —
              producers keep 80–87% of every sale, and buyers pay a normal market price.
            </p>
          </div>

          <div>
            <h4 className="font-serif text-lg font-bold text-foreground mb-4">Quick Links</h4>
            <div className="space-y-2">
              <Link to="/products" className={linkClass}>
                Products
              </Link>
              <button onClick={() => goToAnchor("#how-it-works")} className={`${linkClass} bg-transparent border-none p-0 cursor-pointer`}>
                How It Works
              </button>
              <button onClick={() => goToAnchor("#pricing")} className={`${linkClass} bg-transparent border-none p-0 cursor-pointer`}>
                Pricing &amp; Protection
              </button>
              <Link to="/about" className={linkClass}>
                About Us
              </Link>
              <Link to="/terms" className={linkClass}>
                Terms &amp; Conditions
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-bold text-foreground mb-4">Contact Us</h4>
            <a
              href="https://t.me/usersupportagent"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-gold hover:text-gold/80 transition-colors text-sm font-semibold"
            >
              Orders &amp; deliveries: @usersupportagent on Telegram
            </a>
            <p className="text-muted-foreground text-sm mt-1">Support panel in your account · 7 days a week</p>
          </div>
        </div>

        <div className="border-t border-gold/10 pt-8 text-center space-y-2">
          <p className="text-muted-foreground text-xs">
            AgriLink sells goods only. We do not offer investment products, returns or interest.
          </p>
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} AgriLink. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
