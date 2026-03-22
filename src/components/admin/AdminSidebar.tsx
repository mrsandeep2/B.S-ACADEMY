import {
  LayoutDashboard, MessageSquare, GalleryHorizontalEnd,
  Users, BookOpen, GraduationCap, IndianRupee, LogOut, Bell, Home, FileCheck,
  ClipboardList, BarChart3, ArrowUpCircle, UserCheck, UserMinus
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const menuItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Notices", url: "/admin/notices", icon: Bell },
  { title: "Messages", url: "/admin/messages", icon: MessageSquare },
  { title: "Gallery", url: "/admin/gallery", icon: GalleryHorizontalEnd },
  { title: "Student Results", url: "/admin/results", icon: GraduationCap },
  { title: "Exam Management", url: "/admin/exams", icon: FileCheck },
  { title: "Active Students", url: "/admin/students", icon: Users },
  { title: "Completed Students", url: "/admin/completed-students", icon: UserCheck },
  { title: "Left Students", url: "/admin/left-students", icon: UserMinus },
  { title: "Promotion", url: "/admin/promotion", icon: ArrowUpCircle },
  { title: "Mentor/Teachers", url: "/admin/teachers", icon: BookOpen },
  { title: "Fee Management", url: "/admin/fees", icon: IndianRupee },
  { title: "Homework", url: "/admin/homework", icon: ClipboardList },
  { title: "Reports", url: "/admin/reports", icon: BarChart3 },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2 px-3 py-2">
            <GraduationCap className="h-4 w-4 text-sidebar-primary" />
            {!collapsed && <span className="font-display font-bold text-sm text-sidebar-primary">Admin Panel</span>}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/admin"}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      {!collapsed && <span className="font-body text-sm">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/")}
          className="w-full justify-start gap-3 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <Home className="h-4 w-4 flex-shrink-0" />
          {!collapsed && <span className="font-body text-sm">Back to Home</span>}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start gap-3 text-sidebar-foreground/60 hover:text-red-400 hover:bg-sidebar-accent"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          {!collapsed && <span className="font-body text-sm">Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
