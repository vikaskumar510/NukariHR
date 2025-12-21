export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // We remove the DashboardLayout to have a full-screen chat experience
  return <div className="h-screen w-screen overflow-hidden">{children}</div>;
}
