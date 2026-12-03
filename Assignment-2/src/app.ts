import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import sendResponse from "./utils/send_response";
import { authRoute } from "./modules/auth/auth.route";
import notFound from "./middleware/route_not_found.middleware";
import globalErrorHandler from "./middleware/globalErrorHandler";
import {eventRouter} from "./modules/events/event.route";
import auth from "./middleware/auth.middleware";

const app: Application = express();

// app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(logger);

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events",auth("organizer"), eventRouter);
// app.use("/api/v1/bookings", bookingRoute);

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
