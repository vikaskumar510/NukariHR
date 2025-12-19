'use client';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  TrendingUp,
  ClipboardList,
  Contact,
  FileText,
  ReceiptText,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/employees', label: 'Employees', icon: Users },
  { href: '/time-off', label: 'Time Off', icon: CalendarClock },
  { href: '/performance', label: 'Performance', icon: TrendingUp },
  { href: '/onboarding', label: 'Onboarding', icon: ClipboardList },
  { href: '/contacts', label: 'Contacts', icon: Contact },
  { href: '/documents', label: 'Documents', icon: FileText },
  { href: '/payslips', label: 'Payslips', icon: ReceiptText },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href}>
            <SidebarMenuButton
              isActive={pathname.startsWith(item.href)}
              tooltip={{ children: item.label }}
            >
              <item.icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
