
import { Router } from "express";
import { adminController } from "../controllers/admin.controller";
import { authorize } from "../middlewares/auth.middleware";


const router = Router();


router.post("/users", adminController.createUser);


router.get("/users", authorize(["admin"]), adminController.getAllUsers);

export default router;