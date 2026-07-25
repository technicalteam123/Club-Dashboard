import { Request, Response, NextFunction } from "express";

export interface WixUser {
  id: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: WixUser;
    }
  }
}

export function wixAuth(req: Request, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : undefined;

  if (!token) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  req.user = {
    id: `wix-${token}`,
    role: "user",
  };

  next();
}