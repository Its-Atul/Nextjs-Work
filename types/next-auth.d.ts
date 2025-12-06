import 'next-auth';

declare module 'next-auth' {
  interface User {
    id: string;
    role: 'USER' | 'ADMIN';
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: 'USER' | 'ADMIN';
    };
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    id: string;
    role: 'USER' | 'ADMIN';
  }
}
