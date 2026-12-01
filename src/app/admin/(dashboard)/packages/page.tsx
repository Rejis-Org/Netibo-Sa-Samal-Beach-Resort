import { redirect } from "next/navigation";

// Packages and prices now live on the Cottages, rooms and prices page.
export default function AdminPackagesPage() {
  redirect("/admin/units#packages");
}
