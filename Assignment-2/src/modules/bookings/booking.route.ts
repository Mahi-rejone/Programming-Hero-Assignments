import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";
import validateRequest from "../../middleware/validation.middleware";
import { bookingValidation } from "./booking.validation";

const router = Router();

// /api/v1/bookings  (any authenticated user: attendee or organizer)
router.post(
  "/",
  auth(),
  validateRequest(bookingValidation.createBookingSchema),
  bookingController.createBooking,
);
router.get("/", auth(), bookingController.getUserBookings);
router.patch(
  "/:id/cancel",
  auth(),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
