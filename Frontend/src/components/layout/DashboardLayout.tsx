import { useState, useCallback, useMemo, useEffect, useRef, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { authService } from "../../services/authService";
import { getSidebarMenuItems } from "../../constants/navigation";
import { getPhotoUrl } from "../../Utils/image";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [openSidebarPath, setOpenSidebarPath] = useState<string | null>(null);
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const isSidebarOpen = openSidebarPath === location.pathname;

  const handleToggleSidebar = useCallback(() => {
    const isMobile = window.matchMedia("(max-width: 767px)").matches;

    if (isMobile) {
      setOpenSidebarPath((prev) => (prev === location.pathname ? null : location.pathname));
      setIsSidebarCollapsed(false);
    } else {
      setIsSidebarCollapsed((prev) => !prev);
      setOpenSidebarPath(null);
    }
  }, [location.pathname]);

  const closeMobileSidebar = useCallback(() => {
    setOpenSidebarPath(null);
  }, []);

  // Reset main scroll position on navigation
  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  // Allow closing mobile drawer with Escape key
  useEffect(() => {
    if (!isSidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenSidebarPath(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen]);

  const userRole = authService.getUserRole() || "Librarian";
  const userName = authService.getUserName() || "Guest";
  const userAvatarUrl = getPhotoUrl(authService.getUserPhoto());
  const menuItems = useMemo(() => getSidebarMenuItems(userRole), [userRole]);

  return (
    <div className="flex flex-col h-screen supports-[height:100dvh]:h-dvh min-h-0 overflow-hidden bg-bodybg font-sans text-[13px] text-dark [&_a]:no-underline">
      <Navbar
        onToggleSidebar={handleToggleSidebar}
        isSidebarCollapsed={isSidebarCollapsed}
        isSidebarOpen={isSidebarOpen}
        userName={userName}
        userAvatarUrl={userAvatarUrl}
        userRole={userRole}
      />

      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* Mobile Drawer Backdrop (Clean overlay without blur artifacts) */}
        {isSidebarOpen && (
          <div
            aria-hidden="true"
            onClick={closeMobileSidebar}
            className="fixed inset-0 top-[50px] z-[85] bg-black/40 md:hidden transition-opacity cursor-pointer"
          />
        )}

        <Sidebar
          isCollapsed={isSidebarCollapsed}
          isOpen={isSidebarOpen}
          userName={userName}
          userRole={userRole}
          userAvatarUrl={userAvatarUrl}
          menuItems={menuItems}
          onNavigate={closeMobileSidebar}
        />

        <div
          ref={mainScrollRef}
          className="flex-1 min-w-0 flex flex-col overflow-y-auto overflow-x-hidden bg-mainbg"
        >
          <main className="flex-1 p-3 sm:p-4 md:p-6 w-full max-w-full overflow-x-hidden">
            {children}
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
}
