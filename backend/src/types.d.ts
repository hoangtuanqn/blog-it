// req.user is attached by loadUser in auth.ts
declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      name: string;
      picture: string;
      verified: number;
      isAdmin: boolean;
    }
    interface Request {
      user?: User | null;
    }
  }
}

export {};
