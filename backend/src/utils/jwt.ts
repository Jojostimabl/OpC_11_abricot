import jwt, {
  JwtPayload as JsonWebTokenPayload,
  SignOptions,
} from "jsonwebtoken";
import { JwtPayload } from "../types";

const JWT_ISSUER = "abricot-api";
const JWT_AUDIENCE = "abricot-web";

/** Crée un JWT minimal : seul l'identifiant stable de l'utilisateur est embarqué. */
export const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  const expiresIn = (process.env.JWT_EXPIRES_IN ||
    "1h") as SignOptions["expiresIn"];

  return jwt.sign({ sub: userId }, secret, {
    algorithm: "HS256",
    audience: JWT_AUDIENCE,
    expiresIn,
    issuer: JWT_ISSUER,
  });
};

/** Vérifie la signature, l'expiration, l'émetteur et l'audience du JWT. */
export const verifyToken = (token: string): JwtPayload => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      audience: JWT_AUDIENCE,
      issuer: JWT_ISSUER,
    });

    if (typeof decoded === "string") {
      throw new Error("Token invalide");
    }

    const payload = decoded as JsonWebTokenPayload;

    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      throw new Error("Token invalide");
    }

    return {
      sub: payload.sub,
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error("Token expiré");
    }

    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error("Token invalide");
    }

    throw error;
  }
};

/** Extrait strictement un token envoyé sous la forme `Authorization: Bearer …`. */
export const extractTokenFromHeader = (
  authHeader: string | undefined,
): string | null => {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    return null;
  }

  return parts[1];
};
