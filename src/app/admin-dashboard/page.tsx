import type { Metadata } from "next";
import AdminDashboardInteractive from "./components/AdminDashboard";

export const metadata: Metadata = {
  title: "SecureEVoting — Admin Dashboard",
  description: "Election administration and analytics dashboard",
};

export default function AdminDashboardPage() {
  return <AdminDashboardInteractive />;
}