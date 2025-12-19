import DashboardLayout from "../dashboard/layout";

export default function PayslipsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
