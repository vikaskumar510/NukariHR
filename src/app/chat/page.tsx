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
import { Send, Search, MessageSquare, ArrowLeft } from 'lucide-react';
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
  setDoc,
  updateDoc,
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
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Fetch current user's employee data and all company employees
  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: allEmployees, isLoading: isLoadingEmployees } =
    useCollection(employeesQuery);

  const { currentUser, companyEmployees } = useMemo(() => {
    if (!user || !allEmployees)
      return { currentUser: null, companyEmployees: [] };
    const emp = allEmployees.find((e: any) => e.email === user.email);
    if (!emp) return { currentUser: null, companyEmployees: [] };
    const othersInCompany = allEmployees.filter(
      (e: any) => e.companyId === emp.companyId && e.id !== emp.id
    );
    return { currentUser: emp, companyEmployees: othersInCompany };
  }, [user, allEmployees]);

  // 2. Fetch existing chats for the current user
  const chatsQuery = useMemoFirebase(() => {
    if (!firestore || !currentUser) return null;
    return query(
      collection(firestore, 'chats'),
      where('participants', 'array-contains', currentUser.id),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, currentUser]);
  const { data: userChats, isLoading: isLoadingChats } = useCollection(chatsQuery);

  const sidebarList = useMemo(() => {
    if (!userChats || !allEmployees || !currentUser) return [];

    const chatItems = userChats.map((chat: any) => {
        const partnerId = chat.participants.find((p: string) => p !== currentUser.id);
        const partner = allEmployees.find((e: any) => e.id === partnerId);
        return {
            id: chat.id,
            partner,
            lastMessage: chat.lastMessage,
            timestamp: chat.timestamp,
        }
    }).filter(item => item.partner); // Ensure partner exists

    if (!searchTerm) {
        return chatItems;
    }

    const lowercasedSearch = searchTerm.toLowerCase();

    // Filter existing chats first
    const filteredChats = chatItems.filter(chat => 
        chat.partner.name.toLowerCase().includes(lowercasedSearch)
    );

    // Then, find employees who are not in an existing chat and match the search
    const existingPartnerIds = new Set(chatItems.map(chat => chat.partner.id));
    const newContacts = companyEmployees.filter((emp: any) => 
        !existingPartnerIds.has(emp.id) && emp.name.toLowerCase().includes(lowercasedSearch)
    );
    
    // Combine them, showing existing chats first
    return [...filteredChats, ...newContacts.map(emp => ({ id: emp.id, partner: emp, isNewContact: true }))]

  }, [userChats, allEmployees, currentUser, searchTerm, companyEmployees]);

  // 3. Fetch messages for the active chat
  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !activeChatId) return null;
    return query(
      collection(firestore, 'chats', activeChatId, 'messages'),
      orderBy('timestamp', 'asc'),
      limit(50)
    );
  }, [firestore, activeChatId]);
  const { data: messages, isLoading: isLoadingMessages } =
    useCollection<ChatMessage>(messagesQuery);

  const activeChatPartner = useMemo(() => {
    if (!activeChatId || !allEmployees || !currentUser) return null;
    // For existing chats, the ID is combined. For new ones, it's the partner's ID.
    const partnerId = activeChatId.includes('_') 
        ? activeChatId.split('_').find(id => id !== currentUser.id)
        : activeChatId;

    return allEmployees.find((e: any) => e.id === partnerId);
  }, [activeChatId, allEmployees, currentUser]);

  // 4. Handle selecting an employee or chat
  const handleSelectItem = async (item: any) => {
    if (!firestore || !currentUser) return;
    const selectedUser = item.partner;

    // Create a consistent chat ID for 1-on-1 chats
    const chatId = [currentUser.id, selectedUser.id].sort().join('_');

    if (item.isNewContact) {
        const chatDocRef = doc(firestore, 'chats', chatId);
        const chatDocSnap = await getDocs(
            query(collection(firestore, 'chats'), where('__name__', '==', chatId))
        );

        if (chatDocSnap.empty) {
            // Create chat document if it doesn't exist
            await setDoc(chatDocRef, {
                id: chatId,
                participants: [currentUser.id, selectedUser.id],
                participantNames: [currentUser.name, selectedUser.name],
                lastMessage: '',
                timestamp: serverTimestamp(),
            });
        }
    }
    
    setActiveChatId(chatId);
    setSearchTerm('');
  };


  // 5. Handle sending a message
  const handleSendMessage = async () => {
    if (
      newMessage.trim() === '' ||
      !firestore ||
      !currentUser ||
      !activeChatId
    )
      return;

    const messagesColRef = collection(
      firestore,
      'chats',
      activeChatId,
      'messages'
    );

    await addDoc(messagesColRef, {
      senderId: currentUser.id,
      text: newMessage,
      timestamp: serverTimestamp(),
    });

    // Also update the last message on the chat document for previews
    const chatDocRef = doc(firestore, 'chats', activeChatId);
    // This is fire-and-forget for quick UI response
    updateDoc(chatDocRef, {
      lastMessage: newMessage,
      timestamp: serverTimestamp(),
    });

    setNewMessage('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSendMessage();
    }
  };

  if (isLoadingEmployees || isUserLoading) {
    return <div className="p-8">Loading Chat...</div>;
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
              placeholder="Search or start new chat..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoadingChats && !searchTerm && <div className="p-4 text-sm text-muted-foreground">Loading chats...</div>}
          <ul className="space-y-1 p-2">
            {sidebarList.map((item: any) => (
              <li key={item.id}>
                <Button
                  variant={activeChatId === (item.isNewContact ? [currentUser?.id, item.partner.id].sort().join('_') : item.id) ? 'secondary' : 'ghost'}
                  className="w-full justify-start gap-3 h-auto py-3"
                  onClick={() => handleSelectItem(item)}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={item.partner.avatarUrl}
                      data-ai-hint="person face"
                    />
                    <AvatarFallback>
                      {item.partner.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left w-full overflow-hidden">
                    <div className="font-semibold">{item.partner.name}</div>
                    <p className="text-xs text-muted-foreground truncate">
                      {item.isNewContact ? item.partner.title : item.lastMessage || item.partner.title}
                    </p>
                  </div>
                </Button>
              </li>
            ))}
            {!isLoadingChats && sidebarList.length === 0 && (
                <div className="text-center p-4 text-sm text-muted-foreground">
                    {searchTerm ? 'No members found.' : 'No recent chats. Start a new conversation!'}
                </div>
            )}
          </ul>
        </div>
      </aside>
      <main className="flex-1 flex flex-col">
        {activeChatId && activeChatPartner ? (
          <>
            <header className="p-4 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage
                    src={activeChatPartner.avatarUrl}
                    data-ai-hint="person face"
                  />
                  <AvatarFallback>
                    {activeChatPartner.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-lg font-semibold">
                    {activeChatPartner.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {activeChatPartner.title}
                  </p>
                </div>
              </div>
            </header>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoadingMessages && (
                <div className="text-center text-muted-foreground">
                  Loading messages...
                </div>
              )}
              {!isLoadingMessages && messages && messages.length > 0 ? (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex items-start gap-3',
                      msg.senderId === currentUser?.id ? 'justify-end' : ''
                    )}
                  >
                    {msg.senderId !== currentUser?.id && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={activeChatPartner.avatarUrl}
                          data-ai-hint="person face"
                        />
                        <AvatarFallback>
                          {activeChatPartner.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={cn(
                        'rounded-lg p-3 max-w-md',
                        msg.senderId === currentUser?.id
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary'
                      )}
                    >
                      <p>{msg.text}</p>
                      <p
                        className={cn(
                          'text-xs mt-1 text-right',
                          msg.senderId === currentUser?.id
                            ? 'text-primary-foreground/80'
                            : 'text-muted-foreground'
                        )}
                      >
                        {msg.timestamp
                          ?.toDate()
                          .toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          }) || 'Sending...'}
                      </p>
                    </div>
                    {msg.senderId === currentUser?.id && (
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={currentUser.avatarUrl}
                          data-ai-hint="person face"
                        />
                        <AvatarFallback>
                          {currentUser.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))
              ) : (
                !isLoadingMessages && (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    <p className="text-lg font-medium">No messages yet.</p>
                    <p className="text-sm">
                      Start the conversation with {activeChatPartner.name}!
                    </p>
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
                <Button
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={handleSendMessage}
                >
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
              <h3 className="text-lg font-medium">
                Select a person to start chatting
              </h3>
              <p className="text-sm">
                Search for colleagues and begin a conversation.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
