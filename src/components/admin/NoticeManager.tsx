import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Notice {
  id: string; title: string; content: string; category: string;
  is_active: boolean; priority: number; created_at: string;
}

const categories = ["general", "exam", "holiday", "event", "admission", "fee"];

const NoticeManager = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", content: "", category: "general", priority: 0 });
  const { toast } = useToast();

  const fetchNotices = async () => {
    const { data } = await supabase.from("notices").select("*").order("priority", { ascending: false }).order("created_at", { ascending: false });
    setNotices((data as Notice[]) || []); setLoading(false);
  };
  useEffect(() => { fetchNotices(); }, []);

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) { toast({ title: "Please fill all fields", variant: "destructive" }); return; }
    if (editingId) {
      const { error } = await supabase.from("notices").update({ ...form, updated_at: new Date().toISOString() }).eq("id", editingId);
      if (error) { toast({ title: "Error updating notice", variant: "destructive" }); return; }
      toast({ title: "Notice updated" });
    } else {
      const { error } = await supabase.from("notices").insert(form);
      if (error) { toast({ title: "Error creating notice", variant: "destructive" }); return; }
      toast({ title: "Notice created" });
    }
    setForm({ title: "", content: "", category: "general", priority: 0 }); setShowForm(false); setEditingId(null); fetchNotices();
  };

  const handleEdit = (n: Notice) => { setForm({ title: n.title, content: n.content, category: n.category, priority: n.priority }); setEditingId(n.id); setShowForm(true); };
  const handleToggle = async (id: string, is_active: boolean) => { await supabase.from("notices").update({ is_active: !is_active }).eq("id", id); fetchNotices(); };
  const handleDelete = async (id: string) => { await supabase.from("notices").delete().eq("id", id); toast({ title: "Notice deleted" }); fetchNotices(); };

  const categoryColors: Record<string, string> = {
    general: "bg-primary/10 text-primary border-primary/15",
    exam: "bg-accent/10 text-accent border-accent/15",
    holiday: "bg-secondary/10 text-secondary border-secondary/15",
    event: "bg-purple-500/10 text-purple-600 border-purple-500/15",
    admission: "bg-blue-500/10 text-blue-600 border-blue-500/15",
    fee: "bg-amber-500/10 text-amber-600 border-amber-500/15",
  };

  return (
    <div>
      <div className="admin-page-header flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Notices</h1>
          <p className="text-sm text-muted-foreground font-body">Manage school notices & announcements</p>
        </div>
        <Button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ title: "", content: "", category: "general", priority: 0 }); }}
          className={`gap-2 ${showForm ? "bg-muted text-muted-foreground hover:bg-muted/80" : "admin-btn-primary"}`}>
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Cancel" : "Add Notice"}
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="admin-form space-y-4">
          <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
            <div className="w-1 h-5 rounded-full bg-gradient-to-b from-accent to-accent/50" />
            {editingId ? "Edit Notice" : "New Notice"}
          </h2>
          <div>
            <Label className="admin-label">Title</Label>
            <Input placeholder="Notice title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="admin-input mt-1.5" />
          </div>
          <div>
            <Label className="admin-label">Content</Label>
            <Textarea placeholder="Notice content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={4} className="admin-input mt-1.5" />
          </div>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label className="admin-label">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border/50 shadow-xl">
                  {categories.map((c) => <SelectItem key={c} value={c} className="capitalize font-body text-sm hover:bg-primary/5">{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="w-28">
              <Label className="admin-label">Priority</Label>
              <Input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) || 0 })} className="admin-input mt-1.5" />
            </div>
            <Button onClick={handleSave} className="gap-2 admin-btn-primary">
              <Check className="h-4 w-4" /> {editingId ? "Update" : "Save"}
            </Button>
          </div>
        </motion.div>
      )}

      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : notices.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><Bell className="h-12 w-12 text-muted-foreground/30" /></div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Notices</h2>
          <p className="text-sm text-muted-foreground font-body">Create your first school notice.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notices.map((notice, i) => (
            <motion.div key={notice.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className={`admin-card p-4 flex items-start gap-4 transition-opacity ${!notice.is_active ? "opacity-40" : ""}`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full capitalize border ${categoryColors[notice.category] || "bg-muted text-muted-foreground border-border/30"}`}>
                    {notice.category}
                  </span>
                  {notice.priority > 0 && <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/15">Priority {notice.priority}</span>}
                </div>
                <h3 className="font-display text-sm font-semibold text-foreground truncate">{notice.title}</h3>
                <p className="text-xs text-muted-foreground font-body line-clamp-2 mt-0.5">{notice.content}</p>
                <span className="text-[10px] text-muted-foreground/60 font-body mt-1.5 block">
                  {new Date(notice.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Switch checked={notice.is_active} onCheckedChange={() => handleToggle(notice.id, notice.is_active)} />
                <Button variant="ghost" size="icon" onClick={() => handleEdit(notice)} className="h-8 w-8 hover:bg-primary/10 hover:text-primary"><Edit2 className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(notice.id)} className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NoticeManager;
