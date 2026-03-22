import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, MailOpen, Phone, User, Clock, MessageSquare, Search, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

interface ContactMessage {
  id: string; student_name: string; parent_name: string; phone: string;
  admission_no: string | null; message: string; is_read: boolean; created_at: string;
}

const MessagesManager = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => { fetchMessages(); }, []);

  const fetchMessages = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (error) { toast({ title: "Error", description: "Failed to load messages.", variant: "destructive" }); }
    else { setMessages(data || []); }
    setLoading(false);
  };

  const toggleRead = async (msg: ContactMessage) => {
    const { error } = await supabase.from("contact_messages").update({ is_read: !msg.is_read }).eq("id", msg.id);
    if (!error) setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, is_read: !m.is_read } : m));
  };

  const filtered = messages.filter(m =>
    m.student_name.toLowerCase().includes(search.toLowerCase()) || m.parent_name.toLowerCase().includes(search.toLowerCase()) ||
    m.phone.includes(search) || (m.admission_no && m.admission_no.includes(search))
  );
  const unreadCount = messages.filter(m => !m.is_read).length;

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="font-display text-2xl font-bold text-foreground">Messages</h1>
        <p className="text-sm text-muted-foreground font-body mt-1">
          {unreadCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold">
              {unreadCount} unread
            </span>
          ) : "All caught up!"}
        </p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by student, parent, phone, or admission no..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="admin-input pl-10 h-11" />
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted-foreground font-body">Loading messages...</div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><MessageSquare className="h-12 w-12 text-muted-foreground/30" /></div>
          <p className="text-muted-foreground font-body">{search ? "No messages match your search." : "No messages yet."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg, i) => (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`admin-card overflow-hidden transition-all duration-300 ${!msg.is_read ? "border-primary/25 shadow-md shadow-primary/[0.05]" : ""}`}>
              <button onClick={() => setExpandedId(expandedId === msg.id ? null : msg.id)}
                className="w-full p-4 md:p-5 text-left flex items-start gap-3 md:gap-4">
                <div className={`flex-shrink-0 mt-0.5 p-2.5 rounded-xl ${msg.is_read ? "bg-muted/60" : "bg-gradient-to-br from-primary/15 to-primary/5"}`}>
                  {msg.is_read ? <MailOpen className="h-4 w-4 text-muted-foreground" /> : <Mail className="h-4 w-4 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground text-sm font-body">{msg.student_name}</span>
                    {!msg.is_read && <Badge className="bg-gradient-to-r from-primary/15 to-primary/10 text-primary border-primary/15 text-[10px] px-1.5">New</Badge>}
                    {msg.admission_no && <Badge variant="outline" className="text-[10px] px-1.5 border-border/50">#{msg.admission_no}</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground font-body mt-0.5 flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1"><User className="h-3 w-3" />{msg.parent_name}</span>
                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{msg.phone}</span>
                  </p>
                  <p className="text-sm text-muted-foreground font-body mt-1 truncate">{msg.message}</p>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <span className="text-[10px] text-muted-foreground font-body flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {format(new Date(msg.created_at), "dd MMM, hh:mm a")}
                  </span>
                  {expandedId === msg.id ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </div>
              </button>
              {expandedId === msg.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="px-4 md:px-5 pb-4 md:pb-5 border-t border-border/30">
                  <div className="pt-4 space-y-3">
                    <div className="bg-muted/30 rounded-xl p-4 border border-border/20">
                      <p className="text-sm text-foreground font-body whitespace-pre-wrap">{msg.message}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <Button size="sm" variant="outline" onClick={() => toggleRead(msg)} className="text-xs gap-1.5 border-border/50 hover:bg-primary/5">
                        {msg.is_read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                        Mark as {msg.is_read ? "Unread" : "Read"}
                      </Button>
                      <a href={`tel:${msg.phone}`}>
                        <Button size="sm" variant="outline" className="text-xs gap-1.5 border-border/50 hover:bg-secondary/5 hover:text-secondary hover:border-secondary/30">
                          <Phone className="h-3.5 w-3.5" /> Call
                        </Button>
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MessagesManager;
