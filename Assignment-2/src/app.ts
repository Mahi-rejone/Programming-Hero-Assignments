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
import cookieParser from "cookie-parser"
import { bookingRoute } from "./modules/bookings/booking.route";
import cors from "cors";

const app: Application = express();


const corsOptions = {
  origin: ["http://localhost:3000"],
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events",auth("organizer"), eventRouter);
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
