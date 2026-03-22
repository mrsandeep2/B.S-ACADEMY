import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import {
  GraduationCap, Eye, EyeOff, LogIn, ArrowLeft, ShieldCheck,
  Mail, Lock, Sparkles, BookOpen, Users, Hash
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type Role = "admin" | "teacher" | "student";

const roles: { id: Role; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: "admin", label: "Admin", icon: <ShieldCheck className="h-6 w-6" />, desc: "School management" },
  { id: "teacher", label: "Teacher", icon: <BookOpen className="h-6 w-6" />, desc: "Class & students" },
  { id: "student", label: "Student", icon: <Users className="h-6 w-6" />, desc: "My dashboard" },
];

const quotes = [
  { text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
  { text: "The beautiful thing about learning is that nobody can take it away from you.", author: "B.B. King" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
];

const roleRedirects: Record<Role, string> = {
  admin: "/admin",
  teacher: "/teacher",
  student: "/student",
};

const Login = () => {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quoteIndex] = useState(() => Math.floor(Math.random() * quotes.length));

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data } = await supabase.rpc("get_user_role", { _user_id: session.user.id });
        const role = (data as string) || "admin";
        navigate(roleRedirects[role as Role] || "/admin");
      }
    };
    checkSession();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setLoading(true);

    let loginEmail = email;

    // For students and teachers, look up email by admission number
    if (selectedRole === "student" || selectedRole === "teacher") {
      const { data, error } = await supabase.rpc("get_email_by_admission_no", {
        _admission_no: admissionNo,
      });
      if (error || !data) {
        setLoading(false);
        toast({ title: "Login Failed", description: "Credential not found.", variant: "destructive" });
        return;
      }
      loginEmail = data as string;
    }

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (error) {
      setLoading(false);
      toast({ title: "Login Failed", description: error.message, variant: "destructive" });
      return;
    }

    // Verify user has the selected role
    const { data: userRole } = await supabase.rpc("get_user_role", {
      _user_id: authData.user.id,
    });

    if (userRole !== selectedRole) {
      await supabase.auth.signOut();
      setLoading(false);
      toast({
        title: "Access Denied",
        description: `You don't have ${selectedRole} access.`,
        variant: "destructive",
      });
      return;
    }

    // Check if student is blocked
    if (selectedRole === "student") {
      const { data: studentData } = await supabase.from("students").select("is_blocked").eq("user_id", authData.user.id).maybeSingle();
      if (studentData?.is_blocked) {
        await supabase.auth.signOut();
        setLoading(false);
        toast({ title: "Account Blocked", description: "Your account has been blocked. Contact school administration.", variant: "destructive" });
        return;
      }
    }

    setLoading(false);
    toast({ title: "Welcome!", description: "Login successful." });
    navigate(roleRedirects[selectedRole]);
  };

  return (
    <PageTransition>
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Left decorative panel — desktop only */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 items-center justify-center p-12">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} className="absolute top-20 right-20 w-72 h-72 rounded-full border border-white/[0.05]" />
        <motion.div animate={{ rotate: -360 }} transition={{ duration: 80, repeat: Infinity, ease: "linear" }} className="absolute bottom-20 left-10 w-96 h-96 rounded-full border border-white/[0.04]" />
        <motion.div animate={{ y: [-20, 20, -20] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="absolute top-1/3 left-1/4 w-20 h-20 rounded-2xl bg-amber-400/10 rotate-12 blur-sm" />
        <motion.div animate={{ y: [15, -15, 15] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-1/3 right-1/4 w-32 h-32 rounded-full bg-blue-400/10 blur-lg" />

        <div className="relative z-10 max-w-md text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex p-4 rounded-2xl bg-white/10 mb-8">
              <GraduationCap className="h-12 w-12 text-amber-400" />
            </div>
            <h1 className="font-display text-4xl font-bold text-white mb-4">B.S Academy</h1>
            <p className="text-white/50 text-sm font-mono-display uppercase tracking-[0.2em] mb-12">Nurturing Young Minds</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }} className="bg-white/[0.06] backdrop-blur-sm rounded-2xl p-8 border border-white/[0.08]">
            <Sparkles className="h-5 w-5 text-amber-400 mx-auto mb-4" />
            <blockquote className="text-white/80 text-lg font-display italic leading-relaxed mb-4">"{quotes[quoteIndex].text}"</blockquote>
            <cite className="text-amber-400/70 text-sm font-body not-italic">— {quotes[quoteIndex].author}</cite>
          </motion.div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-background relative">
        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => selectedRole ? setSelectedRole(null) : navigate("/")} className="absolute top-6 left-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group">
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          {selectedRole ? "Back to roles" : "Back to Home"}
        </motion.button>

        <div className="w-full max-w-md">
          {/* Mobile header */}
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="lg:hidden text-center mb-8">
            <div className="inline-flex p-3 rounded-xl bg-primary/10 mb-3">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <h2 className="font-display text-xl font-bold text-foreground">B.S Academy</h2>
          </motion.div>

          <AnimatePresence mode="wait">
            {!selectedRole ? (
              /* Role Selection */
              <motion.div
                key="role-select"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center mb-8">
                  <h2 className="font-display text-2xl font-bold text-foreground mb-2">Welcome Back</h2>
                  <p className="text-sm text-muted-foreground font-body">Select your role to continue</p>
                </div>

                <div className="space-y-3">
                  {roles.map((role, i) => (
                    <motion.button
                      key={role.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={() => setSelectedRole(role.id)}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 group"
                    >
                      <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        {role.icon}
                      </div>
                      <div className="text-left flex-1">
                        <p className="font-display font-semibold text-foreground">{role.label}</p>
                        <p className="text-xs text-muted-foreground font-body">{role.desc}</p>
                      </div>
                      <ArrowLeft className="h-4 w-4 text-muted-foreground rotate-180 group-hover:translate-x-1 transition-transform" />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              /* Login Form */
              <motion.div
                key="login-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2.5 rounded-xl bg-primary/10">
                    {roles.find(r => r.id === selectedRole)?.icon}
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold text-foreground">
                      {roles.find(r => r.id === selectedRole)?.label} Login
                    </h2>
                    <p className="text-xs text-muted-foreground font-body">
                      {roles.find(r => r.id === selectedRole)?.desc}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div className="space-y-4">
                    {selectedRole === "student" || selectedRole === "teacher" ? (
                      <div className="relative">
                        <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="text"
                          placeholder={selectedRole === "teacher" ? "Teacher ID (e.g. BSA0001)" : "Admission Number"}
                          value={admissionNo}
                          onChange={(e) => setAdmissionNo(e.target.value)}
                          className="pl-10 h-12 bg-muted/30 border-border/50 focus:border-primary/50 rounded-xl"
                          required
                        />
                      </div>
                    ) : (
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="email"
                          placeholder="Email address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 h-12 bg-muted/30 border-border/50 rounded-xl"
                          required
                        />
                      </div>
                    )}
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-12 h-12 bg-muted/30 border-border/50 focus:border-primary/50 rounded-xl"
                        required
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 font-semibold text-base group">
                    {loading ? "Signing in..." : <><LogIn className="mr-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" /> Sign In</>}
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
    </PageTransition>
  );
};

export default Login;
