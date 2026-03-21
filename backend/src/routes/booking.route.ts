import { Router } from "express";
import { authorize } from "../middlewares/auth.middleware";
import { createBooking, deleteBooking, getAllBookings, getBookingsGroupedByUser, getBookingSummary } from "../controllers/booking.controller";

const router = Router();

// we will allow all role to create booking
router.post("/", authorize(["user", "owner", "admin"]), createBooking);
router.delete("/:id", authorize(["user", "owner", "admin"]), deleteBooking)
router.get("/", authorize(["user", "owner", "admin"]), getAllBookings);;

router.get("/summary", authorize(["owner", "admin"]), getBookingSummary);
router.get("/grouped", authorize(["owner", "admin"]), getBookingsGroupedByUser); 
export default router;