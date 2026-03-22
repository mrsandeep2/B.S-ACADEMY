import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Edit2, Check, X, Upload, Loader2, Shield, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ImageCropperModal from "./ImageCropperModal";

interface MentorProfile {
  id: string;
  full_name: string;
  subject: string;
  photo_url: string | null;
  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
  sort_order: number;
  is_active: boolean;
}

const MentorProfileManager = () => {
  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    subject: "",
    photo_url: "" as string | null,
    facebook_url: "",
    instagram_url: "",
    twitter_url: "",
    is_active: true,
  });
  const { toast } = useToast();

  const fetchMentors = async () => {
    const { data } = await supabase
      .from("mentor_profiles")
      .select("*")
      .order("sort_order", { ascending: true });
    setMentors((data as MentorProfile[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMentors();
    const channel = supabase
      .channel("mentor-profiles-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "mentor_profiles" }, () => {
        fetchMentors();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropSrc(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleCropComplete = async (blob: Blob) => {
    setCropSrc(null);
    setUploading(true);
    const path = `mentor-profiles/${Date.now()}.webp`;
    const { error } = await supabase.storage.from("student-photos").upload(path, blob, { contentType: "image/webp" });
    if (error) {
      toast({ title: "Upload failed", variant: "destructive" });
      setUploading(false);
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from("student-photos").getPublicUrl(path);
    setForm((prev) => ({ ...prev, photo_url: publicUrl }));
    setUploading(false);
  };

  const resetForm = () => {
    setForm({ full_name: "", subject: "", photo_url: "", facebook_url: "", instagram_url: "", twitter_url: "", is_active: true });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    const payload = {
      full_name: form.full_name,
      subject: form.subject,
      photo_url: form.photo_url || null,
      facebook_url: form.facebook_url,
      instagram_url: form.instagram_url,
      twitter_url: form.twitter_url,
      is_active: form.is_active,
    };

    if (editingId) {
      const { error } = await supabase.from("mentor_profiles").update({ ...payload, updated_at: new Date().toISOString() }).eq("id", editingId);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Profile updated" });
    } else {
      const { error } = await supabase.from("mentor_profiles").insert({ ...payload, sort_order: mentors.length });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Mentor added" });
    }
    resetForm();
  };

  const handleEdit = (m: MentorProfile) => {
    setForm({
      full_name: m.full_name,
      subject: m.subject,
      photo_url: m.photo_url,
      facebook_url: m.facebook_url,
      instagram_url: m.instagram_url,
      twitter_url: m.twitter_url,
      is_active: m.is_active,
    });
    setEditingId(m.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("mentor_profiles").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Mentor removed" });
  };

  if (loading) return <p className="text-muted-foreground text-center py-12 font-body">Loading mentors...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-muted-foreground font-body">
          <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold">
            {mentors.length} mentors
          </span>
          <span className="ml-2 text-muted-foreground">Profiles shown in "Our Team" on the public website</span>
        </p>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2 admin-btn-primary" size="sm">
          <Plus className="h-4 w-4" /> Add Mentor
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="admin-form space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
              <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
              {editingId ? "Edit Mentor" : "Add Mentor"}
            </h2>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={resetForm}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Photo */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center overflow-hidden flex-shrink-0">
              {form.photo_url ? (
                <img src={form.photo_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary font-display font-bold text-xl">
                  {form.full_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?"}
                </span>
              )}
            </div>
            <div>
              <Label htmlFor="mentor-photo" className="admin-label cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border/50 hover:bg-muted/30 transition-colors">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "Uploading..." : "Upload Photo"}
              </Label>
              <input id="mentor-photo" type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
              {form.photo_url && (
                <button type="button" onClick={() => setForm(prev => ({ ...prev, photo_url: null }))} className="text-[10px] text-destructive ml-3 hover:underline">Remove</button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="admin-label">Full Name *</Label>
              <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="admin-input mt-1.5" placeholder="e.g. Mr. Rajesh Kumar" />
            </div>
            <div>
              <Label className="admin-label">Subject / Role</Label>
              <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="admin-input mt-1.5" placeholder="e.g. Mathematics" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label className="admin-label">Facebook URL</Label>
              <Input value={form.facebook_url} onChange={(e) => setForm({ ...form, facebook_url: e.target.value })} className="admin-input mt-1.5" placeholder="https://facebook.com/..." />
            </div>
            <div>
              <Label className="admin-label">Instagram URL</Label>
              <Input value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} className="admin-input mt-1.5" placeholder="https://instagram.com/..." />
            </div>
            <div>
              <Label className="admin-label">Twitter URL</Label>
              <Input value={form.twitter_url} onChange={(e) => setForm({ ...form, twitter_url: e.target.value })} className="admin-input mt-1.5" placeholder="https://x.com/..." />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
            <Label className="admin-label">Visible on public website</Label>
          </div>

          <div className="flex justify-end pt-2 border-t border-border/30">
            <Button onClick={handleSave} className="gap-2 admin-btn-primary">
              <Check className="h-4 w-4" /> {editingId ? "Update" : "Add Mentor"}
            </Button>
          </div>
        </motion.div>
      )}

      {cropSrc && (
        <ImageCropperModal imageSrc={cropSrc} aspect={1} cropShape="round" onCancel={() => setCropSrc(null)} onCropComplete={handleCropComplete} />
      )}

      {mentors.length === 0 && !showForm ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4">
            <Shield className="h-12 w-12 text-muted-foreground/30" />
          </div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Mentors Yet</h2>
          <p className="text-sm text-muted-foreground font-body">Click "Add Mentor" to create profiles for the public Our Team section.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mentors.map((m, i) => {
            const initials = m.full_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`bg-card border rounded-xl p-4 hover:shadow-md transition-shadow ${m.is_active ? "border-border/30" : "border-border/30 opacity-60"}`}>
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary font-display font-bold text-sm flex-shrink-0 overflow-hidden">
                    {m.photo_url ? (
                      <img src={m.photo_url} alt={m.full_name} className="w-full h-full object-cover" />
                    ) : initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-sm font-semibold text-foreground truncate">{m.full_name}</h3>
                    {m.subject && <p className="text-xs text-secondary font-semibold">{m.subject}</p>}
                    {!m.is_active && <span className="text-[10px] text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">Hidden</span>}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-primary/10" onClick={() => handleEdit(m)}>
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-destructive/10 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(m.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MentorProfileManager;
