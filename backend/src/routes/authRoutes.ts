import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  getProfile,
  updateProfile,
  updatePassword,
} from "../controllers/authController";
import { authenticateToken } from "../middleware/auth";

const router = Router();

const authenticationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Trop de tentatives. Réessayez dans quelques minutes.",
    error: "TOO_MANY_REQUESTS",
  },
});

/**
 * @route   POST /auth/register
 * @desc    Inscription d'un nouvel utilisateur
 * @access  Public
 * @body    { email: string, password: string, name?: string }
 */
router.post("/register", authenticationLimiter, register);

/**
 * @route   POST /auth/login
 * @desc    Connexion d'un utilisateur
 * @access  Public
 * @body    { email: string, password: string }
 */
router.post("/login", authenticationLimiter, login);

/**
 * @route   GET /auth/profile
 * @desc    Récupérer le profil de l'utilisateur connecté
 * @access  Private (nécessite un token JWT valide)
 * @header  Authorization: Bearer <token>
 */
router.get("/profile", authenticateToken, getProfile);

/**
 * @route   PUT /auth/profile
 * @desc    Mettre à jour le profil de l'utilisateur connecté
 * @access  Private (nécessite un token JWT valide)
 * @header  Authorization: Bearer <token>
 * @body    { name?: string, email?: string }
 */
router.put("/profile", authenticateToken, updateProfile);

/**
 * @route   PUT /auth/password
 * @desc    Mettre à jour le mot de passe de l'utilisateur connecté
 * @access  Private (nécessite un token JWT valide)
 * @header  Authorization: Bearer <token>
 * @body    { currentPassword: string, newPassword: string }
 */
router.put("/password", authenticateToken, updatePassword);

export default router;
