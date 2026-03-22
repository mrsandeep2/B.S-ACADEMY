import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, X, Upload, Loader2, Play, GalleryHorizontalEnd, ImageIcon, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ImageCropperModal from "./ImageCropperModal";

const categories = ["Sports", "Cultural", "Academics", "Events"];

const GalleryMediaManager = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", category: "Sports", media_type: "image" as "image" | "video" });
  const [cropData, setCropData] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const fetchItems = async () => {
    const { data } = await supabase.from("gallery_items").select("*").order("created_at", { ascending: false });
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
    const channel = supabase
      .channel("gallery-media-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "gallery_items" }, () => {
        fetchItems();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    if (isVideo) {
      setSelectedFile(file);
      setForm((prev) => ({ ...prev, media_type: "video" }));
    } else {
      setForm((prev) => ({ ...prev, media_type: "image" }));
      const reader = new FileReader();
      reader.onload = () => setCropData(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = async (blob: Blob) => {
    setCropData(null);
    const file = new File([blob], `gallery-${Date.now()}.jpg`, { type: "image/jpeg" });
    setSelectedFile(file);
    toast({ title: "Image cropped! Click Upload to save." });
  };

  const handleUpload = async () => {
    if (!form.title.trim() || !selectedFile) {
      toast({ title: "Title and file are required", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      const ext = selectedFile.name.split(".").pop();
      const path = `gallery/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("gallery").upload(path, selectedFile);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from("gallery").getPublicUrl(path);

      const { error } = await supabase.from("gallery_items").insert({
        title: form.title,
        category: form.category,
        media_type: form.media_type,
        media_url: publicUrl,
      });
      if (error) throw error;
      toast({ title: "Media added to gallery" });
      setForm({ title: "", category: "Sports", media_type: "image" });
      setSelectedFile(null);
      setShowForm(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("gallery_items").delete().eq("id", id);
    if (error) { toast({ title: "Error deleting", variant: "destructive" }); return; }
    toast({ title: "Item deleted" });
  };

  if (loading) return <p className="text-muted-foreground text-center py-12 font-body">Loading gallery...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-muted-foreground font-body">
          <span className="inline-flex items-center gap-1.5 bg-accent/10 text-accent px-2.5 py-0.5 rounded-full text-xs font-semibold">
            {items.length} items
          </span>
          <span className="ml-2">Photos & videos. Images cropped before upload.</span>
        </p>
        <Button onClick={() => { setShowForm(!showForm); if (showForm) { setSelectedFile(null); } }} className={`gap-2 ${showForm ? "bg-muted text-muted-foreground hover:bg-muted/80" : "admin-btn-accent"}`} size="sm">
          {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {showForm ? "Cancel" : "Add Media"}
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="admin-form space-y-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label className="admin-label">Title *</Label>
              <Input placeholder="Media title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border/50 shadow-xl">
                  {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="admin-label">Type</Label>
              <Input value={form.media_type} disabled className="admin-input mt-1.5 bg-muted/30" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-body text-muted-foreground border border-dashed border-border/50 rounded-xl px-4 py-2.5 hover:bg-primary/5 hover:border-primary/30 transition-all">
              <Upload className="h-4 w-4" />
              {selectedFile ? `✓ ${selectedFile.name.slice(0, 20)}...` : "Choose image/video"}
              <input type="file" accept="image/*,video/*" className="hidden" onChange={handleFileSelect} />
            </label>
            <Button onClick={handleUpload} disabled={uploading || !selectedFile} className="gap-2 ml-auto admin-btn-primary" size="sm">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              {uploading ? "Uploading..." : "Upload"}
            </Button>
          </div>
        </motion.div>
      )}

      {items.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4">
            <GalleryHorizontalEnd className="h-12 w-12 text-muted-foreground/30" />
          </div>
          <p className="text-sm text-muted-foreground font-body">No gallery items yet. Upload photos & videos.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {items.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              className="relative group rounded-xl overflow-hidden border border-border/50 aspect-square bg-card shadow-sm">
              {item.media_type === "image" ? (
                <img src={item.media_url} alt={item.title} className="w-full h-full object-cover" loading="lazy" />
              ) : (
                <div className="relative w-full h-full bg-muted/40">
                  <video
                    src={item.media_url}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    autoPlay
                    playsInline
                    preload="metadata"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="p-3 rounded-full bg-background/60 backdrop-blur-sm border border-border/40">
                      <Play className="h-7 w-7 text-foreground/80" />
                    </div>
                  </div>
                </div>
              )}

              <div className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-background/75 backdrop-blur-sm border border-border/50">
                {item.media_type === "image" ? <ImageIcon className="h-3 w-3 text-foreground/80" /> : <Video className="h-3 w-3 text-foreground/80" />}
                <span className="text-[10px] font-semibold text-foreground/90 uppercase tracking-wide">{item.media_type}</span>
              </div>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/85 via-foreground/45 to-transparent p-2 pt-8">
                <p className="text-primary-foreground text-xs font-semibold truncate">{item.title}</p>
                <p className="text-primary-foreground/70 text-[10px]">{item.category}</p>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1.5 right-1.5 h-7 w-7 text-primary-foreground/80 bg-foreground/30 backdrop-blur-sm hover:bg-destructive hover:text-primary-foreground opacity-0 group-hover:opacity-100 transition-all"
                onClick={() => handleDelete(item.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Crop Modal - 3:2 for gallery landscape */}
      {cropData && (
        <ImageCropperModal
          imageSrc={cropData}
          aspect={3 / 2}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropData(null)}
        />
      )}
    </div>
  );
};

export default GalleryMediaManager;
