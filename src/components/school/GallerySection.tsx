import { useState, useRef, useEffect, useCallback } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { X, ZoomIn, Sparkles, Play, Pause, Image as ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

const categories = ["All", "Sports", "Cultural", "Academics", "Events"];

type GalleryItem = Tables<"gallery_items">;

const gradientMap: Record<string, string> = {
  Sports: "from-secondary/30 via-secondary/10 to-primary/20",
  Cultural: "from-accent/30 via-accent/10 to-secondary/20",
  Academics: "from-primary/30 via-primary/10 to-accent/20",
  Events: "from-accent/25 via-secondary/15 to-primary/20",
};

const VideoCard = ({ item, span, index, isInView, filter }: { item: GalleryItem; span: string; index: number; isInView: boolean; filter: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  const togglePlay = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }, []);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{ duration: 0.45, delay: index * 0.06, type: "spring", damping: 20 }}
      onClick={togglePlay}
      className={`cursor-pointer group relative rounded-2xl md:rounded-3xl overflow-hidden border border-border/40 ${
        filter === "All" ? span : ""
      }`}
    >
      <video
        ref={videoRef}
        src={item.media_url}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        muted
        loop
        autoPlay
        playsInline
        preload="metadata"
        poster={item.thumbnail_url || undefined}
      />
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full bg-foreground/60 backdrop-blur-sm flex items-center justify-center transition-all duration-300 ${
          paused ? "opacity-100 scale-100" : "opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-75"
        }`}>
          {paused ? (
            <Play className="h-5 w-5 md:h-6 md:w-6 text-primary-foreground fill-primary-foreground ml-0.5" />
          ) : (
            <Pause className="h-5 w-5 md:h-6 md:w-6 text-primary-foreground fill-primary-foreground" />
          )}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
      <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 z-10">
        <span className="text-primary-foreground font-semibold text-xs md:text-sm font-body line-clamp-1">{item.title}</span>
        <span className="text-primary-foreground/60 text-[10px] md:text-xs font-body mt-0.5 block">{item.category}</span>
      </div>
    </motion.div>
  );
};

const GallerySection = () => {
  const [filter, setFilter] = useState("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  // Fetch gallery items
  useEffect(() => {
    const fetchItems = async () => {
      const { data } = await supabase
        .from("gallery_items")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setItems(data);
      setLoading(false);
    };
    fetchItems();

    // Realtime subscription
    const channel = supabase
      .channel("gallery-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "gallery_items" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setItems((prev) => [payload.new as GalleryItem, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setItems((prev) =>
              prev.map((item) =>
                item.id === (payload.new as GalleryItem).id
                  ? (payload.new as GalleryItem)
                  : item
              )
            );
          } else if (payload.eventType === "DELETE") {
            setItems((prev) =>
              prev.filter((item) => item.id !== (payload.old as { id: string }).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered =
    filter === "All" ? items : items.filter((g) => g.category === filter);

  // Determine grid span based on index for visual variety
  const getSpan = (index: number) => {
    const patterns = [
      "md:col-span-2 md:row-span-2",
      "",
      "md:row-span-2",
      "md:col-span-2",
      "",
      "",
      "",
      "md:col-span-2",
    ];
    return patterns[index % patterns.length];
  };

  return (
    <section
      id="gallery"
      className="py-12 md:py-16 px-4 md:px-8 lg:px-16 bg-background relative overflow-hidden"
      ref={ref}
    >
      {/* Decorative background elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 mb-4">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span className="font-mono-display text-accent font-semibold text-xs uppercase tracking-[0.2em]">
              Gallery
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
            Life at Our School
          </h2>
          <p className="font-body text-muted-foreground mt-3 max-w-md mx-auto text-sm">
            Capturing moments of excellence, creativity, and celebration
          </p>
        </motion.div>

        {/* Filter tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.15 }}
          className="flex justify-center mb-10"
        >
          <div className="inline-flex flex-wrap justify-center gap-1 p-1.5 rounded-2xl bg-card border border-border shadow-sm">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`relative px-3 py-1.5 md:px-5 md:py-2 rounded-xl text-xs md:text-sm font-medium transition-all duration-300 font-body ${
                  filter === cat
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <ImageIcon className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-muted-foreground font-body">
              {filter === "All"
                ? "No gallery items yet. Check back soon!"
                : `No ${filter} items yet.`}
            </p>
          </motion.div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[140px] md:auto-rows-[180px] gap-3 md:gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`rounded-2xl md:rounded-3xl bg-muted animate-pulse ${getSpan(i)}`}
              />
            ))}
          </div>
        )}

        {/* Bento-style grid */}
        {!loading && filtered.length > 0 && (
          <motion.div
            layout
            className="grid grid-cols-2 md:grid-cols-4 auto-rows-[140px] md:auto-rows-[180px] gap-3 md:gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((item, i) => (
                item.media_type === "video" ? (
                  <VideoCard key={item.id} item={item} span={filter === "All" ? getSpan(i) : ""} index={i} isInView={isInView} filter={filter} />
                ) : (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  transition={{
                    duration: 0.45,
                    delay: i * 0.06,
                    type: "spring",
                    damping: 20,
                  }}
                  onClick={() => setLightbox(item)}
                  className={`cursor-pointer group relative rounded-2xl md:rounded-3xl overflow-hidden border border-border/40 ${
                    filter === "All" ? getSpan(i) : ""
                  }`}
                >
                  <img
                    src={item.media_url}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 z-10">
                    <span className="text-primary-foreground font-semibold text-xs md:text-sm font-body line-clamp-1">
                      {item.title}
                    </span>
                    <span className="text-primary-foreground/60 text-[10px] md:text-xs font-body mt-0.5 block">
                      {item.category}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/40 transition-all duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100 z-10">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-primary-foreground/15 backdrop-blur-md border border-primary-foreground/20 flex items-center justify-center">
                      <ZoomIn className="h-5 w-5 text-primary-foreground" />
                    </div>
                  </div>
                </motion.div>
                )
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-6"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 22, stiffness: 260 }}
              className="relative bg-card rounded-2xl md:rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightbox.media_url}
                alt={lightbox.title}
                className="w-full max-h-[70vh] object-contain bg-foreground/5"
              />
              <div className="p-4 md:p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">
                    {lightbox.title}
                  </h3>
                  <span className="text-xs text-muted-foreground font-body px-2.5 py-0.5 rounded-full bg-muted mt-1 inline-block">
                    {lightbox.category}
                  </span>
                </div>
                <button
                  onClick={() => setLightbox(null)}
                  className="p-2.5 rounded-xl bg-muted/80 backdrop-blur-sm hover:bg-muted transition-colors border border-border/50"
                >
                  <X className="h-4 w-4 text-foreground" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default GallerySection;
