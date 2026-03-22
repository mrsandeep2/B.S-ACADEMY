import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight, BookOpen, GraduationCap, Users, Award } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const floatingStats = [
  { icon: GraduationCap, value: "500+", label: "Students" },
  { icon: Users, value: "30+", label: "Teachers" },
  { icon: Award, value: "15+", label: "Years" },
];

interface Slide {
  title: string;
  subtitle: string;
  image: string;
  badge: string;
}

const isRealText = (text: string | undefined | null): boolean => {
  if (!text || text.trim() === "") return false;
  const placeholders = ["new banner", "enter banner description here", "new", "badge"];
  return !placeholders.includes(text.trim().toLowerCase());
};

const hasValidMediaUrl = (url: string | null | undefined): boolean =>
  typeof url === "string" && url.trim().length > 0;

const HeroSection = () => {
  const [current, setCurrent] = useState(0);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [isLoadingSlides, setIsLoadingSlides] = useState(true);
  const [loadedMedia, setLoadedMedia] = useState<Record<string, boolean>>({});

  const markMediaLoaded = (url: string) => {
    setLoadedMedia((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const { data } = await supabase
          .from("hero_banners")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        const valid = (data ?? []).filter((b: any) => hasValidMediaUrl(b.image_url));
        if (valid.length > 0) {
          setLoadedMedia({});
          setSlides(
            valid.map((b: any) => ({
              title: b.title,
              subtitle: b.subtitle,
              image: b.image_url,
              badge: b.badge || "",
            }))
          );
        } else {
          setSlides([]);
        }
      } finally {
        setIsLoadingSlides(false);
      }
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    if (current >= slides.length) {
      setCurrent(0);
    }
  }, [current, slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const isVideo = (url: string) => /\.(mp4|webm|mov|avi|ogg)$/i.test(url);
  const currentSlide = slides[current];
  const hasSlides = slides.length > 0;
  const isCurrentMediaReady = !!currentSlide && !!loadedMedia[currentSlide.image];

  // Check if current slide has any real text content
  const hasText =
    !!currentSlide &&
    (isRealText(currentSlide.title) || isRealText(currentSlide.subtitle) || isRealText(currentSlide.badge));

  return (
    <section 
      id="home" 
      className="relative overflow-hidden border-t-2 border-white/80" 
      style={{ 
        marginTop: "var(--header-total-height, 88px)"
      }}
    >
      {/* Banner container with fixed aspect ratio */}
      <div className="relative w-full" style={{ aspectRatio: "16 / 9" }}>
        {/* Always-visible base layer to avoid white flash before media loads */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-secondary/70" />

        {/* Background Images/Videos */}
        {hasSlides ? (
          slides.map((slide, i) => (
            <motion.div
              key={i}
              animate={{ opacity: i === current && loadedMedia[slide.image] ? 1 : 0 }}
              transition={{ duration: 1.2 }}
              className="absolute inset-0"
              style={{ zIndex: i === current ? 1 : 0 }}
            >
              {isVideo(slide.image) ? (
                <video
                  src={slide.image}
                  className="w-full h-full object-cover object-center"
                  onLoadedData={() => markMediaLoaded(slide.image)}
                  autoPlay muted loop playsInline
                />
              ) : (
                <img
                  src={slide.image}
                  alt={slide.title || "Banner"}
                  className="w-full h-full object-fill"
                  onLoad={() => markMediaLoaded(slide.image)}
                  onError={() => markMediaLoaded(slide.image)}
                />
              )}
              {/* Only add overlay if there's text to show */}
              {hasText && i === current && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background/40 to-transparent" />
                </>
              )}
            </motion.div>
          ))
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-secondary/70" />
        )}

        {hasSlides && !isCurrentMediaReady && (
          <div className="absolute inset-0 z-[2] bg-gradient-to-br from-primary/95 via-primary/70 to-secondary/75 animate-pulse" />
        )}

        {/* Text content overlay - only when there's real text */}
        {hasText && isCurrentMediaReady && (
          <div className="absolute inset-0 z-10 flex items-end">
            <div className="container mx-auto px-4 pb-6 md:pb-12">
              <div className="max-w-2xl">
                {isRealText(currentSlide.badge) && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`badge-${current}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 mb-4"
                    >
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-white font-body">{currentSlide.badge}</span>
                    </motion.div>
                  </AnimatePresence>
                )}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.7 }}
                  >
                    {isRealText(currentSlide.title) && (
                      <h1 className="font-display text-2xl sm:text-3xl md:text-5xl lg:text-7xl font-bold text-primary-foreground leading-[1.15] mb-3 md:mb-6 tracking-tight">
                        {currentSlide.title}
                      </h1>
                    )}
                    {isRealText(currentSlide.subtitle) && (
                      <p className="text-sm sm:text-base md:text-xl text-primary-foreground/80 max-w-lg mb-5 font-body leading-relaxed">
                        {currentSlide.subtitle}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}

        {/* Slide indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-3 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === current ? "w-10 md:w-12 bg-accent" : "w-3 bg-white/40 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        )}

        {!isLoadingSlides && !hasSlides && (
          <div className="absolute inset-0 z-10 flex items-center justify-center px-4">
            <p className="text-white/90 text-sm md:text-base font-semibold bg-black/20 backdrop-blur-sm px-4 py-2 rounded-full">
              No active hero banners available
            </p>
          </div>
        )}
      </div>

      {/* Stats bar below banner */}
      <div className="bg-primary/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 md:py-4 flex justify-center gap-6 md:gap-12">
          {floatingStats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-2 md:gap-3">
              <stat.icon className="h-4 w-4 md:h-5 md:w-5 text-accent" />
              <div>
                <p className="font-display text-lg md:text-xl font-bold text-primary-foreground leading-tight">{stat.value}</p>
                <p className="text-[10px] md:text-xs text-primary-foreground/70 font-body">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
