import { Router } from "express";
import { authValidation } from "./auth.validation";
import validateRequest from "../../middleware/validation.middleware";
import { authController } from "./auth.controller";
const router = Router();

router.post(
  "/signup",
  validateRequest(authValidation.signup_validation_schema),
  authController.signup,
);

router.post(
  "/login",
  validateRequest(authValidation.login_validation_schema),
  authController.login,
);
router.post("/refresh-token", authController.generateAccessToken);
export const authRoute = router;
