import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, GripVertical, Image as ImageIcon, Save, Eye, EyeOff, ArrowUp, ArrowDown, Play } from "lucide-react";
import ImageCropperModal from "./ImageCropperModal";

interface Banner {
  id: string; title: string; subtitle: string; badge: string;
  image_url: string; sort_order: number; is_active: boolean;
}

const HERO_BANNER_ASPECT = 16 / 9;

const BannerManager = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [cropData, setCropData] = useState<{ bannerId: string; src: string } | null>(null);
  const { toast } = useToast();

  useEffect(() => { fetchBanners(); }, []);

  const fetchBanners = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("hero_banners").select("*").order("sort_order", { ascending: true });
    if (!error && data) setBanners(data);
    setLoading(false);
  };

  const addBanner = async () => {
    const maxOrder = banners.length > 0 ? Math.max(...banners.map((b) => b.sort_order)) + 1 : 0;
    const { data, error } = await supabase.from("hero_banners")
      .insert({ title: "", subtitle: "", badge: "", image_url: "", sort_order: maxOrder, is_active: true })
      .select().single();
    if (!error && data) { setBanners((prev) => [...prev, data]); toast({ title: "Banner added" }); }
  };

  const updateBanner = async (id: string, field: keyof Banner, value: string | boolean | number) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const saveBanner = async (banner: Banner) => {
    const { error } = await supabase.from("hero_banners").update({
      title: banner.title, subtitle: banner.subtitle, badge: banner.badge,
      image_url: banner.image_url, sort_order: banner.sort_order, is_active: banner.is_active,
    }).eq("id", banner.id);
    toast({ title: error ? "Error saving banner" : "Banner saved!", variant: error ? "destructive" : undefined });
  };

  const deleteBanner = async (id: string) => {
    const { error } = await supabase.from("hero_banners").delete().eq("id", id);
    if (!error) { setBanners((prev) => prev.filter((b) => b.id !== id)); toast({ title: "Banner deleted" }); }
  };

  const handleFileSelect = (id: string, file: File) => {
    const isVideo = file.type.startsWith("video/");
    if (isVideo) {
      // Upload video directly (no crop)
      uploadFile(id, file);
    } else {
      // Show crop modal for images
      const reader = new FileReader();
      reader.onload = () => setCropData({ bannerId: id, src: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = async (blob: Blob) => {
    if (!cropData) return;
    const file = new File([blob], `banner-${Date.now()}.jpg`, { type: "image/jpeg" });
    setCropData(null);
    await uploadFile(cropData.bannerId, file);
  };

  const uploadFile = async (id: string, file: File) => {
    setUploading(id);
    const ext = file.name.split(".").pop();
    const path = `${id}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("hero-banners").upload(path, file, { upsert: true });
    if (uploadError) { toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" }); setUploading(null); return; }
    const { data: urlData } = supabase.storage.from("hero-banners").getPublicUrl(path);
    const imageUrl = urlData.publicUrl;
    const { error } = await supabase.from("hero_banners").update({ image_url: imageUrl }).eq("id", id);
    if (!error) { setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, image_url: imageUrl } : b))); toast({ title: "Media uploaded!" }); }
    setUploading(null);
  };

  const moveOrder = async (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === banners.length - 1) return;
    const newBanners = [...banners];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    const tempOrder = newBanners[index].sort_order;
    newBanners[index].sort_order = newBanners[swapIndex].sort_order;
    newBanners[swapIndex].sort_order = tempOrder;
    [newBanners[index], newBanners[swapIndex]] = [newBanners[swapIndex], newBanners[index]];
    setBanners(newBanners);
    await Promise.all([
      supabase.from("hero_banners").update({ sort_order: newBanners[index].sort_order }).eq("id", newBanners[index].id),
      supabase.from("hero_banners").update({ sort_order: newBanners[swapIndex].sort_order }).eq("id", newBanners[swapIndex].id),
    ]);
  };

  const isVideo = (url: string) => /\.(mp4|webm|mov|avi|ogg)$/i.test(url);

  if (loading) return <div className="text-center py-12 text-muted-foreground font-body">Loading banners...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between !mb-4">
        <p className="text-xs text-muted-foreground font-body">
          <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold">
            {banners.length} banners
          </span>
          <span className="ml-2">Supports images & videos. Images are cropped in 16:9 to fit homepage banner.</span>
        </p>
        <Button onClick={addBanner} className="gap-2 admin-btn-accent" size="sm">
          <Plus className="h-3.5 w-3.5" /> Add Banner
        </Button>
      </div>

      {banners.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><ImageIcon className="h-12 w-12 text-muted-foreground/30" /></div>
          <p className="text-muted-foreground font-body">No banners yet. Add your first banner!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {banners.map((banner, index) => (
            <motion.div key={banner.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`admin-card-elevated overflow-hidden transition-all ${!banner.is_active ? "opacity-50" : ""}`}>
              <div className="flex flex-col md:flex-row">
                <div className="relative w-full md:w-64 h-40 md:h-auto flex-shrink-0 bg-gradient-to-br from-muted/60 to-muted/30">
                  {banner.image_url ? (
                    isVideo(banner.image_url) ? (
                      <div className="w-full h-full flex items-center justify-center bg-foreground/5">
                        <video src={banner.image_url} className="w-full h-full object-cover" muted />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-foreground/50 flex items-center justify-center">
                            <Play className="h-4 w-4 text-primary-foreground fill-primary-foreground ml-0.5" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-muted/20">
                        <img src={banner.image_url} alt={banner.title} className="w-full h-full object-contain" />
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><ImageIcon className="h-10 w-10 text-muted-foreground/20" /></div>
                  )}
                  <label className="absolute bottom-2 right-2 cursor-pointer">
                    <input type="file" accept="image/*,video/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFileSelect(banner.id, file); }} />
                    <div className="px-3 py-1.5 bg-foreground/80 backdrop-blur-sm text-primary-foreground text-xs rounded-lg font-body hover:bg-foreground/90 transition-colors">
                      {uploading === banner.id ? "Uploading..." : "Upload Image/Video"}
                    </div>
                  </label>
                </div>
                <div className="flex-1 p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0 hidden md:block" />
                      <span className="text-xs font-body font-semibold text-muted-foreground bg-muted/60 px-2.5 py-0.5 rounded-full border border-border/30">#{index + 1}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/10" onClick={() => moveOrder(index, "up")} disabled={index === 0}><ArrowUp className="h-3.5 w-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/10" onClick={() => moveOrder(index, "down")} disabled={index === banners.length - 1}><ArrowDown className="h-3.5 w-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { updateBanner(banner.id, "is_active", !banner.is_active); supabase.from("hero_banners").update({ is_active: !banner.is_active }).eq("id", banner.id); }}>
                        {banner.is_active ? <Eye className="h-3.5 w-3.5 text-secondary" /> : <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => deleteBanner(banner.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto] gap-3">
                    <div>
                      <Label className="admin-label">Title</Label>
                      <Input placeholder="Banner Title" value={banner.title} onChange={(e) => updateBanner(banner.id, "title", e.target.value)} className="admin-input mt-1" />
                    </div>
                    <div>
                      <Label className="admin-label">Badge</Label>
                      <Input placeholder="Badge" value={banner.badge} onChange={(e) => updateBanner(banner.id, "badge", e.target.value)} className="admin-input mt-1 w-full sm:w-32" />
                    </div>
                  </div>
                  <div>
                    <Label className="admin-label">Subtitle</Label>
                    <Textarea placeholder="Banner subtitle/description" value={banner.subtitle} onChange={(e) => updateBanner(banner.id, "subtitle", e.target.value)}
                      className="admin-input mt-1 min-h-[60px] resize-none" />
                  </div>
                  <Button size="sm" onClick={() => saveBanner(banner)} className="gap-1.5 admin-btn-primary">
                    <Save className="h-3.5 w-3.5" /> Save
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Crop Modal */}
      {cropData && (
        <ImageCropperModal
          imageSrc={cropData.src}
          aspect={HERO_BANNER_ASPECT}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropData(null)}
        />
      )}
    </div>
  );
};

export default BannerManager;
