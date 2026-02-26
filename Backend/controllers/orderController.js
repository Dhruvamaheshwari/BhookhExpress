/** @format */

const Order = require("../models/Order");
const Cart = require("../models/Cart");

// @desc    Place order from cart
// @route   POST /api/orders
// @access  Private/User
const placeOrder = async (req, res) => {
  try {
    const { deliveryAddress, paymentMethod } = req.body;

    if (!deliveryAddress) {
      return res
        .status(400)
        .json({ success: false, message: "Delivery address is required" });
    }

    const cart = await Cart.findOne({ userId: req.user._id }).populate(
      "items.foodId",
    );
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    // Build order items snapshot
    const orderItems = [];
    for (const item of cart.items) {
      if (item.foodId) {
        orderItems.push({
          foodId: item.foodId._id,
          name: item.foodId.name,
          price: item.foodId.price,
          quantity: item.quantity,
          image: item.foodId.image || "",
        });
      }
    }

    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      totalAmount: cart.totalAmount,
      deliveryAddress,
      paymentMethod: paymentMethod || "COD",
      status: "Pending",
    });

    // Clear cart after ordering
    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/user
// @access  Private/User
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders/admin
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Admin or User for confirmation)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "Pending",
      "Preparing",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value. Allowed: " + validStatuses.join(", "),
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    // Do not allow any updates if order is already in a final state
    if (order.status === "Delivered" || order.status === "Cancelled") {
      return res.status(403).json({
        success: false,
        message:
          "Order is final (Delivered or Cancelled) and cannot be updated.",
      });
    }

    // Authorization Logic
    if (req.user.role === "admin") {
      // Admin can update to any valid status
      order.status = status;
    } else if (req.user._id.toString() === order.userId.toString()) {
      // User can only mark as Delivered, and only if it was Out for Delivery
      if (status === "Delivered" && order.status === "Out for Delivery") {
        order.status = "Delivered";
      } else {
        return res.status(403).json({
          success: false,
          message:
            "You can only mark an order as 'Delivered' when it is 'Out for Delivery'.",
        });
      }
    } else {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    await order.save();
    res.json({ success: true, data: order });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

module.exports = {
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
};
