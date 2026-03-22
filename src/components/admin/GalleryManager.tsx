import { useState } from "react";
import { Image, Shield, Trophy, GalleryHorizontalEnd } from "lucide-react";
import BannerManager from "./BannerManager";
import OurResultsManager from "./OurResultsManager";
import GalleryMediaManager from "./GalleryMediaManager";
import MentorProfileManager from "./MentorProfileManager";

const tabs = [
  { id: "banners", label: "Hero Banners", icon: Image },
  { id: "mentors", label: "Mentor Profiles", icon: Shield },
  { id: "results", label: "Our Results", icon: Trophy },
  { id: "gallery", label: "Life at School", icon: GalleryHorizontalEnd },
] as const;

type TabId = (typeof tabs)[number]["id"];

const GalleryManager = () => {
  const [activeTab, setActiveTab] = useState<TabId>("banners");

  return (
    <div>
      <div className="admin-page-header !mb-4">
        <h1 className="font-display text-2xl font-bold text-foreground">Gallery</h1>
        <p className="text-sm text-muted-foreground font-body">
          Manage all public-facing media — banners, mentor profiles, results & gallery
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-border/30 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all border-b-2 -mb-px ${
              activeTab === tab.id
                ? "text-primary border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "banners" && <BannerManager />}
      {activeTab === "mentors" && <MentorProfileManager />}
      {activeTab === "results" && <OurResultsManager />}
      {activeTab === "gallery" && <GalleryMediaManager />}
    </div>
  );
};

export default GalleryManager;
