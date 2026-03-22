import { Router } from "express";
import {
  createUser,
  deleteUser,
  getAllUsers,
  getUsersForLogin,
  updateUserRole,
} from "../controllers/admin.controller";
import { authorize } from "../middlewares/auth.middleware";


const router = Router();


router.post("/users", createUser); 
router.get("/users/public", getUsersForLogin);


router.get("/users", authorize(["admin"]), getAllUsers);
router.patch("/users/:id/role", authorize(["admin"]), updateUserRole);
router.delete("/users/:id", authorize(["admin"]), deleteUser);

export default router;
