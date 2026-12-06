import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/send_response";
import AppError from "../../utils/app_error";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEventintoDB(req.user!.id, req.body);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  let search = req.query.search as string | undefined;
  if (typeof search === "string" && search.trim() !== "") {
    search = search?.trim();
  } else {
    search = undefined;
  }
  const result = await eventService.getAllEventsFromDB(search);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, "Invalid event ID");
    }
    const result = await eventService.getSingleEventFromDB(id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof AppError) {
      sendResponse(res, {
        statusCode: error.statusCode,
        success: false,
        message: error.message,
      });
    } else {
      sendResponse(res, {
        statusCode: 500,
        success: false,
        message: "Internal server error",
      });
    }
  }
};


const updateEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

const result = await eventService.updateEventIntoDB(
  id,
  req.user!.id,
  req.user!.role,
  req.body,
);

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: result,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = await eventService.updateEventIntoDB(
    id,
    req.user!.id,
    req.user!.role,
    req.body,
  );
    return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data : result,
  });
}
export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};  
