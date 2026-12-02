"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useState, type ReactNode } from "react";

type Props = {
  initialOpen: boolean;
  brand: ReactNode;
  userMenu: ReactNode;
  navigation: ReactNode;
  mobileNavigation: ReactNode;
  children: ReactNode;
};

export function DashboardLayout({ initialOpen, brand, userMenu, navigation, mobileNavigation, children }: Props) {
  const [open, setOpen] = useState(initialOpen);
  const label = open ? "Minimizar navegación lateral" : "Abrir navegación lateral";
  const Icon = open ? PanelLeftClose : PanelLeftOpen;

  function toggle() {
    setOpen(!open);
    document.cookie = `apm_sidebar=${open ? "closed" : "open"}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  return (
    <div className="min-h-svh bg-[#f8f9fb] font-login text-[#0b0b0d]">
      <header className="sticky top-0 z-30 h-20 border-b border-[#eceef1] bg-white/95 backdrop-blur">
        <div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" aria-controls="desktop-navigation" aria-expanded={open} aria-label={label} title={label}
              onClick={toggle} className="hidden size-11 items-center justify-center rounded-lg border border-[#d7dce4] hover:bg-[#f3f6e9] focus-visible:outline-2 lg:inline-flex">
              <Icon aria-hidden="true" size={21} />
            </button>
            {brand}
          </div>
          {userMenu}
        </div>
      </header>
      <div className="mx-auto flex min-h-[calc(100svh-5rem)] w-full">
        <aside id="desktop-navigation" className={open ? "hidden w-[268px] shrink-0 border-r border-[#eceef1] bg-white px-2 py-10 lg:block" : "hidden"}>
          {navigation}
        </aside>
        <div className="min-w-0 flex-1">
          <div className="border-b border-[#eceef1] bg-white px-4 py-2 lg:hidden">{mobileNavigation}</div>
          {children}
        </div>
      </div>
    </div>
  );
}
