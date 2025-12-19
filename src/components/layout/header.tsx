'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Input } from '../ui/input';
import { Search, Bell, MessageSquare } from 'lucide-react';
import { UserNav } from './user-nav';
import { Button } from '../ui/button';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export function Header() {
  const pathname = usePathname();

  // Do not render header on the landing page
  if (pathname === '/') {
    return null;
  }
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <SidebarTrigger className="md:hidden" />

      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search..."
          className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
        />
      </div>

      <div className="flex items-center gap-2">
        <Link href="/chat">
          <Button variant="ghost" size="icon" aria-label="Chat Hub">
            <MessageSquare className="h-5 w-5" />
          </Button>
        </Link>
        <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="h-5 w-5" />
        </Button>
        <UserNav />
      </div>
    </header>
  );
}
