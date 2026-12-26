/**
 * Navbar — Top navigation bar with brand, hamburger toggle, icons, and user menu.
 */

import { NavbarIconLink } from "../ui/NavbarIconLink";
import { NavbarUserMenu } from "./NavbarUserMenu";
import { LanguageDropdown } from "./LanguageDropdown";
import { Icon } from "../ui/Icon";

interface NavbarProps {
  onToggleSidebar: () => void;
  isSidebarCollapsed?: boolean;
  isSidebarOpen?: boolean;
  userName: string;
  userAvatarUrl: string;
  userRole?: string;
}

export function Navbar({
  onToggleSidebar,
  isSidebarCollapsed = false,
  isSidebarOpen = false,
  userName,
  userAvatarUrl,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-[100] flex h-[50px] w-full shrink-0 items-center bg-white border-b border-brdr shadow-[0_1px_2px_rgba(0,0,0,.04)]">
      {/* Hamburger Sidebar Toggle Button (First on mobile for natural drawer reach, after brand on desktop) */}
      <button
        type="button"
        aria-label="Toggle sidebar"
        aria-expanded={isSidebarOpen}
        onClick={onToggleSidebar}
        className="order-first md:order-2 flex h-[50px] w-[44px] shrink-0 items-center justify-center cursor-pointer border-0 bg-transparent text-dark focus:outline-none active:scale-95 transition-all select-none hover:text-teal"
        title="Toggle Menu"
      >
        <Icon name="fa-bars" className="text-[18px]" />
      </button>

      {/* Brand Title Box */}
      <div
        className={`order-2 md:order-first flex h-[50px] min-w-0 items-center bg-white pl-1 pr-2 sm:pl-[15px] text-[15px] xs:text-[16px] sm:text-[18px] font-semibold text-dark select-none transition-[width] duration-[250ms] ease-in-out ${
          isSidebarCollapsed
            ? "md:w-auto"
            : "md:w-[230px] md:shrink-0 md:border-r md:border-brdr"
        }`}
      >
        <span className="truncate">KanakLabs School</span>
      </div>

      {/* Right Navbar Icons & Menus */}
      <div className="order-last ml-auto flex shrink-0 items-center pr-1.5 sm:pr-[15px] gap-0.5 sm:gap-1">
        <NavbarIconLink icon="fa-globe" href="#" hiddenOnMobile />
        <NavbarIconLink
          icon="fa-bell"
          href="/dashboard/announcement/notice"
          badgeCount={18}
          badgeColor="bg-badgered"
        />

        <LanguageDropdown />
        <NavbarUserMenu name={userName} avatarUrl={userAvatarUrl} />
      </div>
    </header>
  );
}
