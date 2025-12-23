import { SidebarProvider } from "../context/SidebarContext";
import { useSidebar } from "../context/useSidebar";
import { Outlet, useLocation } from "react-router";
import AppHeader from "./AppHeader";
import Backdrop from "./Backdrop";
import AppSidebar from "./AppSidebar";

const LayoutContent: React.FC = () => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const location = useLocation();
  
  // 🎯 POS Kasa Modu kontrolü
  const isPOSMode = new URLSearchParams(window.location.search).get('mode') === 'pos';
  
  // Add all routes where header should be hidden
  const hideHeaderRoutes = ["/cards/warehouse/create"];
  const showHeader = !hideHeaderRoutes.includes(location.pathname) && !isPOSMode;

  return (
    <div className="min-h-screen xl:flex text-xs font-normal tracking-wide">
      {/* 🚀 POS Modunda Sidebar'ı hiç render etme */}
      {!isPOSMode && (
        <div>
          <AppSidebar />
          <Backdrop />
        </div>
      )}
      <div
        className={`flex-1 transition-all duration-300 ease-in-out ${
          isPOSMode 
            ? "ml-0" // 🎯 POS Mode: Margin yok, tam genişlik
            : isExpanded || isHovered 
              ? "lg:ml-[290px]" 
              : "lg:ml-[90px]"
        } ${isMobileOpen ? "ml-0" : ""}`}
      >
        {showHeader && <AppHeader />}
        <div className={isPOSMode ? "" : "p-4 mx-auto max-w-(--breakpoint-2xl) md:p-6"}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

const AppLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default AppLayout;
