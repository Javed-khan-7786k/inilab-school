import type { SidebarEntry } from "../../constants/LibrariandashboardData";
import { SidebarUserPanel } from "./SidebarUserPanel";
import { SidebarMenu } from "./SidebarMenu";

interface SidebarProps {
  isCollapsed: boolean;
  isOpen: boolean;
  userName: string;
  userRole: string;
  userAvatarUrl: string;
  menuItems: SidebarEntry[];
  onNavigate?: () => void;
}

export function Sidebar({
  isCollapsed,
  isOpen,
  userName,
  userRole,
  userAvatarUrl,
  menuItems,
  onNavigate,
}: SidebarProps) {
  const desktopClasses = isCollapsed
    ? "md:w-0 md:overflow-hidden md:[&>*]:invisible"
    : "md:w-[230px]";

  const mobileClasses = isOpen
    ? "max-md:block max-md:fixed max-md:left-0 max-md:top-[50px] max-md:bottom-0 max-md:z-[95] max-md:w-[240px] max-md:max-w-[82vw] max-md:shadow-xl"
    : "max-md:hidden";

  return (
    <aside
      className={`shrink-0 overflow-y-auto bg-sidebar text-sidebartext [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:block ${desktopClasses} ${mobileClasses}`}
    >
      <SidebarUserPanel name={userName} role={userRole} avatarUrl={userAvatarUrl} />
      <SidebarMenu menuItems={menuItems} onNavigate={onNavigate} />
    </aside>
  );
}
