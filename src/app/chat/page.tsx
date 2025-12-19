'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Hash, User } from 'lucide-react';

const channels = [
  { id: '1', name: 'general', type: 'channel' },
  { id: '2', name: 'engineering', type: 'channel' },
  { id: '3', name: 'design-team', type: 'channel' },
];
const directMessages = [
  { id: '4', name: 'Olivia Martinez', avatar: 'https://picsum.photos/seed/avatar1/100/100' },
  { id: '5', name: 'Benjamin Carter', avatar: 'https://picsum.photos/seed/avatar2/100/100' },
];

const messages = [
    { id: 'm1', user: 'Olivia Martinez', avatar: 'https://picsum.photos/seed/avatar1/100/100', text: 'Hey everyone, just a reminder about the sprint planning meeting at 10 AM.', time: '9:30 AM' },
    { id: 'm2', user: 'You', avatar: 'https://picsum.photos/seed/user-avatar/100/100', text: 'Thanks for the reminder, Olivia!', time: '9:31 AM' },
    { id: 'm3', user: 'Benjamin Carter', avatar: 'https://picsum.photos/seed/avatar2/100/100', text: 'I\'ve added the preliminary agenda to the calendar invite.', time: '9:32 AM' },
]

export default function ChatPage() {
  return (
    <div className="flex h-[calc(100vh_-_4rem)]">
      <aside className="w-64 border-r bg-background flex flex-col">
        <div className="p-4">
          <h2 className="text-xl font-bold">Chat Hub</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
            <div className="p-4">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2">Channels</h3>
                <ul className="space-y-1">
                    {channels.map(channel => (
                        <li key={channel.id}>
                            <Button variant="ghost" className="w-full justify-start gap-2">
                                <Hash className="h-4 w-4" />
                                {channel.name}
                            </Button>
                        </li>
                    ))}
                </ul>
            </div>
             <div className="p-4">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2">Direct Messages</h3>
                <ul className="space-y-1">
                    {directMessages.map(dm => (
                        <li key={dm.id}>
                            <Button variant="ghost" className="w-full justify-start gap-2">
                                <Avatar className="h-6 w-6">
                                    <AvatarImage src={dm.avatar} data-ai-hint="person face" />
                                    <AvatarFallback>{dm.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                {dm.name}
                            </Button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="p-4 border-b flex items-center justify-between">
            <div className='flex items-center gap-2'>
                <Hash className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">general</h2>
            </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg => (
                <div key={msg.id} className={`flex items-start gap-3 ${msg.user === 'You' ? 'justify-end' : ''}`}>
                    {msg.user !== 'You' && <Avatar className="h-8 w-8">
                        <AvatarImage src={msg.avatar} data-ai-hint="person face" />
                        <AvatarFallback>{msg.user.charAt(0)}</AvatarFallback>
                    </Avatar>}
                    <div className={`rounded-lg p-3 max-w-md ${msg.user === 'You' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                        <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold text-sm">{msg.user}</p>
                            <p className="text-xs text-muted-foreground ml-4">{msg.time}</p>
                        </div>
                        <p>{msg.text}</p>
                    </div>
                     {msg.user === 'You' && <Avatar className="h-8 w-8">
                        <AvatarImage src={msg.avatar} data-ai-hint="person face"/>
                        <AvatarFallback>{msg.user.charAt(0)}</AvatarFallback>
                    </Avatar>}
                </div>
            ))}
        </div>
        <footer className="p-4 border-t">
          <div className="relative">
            <Input placeholder="Type a message..." className="pr-12" />
            <Button size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </div>
        </footer>
      </main>
    </div>
  );
}
