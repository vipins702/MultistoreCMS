import { redirect } from "next/navigation";

// The old /landing page carried placeholder stats, testimonials and dead links.
// The home page is the one landing page now, so send visitors there.
export default function LandingRedirect() {
    redirect("/");
}
