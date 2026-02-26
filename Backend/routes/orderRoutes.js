/** @format */

const router = require("express").Router();
const {
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Routes
router.post("/", protect, placeOrder);
router.get("/user", protect, getUserOrders);
router.get("/admin", protect, adminOnly, getAllOrders);
router.put("/:id/status", protect, updateOrderStatus); // Allow users to update status (delivery confirmation)

module.exports = router;
