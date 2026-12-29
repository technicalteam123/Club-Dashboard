import { randomBytes } from "node:crypto";
import type { Request } from "express";
import jwt from "jsonwebtoken";
import { sessions, users } from "../store/index.js";

const sessionSecret = process.env.SESSION_SECRET;
const useSignedSessions = process.env.VERCEL === "1" || Boolean(sessionSecret);
const jwtIssuer = "efff-club-dashboard";

function getBearerToken(req: Request) {
  return /^Bearer (\S+)$/i.exec(req.headers.authorization ?? "")?.[1];
}

export function createSession(userId: number) {
  if (useSignedSessions) {
    if (!sessionSecret || Buffer.byteLength(sessionSecret) < 32) return undefined;
    return jwt.sign({}, sessionSecret, {
      algorithm: "HS256",
      issuer: jwtIssuer,
      subject: String(userId),
      expiresIn: "8h",
    });
  }

  const token = randomBytes(32).toString("hex");
  sessions.set(token, userId);
  return token;
}

export function deleteSession(req: Request) {
  const token = getBearerToken(req);
  if (token) sessions.delete(token);
}

export function getUserFromReq(req: Request) {
  const token = getBearerToken(req);
  if (!token) return undefined;

  let userId: number | undefined;
  if (useSignedSessions) {
    if (!sessionSecret || Buffer.byteLength(sessionSecret) < 32) return undefined;
    try {
      const payload = jwt.verify(token, sessionSecret, {
        algorithms: ["HS256"],
        issuer: jwtIssuer,
      });
      if (typeof payload === "string" || !payload.sub || !payload.exp) return undefined;
      userId = Number(payload.sub);
    } catch {
      return undefined;
    }
  } else {
    userId = sessions.get(token);
  }

  return users.find((user) => user.id === userId);
}
