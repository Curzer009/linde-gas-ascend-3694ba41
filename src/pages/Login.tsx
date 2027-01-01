import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const identifier = username.trim();
    if (!identifier || !password.trim()) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    setLoading(true);
    setLoginError("");
    try {
      const { data, error } = await supabase.functions.invoke("username-login", {
        body: { identifier, password },
      });
      if (error || data?.error) {
        const status = (error as { context?: { status?: number } } | null)?.context?.status;
        setLoginError(status === 400 || status === 401 || data?.error
          ? "Your sign-in details were not accepted. Check your username, phone number or email and password, or contact the admin using Forgot Password below."
          : "Unable to connect to sign-in. Please check your connection and try again.");
        return;
      }
      if (!data?.session?.access_token || !data?.session?.refresh_token) {
        setLoginError("Unable to start your session. Please try again.");
        return;
      }
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });
      if (sessionError) {
        setLoginError("Unable to start your session. Please try again.");
        return;
      }
      toast({ title: "Welcome back!" });
      navigate("/products");
    } catch {
      setLoginError("Unable to connect to sign-in. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/agrilink-mark.jpg" alt="AGRILINK logo" className="w-16 h-16 rounded-full object-cover border border-gold/30 mx-auto mb-4" />
          <h1 className="font-serif text-3xl font-bold text-foreground mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to your AGRILINK account</p>
        </div>

        <form onSubmit={handleLogin} className="bg-card rounded-3xl border border-gold/10 p-8 space-y-5">
          <div>
            <label htmlFor="login-username" className="block text-sm font-medium text-muted-foreground mb-2">Username, Phone Number or Email</label>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username, phone number or email"
              autoComplete="username"
              maxLength={254}
              className="w-full px-4 py-3 rounded-xl bg-background border border-gold/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/30 transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-muted-foreground mb-2">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              maxLength={128}
              className="w-full px-4 py-3 rounded-xl bg-background border border-gold/10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-gold/30 transition-colors"
              required
            />
          </div>

          {loginError && <p role="alert" className="text-sm text-destructive">{loginError}</p>}
          <div className="text-right"><Link to="/forgot-password" className="text-sm text-gold hover:underline">Forgot Password?</Link></div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-gradient-gold text-primary-foreground font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <div className="text-center">
            <a
              href="https://t.me/usersupportagent"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-gold"
            >
              Need help? Connect to @usersupportagent on Telegram
            </a>
          </div>


          <p className="text-center text-muted-foreground text-sm">
            Don't have an account?{" "}
            <Link to="/signup" className="text-gold font-semibold hover:underline">
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
