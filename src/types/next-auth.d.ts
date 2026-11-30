import type { DefaultSession } from "next-auth";
import type { AppRole } from "@/lib/auth-roles";

declare module "next-auth" {
  interface User {
    role: AppRole;
    /** true quando a pessoa da equipe entrou com o código do aplicativo autenticador. */
    mfa?: boolean;
  }

  interface Session {
    user: {
      id: string;
      role: AppRole;
      mfa: boolean;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    role: AppRole;
    mfa?: boolean;
  }
}
