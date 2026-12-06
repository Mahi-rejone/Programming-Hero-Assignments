import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import sendResponse from "./utils/send_response";
import { authRoute } from "./modules/auth/auth.route";
import notFound from "./middleware/route_not_found.middleware";
import globalErrorHandler from "./middleware/globalErrorHandler";
import { eventRouter } from "./modules/events/event.route";
import { bookingRoute } from "./modules/bookings/booking.route";
import { initDB } from "./db";

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(async (req, res, next) => {
  try {
    await initDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "this is eventhive",
    data: null,
  });
});

app.use(notFound);
app.use(globalErrorHandler);

export default app;
