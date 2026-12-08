import { redirect } from "next/navigation";

export default function Home() {
  // The application starts inside the authenticated workspace. The proxy sends
  // signed-out visitors on to /login.
  redirect("/dashboard");
}
