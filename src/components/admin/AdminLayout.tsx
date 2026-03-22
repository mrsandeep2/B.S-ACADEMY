import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { GraduationCap } from "lucide-react";
import PageTransition from "@/components/PageTransition";

const AdminLayout = () => {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }
      const { data } = await supabase.rpc("get_user_role", { _user_id: session.user.id });
      if (data !== "admin") {
        navigate("/login");
        return;
      }
      setReady(true);
    };
    checkAuth();
  }, [navigate]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground font-body">Loading...</p>
      </div>
    );
  }

  return (
    <PageTransition>
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-50 h-14 flex items-center gap-3 border-b border-border/60 bg-card/90 backdrop-blur-md px-4 shadow-sm">
            <SidebarTrigger className="text-muted-foreground" />
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="font-display text-sm font-bold text-foreground hidden sm:inline">B.S Academy</span>
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-gradient-to-br from-muted/40 via-background to-accent/[0.03]">
            <div className="container mx-auto px-4 py-6 max-w-5xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
    </PageTransition>
  );
};

export default AdminLayout;
