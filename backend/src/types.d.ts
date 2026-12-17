declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      name: string;
      picture: string;
      verified: number;
      isAdmin: boolean;
      vip: boolean;
    }
    interface Request {
      user?: User | null;
      vip?: boolean;
      rawBody?: Buffer;
    }
  }
}

export {};
