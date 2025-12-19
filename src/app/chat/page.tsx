'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Hash, User, Users } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const channels = [
  { id: '1', name: 'general', type: 'channel' },
  { id: '2', name: 'engineering', type: 'channel' },
  { id: '3', name: 'design-team', type: 'channel' },
];
const directMessages = [
  { id: '4', name: 'Olivia Martinez', avatar: 'https://picsum.photos/seed/avatar1/100/100' },
  { id: '5', name: 'Benjamin Carter', avatar: 'https://picsum.photos/seed/avatar2/100/100' },
];

const messagesByChannel = {
    '1': [
        { id: 'm1', user: 'Olivia Martinez', avatar: 'https://picsum.photos/seed/avatar1/100/100', text: 'Hey everyone, just a reminder about the sprint planning meeting at 10 AM.', time: '9:30 AM' },
        { id: 'm2', user: 'You', avatar: 'https://picsum.photos/seed/user-avatar/100/100', text: 'Thanks for the reminder, Olivia!', time: '9:31 AM' },
        { id: 'm3', user: 'Benjamin Carter', avatar: 'https://picsum.photos/seed/avatar2/100/100', text: 'I\'ve added the preliminary agenda to the calendar invite.', time: '9:32 AM' },
    ],
    '2': [
         { id: 'e1', user: 'You', avatar: 'https://picsum.photos/seed/user-avatar/100/100', text: 'Has anyone reviewed my PR for the new auth flow?', time: '11:05 AM' },
    ],
    '3': [],
    '4': [
         { id: 'd1', user: 'Olivia Martinez', avatar: 'https://picsum.photos/seed/avatar1/100/100', text: 'Can you take a look at the new mockups?', time: 'Yesterday' },
         { id: 'd2', user: 'You', avatar: 'https://picsum.photos/seed/user-avatar/100/100', text: 'Sure, I will check them out this afternoon.', time: 'Yesterday' },
    ],
    '5': [],
}

type Channel = { id: string; name: string; type: 'channel' } | { id: string; name: string; avatar: string };

export default function ChatPage() {
  const [selectedChannel, setSelectedChannel] = useState<Channel>(channels[0]);
  
  const messages = messagesByChannel[selectedChannel.id as keyof typeof messagesByChannel] || [];

  return (
    <div className="flex h-[calc(100vh_-_4rem)]">
      <aside className="w-64 border-r bg-background flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-xl font-bold">Chat Hub</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
            <div className="p-4">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2">Channels</h3>
                <ul className="space-y-1">
                    {channels.map(channel => (
                        <li key={channel.id}>
                            <Button variant={selectedChannel.id === channel.id ? "secondary" : "ghost"} className="w-full justify-start gap-2" onClick={() => setSelectedChannel(channel)}>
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
                            <Button variant={selectedChannel.id === dm.id ? "secondary" : "ghost"} className="w-full justify-start gap-2" onClick={() => setSelectedChannel(dm)}>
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
                {'type' in selectedChannel ? <Hash className="h-5 w-5 text-muted-foreground" /> : <Users className="h-5 w-5 text-muted-foreground" /> }
                <h2 className="text-lg font-semibold">{selectedChannel.name}</h2>
            </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length > 0 ? messages.map(msg => (
                <div key={msg.id} className={cn("flex items-start gap-3", msg.user === 'You' ? 'justify-end' : '')}>
                    {msg.user !== 'You' && <Avatar className="h-8 w-8">
                        <AvatarImage src={msg.avatar} data-ai-hint="person face" />
                        <AvatarFallback>{msg.user.charAt(0)}</AvatarFallback>
                    </Avatar>}
                    <div className={cn("rounded-lg p-3 max-w-md", msg.user === 'You' ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>
                        <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold text-sm">{msg.user}</p>
                            <p className={cn("text-xs ml-4", msg.user === 'You' ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{msg.time}</p>
                        </div>
                        <p>{msg.text}</p>
                    </div>
                     {msg.user === 'You' && <Avatar className="h-8 w-8">
                        <AvatarImage src={msg.avatar} data-ai-hint="person face"/>
                        <AvatarFallback>{msg.user.charAt(0)}</AvatarFallback>
                    </Avatar>}
                </div>
            )) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <p className="text-lg font-medium">No messages yet.</p>
                <p className="text-sm">Start the conversation!</p>
              </div>
            )}
        </div>
        <footer className="p-4 border-t">
          <div className="relative">
            <Input placeholder={`Message #${selectedChannel.name}`} className="pr-12" />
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
