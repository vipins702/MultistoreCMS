import { redirect } from "next/navigation";

export default async function ThemeSettings() {
    redirect("/admin/builder");
}
