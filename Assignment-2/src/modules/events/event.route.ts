import { Router } from "express";
import { eventController } from "./event.controller";
import { eventValidation } from "./event.validation";
import validateRequest from "../../middleware/validation.middleware";
import auth from "../../middleware/auth.middleware";

const router = Router();

router.post(
  "/",
  auth("organizer"),
  validateRequest(eventValidation.createEventSchema),
  eventController.createEvent,
);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

router.patch(
    ":id",
    auth("organizer"),
    validateRequest(eventValidation.updateEventSchema),
    eventController.updateEvent,
)
router.delete(
    ":id",auth("organizer"),
    eventController.deleteEvent,
)
export const eventRouter =router;