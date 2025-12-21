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
  CalendarCheck,
  Home,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo } from 'react';
import { collection } from 'firebase/firestore';

const navItems = [
  { href: '/dashboard', label: 'My Dashboard', icon: Home, roles: ['employee', 'manager', 'hr'] },
  { href: '/attendance', label: 'Time & Attendance', icon: CalendarCheck, roles: ['employee', 'manager', 'hr'] },
  { href: '/performance', label: 'My Performance', icon: TrendingUp, roles: ['employee', 'manager', 'hr'] },
];

type UserRole = 'employee' | 'manager' | 'hr';

export function MainNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const firestore = useFirestore();

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees } = useCollection(employeesQuery);

  const userRole: UserRole = useMemo(() => {
    if (!user || !employees) return 'employee';
    const currentUserEmail = user.email || '';
    const currentEmployee = employees.find((e: any) => e.email === currentUserEmail);
    if (!currentEmployee) return 'employee';

    if (currentEmployee.department === 'HR') return 'hr';
    if (currentEmployee.title.includes('Manager') || currentEmployee.title.includes('Director')) return 'manager';
    return 'employee';
  }, [user, employees]);

  return (
    <SidebarMenu>
      {navItems
        .filter(item => item.roles.includes(userRole))
        .map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href}>
            <SidebarMenuButton
              isActive={pathname.startsWith(item.href)}
              tooltip={{ children: item.label }}
              className="gap-4"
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
