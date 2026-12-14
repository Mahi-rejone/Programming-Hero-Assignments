import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/send_response";
import AppError from "../../utils/app_error";
const createBooking = async (req: Request, res: Response) => {
  const result=await bookingService.createBookingIntoDB(
    req.user!.id,
    req.body,
  );
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: result,
  });
};
const getUserBookings =async (req: Request, res: Response) => {
  const result= await bookingService.getUserBookingsFromDB(req.user!.id);
  sendResponse(res, {
    statusCode:200,
    success:true,
    message:"Bookings retrieved successfully",
    data: result,
  });
};
const cancelBooking= async (req: Request, res: Response) => {
    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Invalid booking id");
    }
  const result= await bookingService.cancelBookingIntoDB(
    bookingId,
    req.user!.id,
  );
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: result,
  });
};
export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
