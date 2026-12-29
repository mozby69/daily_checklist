
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import {
  Bell,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/modules/authentication/hooks/useAuth";

import { workspaceTheme as COLORS } from "../workspace-theme";
import Modal from "../common/ModalHeader";

export default function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const breadcrumbs = pathname
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      segment
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) =>
          char.toUpperCase()
        )
    );

  const pageTitle =
    breadcrumbs[breadcrumbs.length - 1] ||
    "Dashboard";

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase()
    : "U";

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target as Node
        )
      ) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  const handleLogout = () => {
    setLogoutOpen(false);
    setProfileOpen(false);
    logout();
  };

  return (
    <>
      <header
        className="
          relative z-30 flex h-[68px]
          shrink-0 items-center
          justify-between border-b
          px-4 sm:px-6
        "
        style={{
          backgroundColor: COLORS.header,
          borderColor: COLORS.border,
          color: COLORS.text,
          fontFamily: COLORS.font,
        }}
      >
        {/* Page information */}
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <LayoutDashboard
              size={18}
              style={{ color: COLORS.primary }}
            />

            <h1 className="truncate text-sm font-semibold sm:text-base">
              {pageTitle}
            </h1>
          </div>

          <nav
            aria-label="Breadcrumb"
            className="
              hidden items-center gap-1.5
              text-xs sm:flex
            "
          >
            <span style={{ color: COLORS.muted }}>
              Workspace
            </span>

            {breadcrumbs.map((crumb, index) => (
              <div
                key={`${crumb}-${index}`}
                className="flex items-center gap-1.5"
              >
                <ChevronRight
                  size={12}
                  style={{ color: COLORS.muted }}
                />

                <span
                  style={{
                    color:
                      index === breadcrumbs.length - 1
                        ? COLORS.text
                        : COLORS.muted,
                  }}
                >
                  {crumb}
                </span>
              </div>
            ))}
          </nav>
        </div>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            aria-label="Notifications"
            title="Notifications"
            className="
              flex h-9 w-9 items-center
              justify-center rounded-lg
              text-[#56675F] transition-colors
              hover:bg-[#EAF1EC] hover:text-[#183D32]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#28745C]
            "
          >
            <Bell size={19} />
          </button>

          <div
            className="mx-1 hidden h-7 w-px sm:block"
            style={{
              backgroundColor: COLORS.border,
            }}
          />

          {user && (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() =>
                  setProfileOpen((prev) => !prev)
                }
                aria-label={`Account menu for ${user.name}`}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="
                  flex items-center gap-3
                  rounded-xl border
                  border-transparent
                  px-2 py-1.5
                  transition-colors
                  hover:border-[#E2E7E4]
                  hover:bg-[#EAF1EC]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#28745C]
                "
              >
                <div
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-full border
                    border-[#DDEBE3]
                    bg-[#DDEBE3]
                    text-xs font-bold
                    text-[#183D32]
                  "
                >
                  {initials}
                </div>

                <div className="hidden min-w-0 text-left md:block">
                  <p className="max-w-40 truncate text-xs font-semibold">
                    {user.name}
                  </p>

                  <p className="max-w-40 truncate text-[11px] text-[#56675F]">
                    @{user.username}
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`
                    hidden text-[#56675F]
                    transition-transform md:block
                    ${profileOpen ? "rotate-180" : ""}
                  `}
                />
              </button>

              {/* Profile Dropdown */}
              {profileOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="
                    absolute right-0 top-full z-50
                    mt-2 w-64 overflow-hidden
                    rounded-xl border
                    border-[#E2E7E4]
                    bg-white
                    shadow-lg shadow-black/10
                  "
                >
                  <div className="border-b border-[#E2E7E4] px-4 py-3">
                    <p className="truncate text-sm font-semibold text-[#202B26]">
                      {user.name}
                    </p>

                    <p className="truncate text-xs text-[#56675F]">
                      @{user.username}
                    </p>
                  </div>

                  <div className="p-2">
                    <div
                      className="
                        flex items-center gap-3
                        rounded-lg px-3 py-2.5
                        text-xs text-[#56675F]
                      "
                    >
                      <ShieldCheck
                        size={16}
                        className="text-[#28745C]"
                      />

                      <span>Authenticated session</span>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        setLogoutOpen(true);
                      }}
                      className="
                        flex w-full items-center gap-3
                        rounded-lg px-3 py-2.5
                        text-left text-sm font-medium
                        text-[#183D32] transition-colors
                        hover:bg-[#EAF1EC] focus-visible:ring-2 focus-visible:ring-[#28745C]
                      "
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {logoutOpen && (
        <Modal
          isOpen
          size="sm"
          title="Sign out of Workspace?"
          onClose={() => setLogoutOpen(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setLogoutOpen(false)}
                className="rounded-lg border border-[#B7C7BF] bg-white px-4 py-2 text-sm font-semibold text-[#183D32] hover:bg-[#EAF1EC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg bg-[#28745C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#205E4B]"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </>
          }
        >
          <p className="text-sm leading-6">
            You’ll need to sign in again to access your workspace.
          </p>
        </Modal>
      )}
    </>
  );
}
