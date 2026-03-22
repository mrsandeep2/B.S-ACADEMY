import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Mail, GraduationCap, IndianRupee, Image, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const AdminOverview = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalMessages: 0, unread: 0, totalBanners: 0, totalResults: 0 });

  useEffect(() => {
    const fetchAll = async () => {
      const [msgs, banners, results] = await Promise.all([
        supabase.from("contact_messages").select("is_read"),
        supabase.from("hero_banners").select("id"),
        supabase.from("student_results").select("id"),
      ]);
      setStats({
        totalMessages: msgs.data?.length || 0,
        unread: msgs.data?.filter(m => !m.is_read).length || 0,
        totalBanners: banners.data?.length || 0,
        totalResults: results.data?.length || 0,
      });
    };
    fetchAll();
  }, []);

  const statCards = [
    { label: "Messages", value: stats.totalMessages, sub: `${stats.unread} unread`, icon: MessageSquare,
      gradient: "from-primary/15 via-primary/8 to-primary/3", iconGradient: "from-primary to-primary/70", link: "/admin/messages" },
    { label: "Hero Banners", value: stats.totalBanners, sub: "Active slides", icon: Image,
      gradient: "from-secondary/15 via-secondary/8 to-secondary/3", iconGradient: "from-secondary to-secondary/70", link: "/admin/banners" },
    { label: "Student Results", value: stats.totalResults, sub: "Published", icon: GraduationCap,
      gradient: "from-accent/15 via-accent/8 to-accent/3", iconGradient: "from-accent to-accent/70", link: "/admin/results" },
    { label: "Fee Management", value: "—", sub: "Coming soon", icon: IndianRupee,
      gradient: "from-muted/60 via-muted/40 to-muted/20", iconGradient: "from-muted-foreground/60 to-muted-foreground/40", link: "/admin/fees" },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="admin-page-header">
        <h1 className="font-display text-3xl font-bold text-foreground">Welcome back, Admin 👋</h1>
        <p className="text-sm text-muted-foreground font-body mt-1">Here's what's happening at B.S Academy today</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            onClick={() => navigate(card.link)}
            className={`relative cursor-pointer group bg-gradient-to-br ${card.gradient} rounded-2xl border border-border/30 p-5 hover:border-border/60 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${card.iconGradient} text-white shadow-sm`}>
                <card.icon className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <p className="text-3xl font-bold text-foreground font-display">{card.value}</p>
            <p className="text-sm font-medium text-foreground/80 font-body">{card.label}</p>
            <p className="text-xs text-muted-foreground font-body mt-0.5">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
            <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
            Recent Messages
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate("/admin/messages")} className="text-primary font-body text-xs gap-1">
            View all <ArrowUpRight className="h-3 w-3" />
          </Button>
        </div>
        <RecentMessages />
      </motion.div>
    </div>
  );
};

const RecentMessages = () => {
  const [messages, setMessages] = useState<any[]>([]);
  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(5);
      setMessages(data || []);
    };
    fetch();
  }, []);

  if (messages.length === 0) {
    return (
      <div className="admin-card p-8 text-center">
        <Mail className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground font-body">No messages yet</p>
      </div>
    );
  }

  return (
    <div className="admin-card-elevated divide-y divide-border/20 overflow-hidden">
      {messages.map((msg) => (
        <div key={msg.id} className={`flex items-center gap-3 px-5 py-4 transition-colors hover:bg-primary/[0.03] ${!msg.is_read ? "bg-primary/[0.02]" : ""}`}>
          <div className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${msg.is_read ? "bg-border" : "bg-gradient-to-r from-primary to-secondary shadow-sm shadow-primary/30"}`} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground font-body truncate">{msg.student_name}</p>
            <p className="text-xs text-muted-foreground font-body truncate">{msg.message}</p>
          </div>
          <span className="text-[10px] text-muted-foreground font-body flex-shrink-0">
            {new Date(msg.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </span>
        </div>
      ))}
    </div>
  );
};

export default AdminOverview;
