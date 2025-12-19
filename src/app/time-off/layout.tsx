import DashboardLayout from "../dashboard/layout";

export default function TimeOffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
