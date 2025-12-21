'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Search, Hash, MessageSquare, ArrowLeft } from 'lucide-react';
import { useState, useRef, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  addDoc,
  serverTimestamp,
  orderBy,
  limit,
} from 'firebase/firestore';

type ChatParticipant = {
  id: string;
  name: string;
  avatarUrl: string;
};

type ChatMessage = {
  id: string;
  senderId: string;
  text: string;
  timestamp: any;
};

export default function ChatPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newMessage, setNewMessage] = useState('');

  // 1. Fetch current user's employee data and all company employees
  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: allEmployees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { currentUser, companyEmployees } = useMemo(() => {
    if (!user || !allEmployees) return { currentUser: null, companyEmployees: [] };
    const emp = allEmployees.find((e: any) => e.email === user.email);
    if (!emp) return { currentUser: null, companyEmployees: [] };
    const othersInCompany = allEmployees.filter(
      (e: any) => e.companyId === emp.companyId && e.id !== emp.id
    );
    return { currentUser: emp, companyEmployees: othersInCompany };
  }, [user, allEmployees]);

  // 2. Filter employees based on search term
  const filteredEmployees = useMemo(() => {
    if (!searchTerm) return companyEmployees;
    return companyEmployees.filter((emp: any) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, companyEmployees]);
  
  // 3. Fetch messages for the active chat
  const messagesQuery = useMemoFirebase(() => {
      if (!firestore || !activeChatId) return null;
      return query(collection(firestore, 'chats', activeChatId, 'messages'), orderBy('timestamp', 'asc'), limit(50));
  }, [firestore, activeChatId]);
  const { data: messages, isLoading: isLoadingMessages } = useCollection<ChatMessage>(messagesQuery);
  
  const activeChatPartner = useMemo(() => {
    if (!activeChatId || !allEmployees) return null;
    // Simple approach: find the other person in the direct message
    const [id1, id2] = activeChatId.split('_');
    const partnerId = id1 === currentUser?.id ? id2 : id1;
    return allEmployees.find((e:any) => e.id === partnerId);
  }, [activeChatId, allEmployees, currentUser]);

  // 4. Handle selecting an employee to chat with
  const handleSelectUser = async (selectedUser: any) => {
    if (!firestore || !currentUser) return;

    // Create a consistent chat ID for 1-on-1 chats
    const chatId = [currentUser.id, selectedUser.id].sort().join('_');
    
    // Check if chat document exists
    const chatDocRef = doc(firestore, 'chats', chatId);
    const chatDocSnap = await getDocs(query(collection(firestore, 'chats'), where('__name__', '==', chatId)));
    
    if (chatDocSnap.empty) {
        // Create chat document if it doesn't exist
        await addDoc(collection(firestore, 'chats'), {
            id: chatId, // Explicitly set ID if needed by rules, though path is key
            participants: [currentUser.id, selectedUser.id],
            participantNames: [currentUser.name, selectedUser.name],
            lastMessage: '',
            timestamp: serverTimestamp(),
        });
    }

    setActiveChatId(chatId);
  };

  // 5. Handle sending a message
  const handleSendMessage = async () => {
    if (newMessage.trim() === '' || !firestore || !currentUser || !activeChatId) return;

    const messagesColRef = collection(firestore, 'chats', activeChatId, 'messages');
    
    await addDoc(messagesColRef, {
        senderId: currentUser.id,
        text: newMessage,
        timestamp: serverTimestamp(),
    });

    // Also update the last message on the chat document for previews
    const chatDocRef = doc(firestore, 'chats', activeChatId);
    // This is fire-and-forget for quick UI response
    addDoc(collection(firestore, 'chats'), { lastMessage: newMessage, timestamp: serverTimestamp() });
    
    setNewMessage('');
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSendMessage();
    }
  }

  if (isLoadingEmployees || isUserLoading) {
      return <div className="p-8">Loading Chat...</div>
  }

  return (
    <div className="flex h-screen bg-background">
      <aside className="w-80 border-r bg-background flex flex-col">
        <div className="p-4 border-b space-y-4">
           <div className="flex items-center justify-between">
             <h2 className="text-xl font-bold">Direct Messages</h2>
                <Link href="/dashboard">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                </Link>
            </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search members..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
            <ul className="space-y-1 p-2">
                {filteredEmployees.map((emp: any) => (
                    <li key={emp.id}>
                        <Button
                            variant={"ghost"}
                            className="w-full justify-start gap-3 h-14"
                            onClick={() => handleSelectUser(emp)}
                        >
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={emp.avatarUrl} data-ai-hint="person face" />
                                <AvatarFallback>{emp.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className='text-left'>
                                <div className='font-semibold'>{emp.name}</div>
                                <div className='text-xs text-muted-foreground'>{emp.title}</div>
                            </div>
                        </Button>
                    </li>
                ))}
            </ul>
        </div>
      </aside>
      <main className="flex-1 flex flex-col">
        {activeChatId && activeChatPartner ? (
            <>
                <header className="p-4 border-b flex items-center justify-between">
                    <div className='flex items-center gap-3'>
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={activeChatPartner.avatarUrl} data-ai-hint="person face" />
                            <AvatarFallback>{activeChatPartner.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="text-lg font-semibold">{activeChatPartner.name}</h2>
                            <p className="text-sm text-muted-foreground">{activeChatPartner.title}</p>
                        </div>
                    </div>
                </header>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                     {isLoadingMessages && <div className="text-center text-muted-foreground">Loading messages...</div>}
                    {!isLoadingMessages && messages && messages.length > 0 ? messages.map(msg => (
                        <div key={msg.id} className={cn("flex items-start gap-3", msg.senderId === currentUser?.id ? 'justify-end' : '')}>
                            {msg.senderId !== currentUser?.id && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={activeChatPartner.avatarUrl} data-ai-hint="person face" />
                                    <AvatarFallback>{activeChatPartner.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                            )}
                            <div className={cn("rounded-lg p-3 max-w-md", msg.senderId === currentUser?.id ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>
                                <p>{msg.text}</p>
                                <p className={cn("text-xs mt-1 text-right", msg.senderId === currentUser?.id ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                                  {msg.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Sending...'}
                                </p>
                            </div>
                             {msg.senderId === currentUser?.id && (
                                 <Avatar className="h-8 w-8">
                                    <AvatarImage src={currentUser.avatarUrl} data-ai-hint="person face"/>
                                    <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                             )}
                        </div>
                    )) : (
                    !isLoadingMessages && (
                      <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                        <p className="text-lg font-medium">No messages yet.</p>
                        <p className="text-sm">Start the conversation with {activeChatPartner.name}!</p>
                      </div>
                    )
                    )}
                </div>
                <footer className="p-4 border-t">
                  <div className="relative flex items-center gap-2">
                    <Input
                        placeholder={`Message ${activeChatPartner.name}`}
                        className="pr-12"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <Button size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={handleSendMessage}>
                      <Send className="h-4 w-4" />
                      <span className="sr-only">Send</span>
                    </Button>
                  </div>
                </footer>
            </>
        ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
                <div className="text-center">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4" />
                    <h3 className="text-lg font-medium">Select a person to start chatting</h3>
                    <p className="text-sm">Search for colleagues and begin a conversation.</p>
                </div>
            </div>
        )}
      </main>
    </div>
  );
}
