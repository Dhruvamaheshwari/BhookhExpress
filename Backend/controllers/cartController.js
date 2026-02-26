/** @format */

const Cart = require("../models/Cart");
const FoodItem = require("../models/FoodItem");

// Helper to calculate total
const calculateCartTotal = async (items) => {
  let total = 0;
  // Get all food IDs
  const foodIds = items.map((item) => item.foodId);
  // Fetch all food items in one query
  const foods = await FoodItem.find({ _id: { $in: foodIds } });

  // Create a map for quick lookup
  const foodMap = {};
  foods.forEach((food) => {
    foodMap[food._id.toString()] = food;
  });

  items.forEach((item) => {
    const food = foodMap[item.foodId.toString()];
    if (food) {
      total += food.price * item.quantity;
    }
  });
  return total;
};

// @desc    Add item to cart (or update quantity)
// @route   POST /api/cart/add
// @access  Private/User
const addToCart = async (req, res) => {
  try {
    const { foodId, quantity } = req.body;
    const userId = req.user._id;

    if (!foodId) {
      return res
        .status(400)
        .json({ success: false, message: "Food ID is required" });
    }

    const food = await FoodItem.findById(foodId);
    if (!food) {
      return res
        .status(404)
        .json({ success: false, message: "Food item not found" });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [], totalAmount: 0 });
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.foodId.toString() === foodId,
    );

    if (existingItemIndex > -1) {
      // Update quantity
      // If quantity is provided, set it. If not, increment.
      // If quantity is 0 or negative, remove item? Protocol depends on frontend.
      // Assuming simple logic: if quantity provided -> set, else -> increment
      if (quantity !== undefined) {
        if (quantity <= 0) {
          cart.items.splice(existingItemIndex, 1);
        } else {
          cart.items[existingItemIndex].quantity = quantity;
        }
      } else {
        cart.items[existingItemIndex].quantity += 1;
      }
    } else {
      if (!quantity || quantity > 0) {
        cart.items.push({ foodId, quantity: quantity || 1 });
      }
    }

    // Recalculate total efficiently
    cart.totalAmount = await calculateCartTotal(cart.items);

    await cart.save();

    // Populate and return
    const populatedCart = await Cart.findById(cart._id).populate(
      "items.foodId",
    );
    res.json({ success: true, data: populatedCart });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private/User
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id }).populate(
      "items.foodId",
    );

    if (!cart) {
      // Return empty cart structure if none exists
      return res.json({
        success: true,
        data: { userId: req.user._id, items: [], totalAmount: 0 },
      });
    }

    res.json({ success: true, data: cart });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:foodId
// @access  Private/User
const removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.foodId.toString() !== req.params.foodId,
    );

    // Recalculate total
    cart.totalAmount = await calculateCartTotal(cart.items);

    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate(
      "items.foodId",
    );
    res.json({ success: true, data: populatedCart });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private/User
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (cart) {
      cart.items = [];
      cart.totalAmount = 0;
      await cart.save();
    }
    res.json({ success: true, message: "Cart cleared" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

module.exports = {
  addToCart,
  getCart,
  removeFromCart,
  clearCart,
};
