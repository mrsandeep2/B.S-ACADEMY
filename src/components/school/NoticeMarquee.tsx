import { useState, useEffect } from "react";
import { Megaphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Notice = {
  id: string;
  title: string;
  content: string;
  category: string;
};

const NoticeMarquee = () => {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("notices")
        .select("id, title, content, category")
        .eq("is_active", true)
        .order("priority", { ascending: false });
      if (data) setNotices(data);
    };
    fetch();

    const channel = supabase
      .channel("notices-marquee")
      .on("postgres_changes", { event: "*", schema: "public", table: "notices" }, () => {
        fetch();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (notices.length === 0) return null;

  // Duplicate text for seamless loop
  const marqueeText = notices.map((n) => n.title).join("   •   ");

  return (
    <div className="bg-accent text-accent-foreground relative overflow-hidden h-8 flex items-center z-[60]">
      <div className="flex-shrink-0 flex items-center gap-1.5 px-3 bg-accent/80 h-full z-10 border-r border-accent-foreground/10">
        <Megaphone className="h-3.5 w-3.5" />
        <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">Notice</span>
      </div>
      <div className="overflow-hidden flex-1 relative">
        <div className="marquee-track flex whitespace-nowrap">
          <span className="marquee-content text-xs font-semibold font-body tracking-wide px-4">
            {marqueeText}   •   {marqueeText}
          </span>
        </div>
      </div>
    </div>
  );
};

export default NoticeMarquee;
