import { redirect } from "next/navigation";
import { auth, signOut } from "../auth";
import Chat from "./chat";

export default async function Page() {
  const session = await auth();
  if (!session) redirect("/api/auth/signin");
  return (
    <main>
      <form action={async () => { "use server"; await signOut(); }}>
        {session.user.name} <button>Sign out</button>
      </form>
      <Chat />
    </main>
  );
}
