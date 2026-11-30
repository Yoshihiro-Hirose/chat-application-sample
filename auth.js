import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: { username: { label: "Username" }, password: { label: "Password", type: "password" } },
      authorize: (c) => (c.username === "user1" && c.password === "password1" ? { id: "1", name: "user1" } : null),
    }),
  ],
});
