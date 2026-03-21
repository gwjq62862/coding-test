import { Router } from "express";
import { authorize } from "../middlewares/auth.middleware";
import { createBooking } from "../controllers/booking.controller";

const router = Router();

// we will allow all role to create booking
router.post("/", authorize(["user", "owner", "admin"]), createBooking);

export default router;