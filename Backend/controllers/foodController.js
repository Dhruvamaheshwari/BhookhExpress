/** @format */

const FoodItem = require("../models/FoodItem");
const Restaurant = require("../models/Restaurant");

// @desc    Get ALL food items (with optional category filter)
// @route   GET /api/foods
// @access  Public
const getAllFoods = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = { isAvailable: true };
    if (category && category !== "All") filter.category = category;

    // Only show foods from active restaurants (for foods with restaurantId)
    const activeRestaurants = await Restaurant.find({ isActive: true }).select(
      "_id",
    );
    const activeRestaurantIds = activeRestaurants.map((r) => r._id.toString());

    // Find foods that are either:
    // - Linked to an active restaurant
    // - Or have no restaurantId (if you want to allow global foods, otherwise remove this part)
    const foods = await FoodItem.find({
      ...filter,
      $or: [
        { restaurantId: { $in: activeRestaurantIds } },
        { restaurantId: { $exists: false } },
        { restaurantId: null },
      ],
    }).sort({ category: 1, name: 1 });
    res.json({ success: true, count: foods.length, data: foods });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get distinct food categories
// @route   GET /api/foods/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await FoodItem.distinct("category", {
      isAvailable: true,
    });
    res.json({ success: true, data: categories.sort() });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Create food item globally (no restaurantId needed)
// @route   POST /api/foods/create
// @access  Private/Admin
const createGlobalFoodItem = async (req, res) => {
  try {
    const { name, price, category, isAvailable, rating, description } =
      req.body;
    let image = "";

    if (req.file) {
      image = req.file.path;
    }

    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, price and category",
      });
    }

    const foodItem = await FoodItem.create({
      name,
      description: description || "",
      image,
      price: parseFloat(price),
      category,
      rating: rating ? parseFloat(rating) : 4.0,
      isAvailable:
        isAvailable !== undefined ?
          isAvailable === "true" || isAvailable === true
        : true,
    });

    res.status(201).json({ success: true, data: foodItem });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Create food item for a restaurant
// @route   POST /api/foods/:restaurantId
// @access  Private/Admin
const createFoodItem = async (req, res) => {
  try {
    const { name, price, category, isAvailable, rating, description } =
      req.body;
    let image = "";

    if (req.file) {
      image = req.file.path;
    }

    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, price and category",
      });
    }

    const foodItem = await FoodItem.create({
      restaurantId: req.params.restaurantId,
      name,
      description: description || "",
      image,
      price: parseFloat(price),
      category,
      rating: rating ? parseFloat(rating) : 4.0,
      isAvailable:
        isAvailable !== undefined ?
          isAvailable === "true" || isAvailable === true
        : true,
    });

    res.status(201).json({ success: true, data: foodItem });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// Static food items for static restaurants
const staticFoods = {
  static1: [
    {
      _id: "food1",
      restaurantId: "static1",
      name: "Paneer Tikka",
      description: "Delicious spicy paneer tikka.",
      image: "",
      price: 180,
      category: "Starters",
      rating: 4.5,
      isAvailable: true,
    },
    {
      _id: "food2",
      restaurantId: "static1",
      name: "Chicken Curry",
      description: "Authentic chicken curry.",
      image: "",
      price: 220,
      category: "Main Course",
      rating: 4.3,
      isAvailable: true,
    },
    // ...add more static foods
  ],
  static2: [
    {
      _id: "food3",
      restaurantId: "static2",
      name: "Veg Biryani",
      description: "Aromatic veg biryani.",
      image: "",
      price: 150,
      category: "Main Course",
      rating: 4.2,
      isAvailable: true,
    },
    {
      _id: "food4",
      restaurantId: "static2",
      name: "Dal Makhani",
      description: "Creamy dal makhani.",
      image: "",
      price: 120,
      category: "Main Course",
      rating: 4.4,
      isAvailable: true,
    },
    // ...add more static foods
  ],
};

// @desc    Get all food items for a restaurant
// @route   GET /api/foods/:restaurantId
// @access  Public
const getFoodsByRestaurant = async (req, res) => {
  try {
    // Static food support
    if (staticFoods[req.params.restaurantId]) {
      return res.json({
        success: true,
        count: staticFoods[req.params.restaurantId].length,
        data: staticFoods[req.params.restaurantId],
      });
    }
    // Debug log for troubleshooting
    console.log("Querying restaurantId:", req.params.restaurantId);
    const restaurant = await Restaurant.findById(req.params.restaurantId);
    if (!restaurant || restaurant.isActive === false) {
      console.log("Restaurant not found or inactive:", req.params.restaurantId);
      return res.status(404).json({
        success: false,
        message: "Restaurant not found or inactive",
        data: [],
      });
    }
    // Log found restaurant
    console.log("Found restaurant:", restaurant);
    const foods = await FoodItem.find({
      restaurantId: req.params.restaurantId,
    }).sort({
      category: 1,
      name: 1,
    });
    // Log found foods
    console.log("Foods found for restaurant:", foods);
    res.json({ success: true, count: foods.length, data: foods });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Update food item
// @route   PUT /api/foods/:id
// @access  Private/Admin
const updateFoodItem = async (req, res) => {
  try {
    let food = await FoodItem.findById(req.params.id);
    if (!food) {
      return res
        .status(404)
        .json({ success: false, message: "Food item not found" });
    }

    const { name, price, category, isAvailable, rating, description } =
      req.body;

    food.name = name || food.name;
    food.description =
      description !== undefined ? description : food.description;
    food.price = price !== undefined ? parseFloat(price) : food.price;
    food.category = category || food.category;
    food.rating = rating !== undefined ? parseFloat(rating) : food.rating;

    if (isAvailable !== undefined) {
      food.isAvailable = isAvailable === "true" || isAvailable === true;
    }

    if (req.file) {
      food.image = req.file.path;
    }

    const updatedFood = await food.save();
    res.json({ success: true, data: updatedFood });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Delete food item
// @route   DELETE /api/foods/:id
// @access  Private/Admin
const deleteFoodItem = async (req, res) => {
  try {
    const food = await FoodItem.findById(req.params.id);
    if (!food) {
      return res
        .status(404)
        .json({ success: false, message: "Food item not found" });
    }

    await food.deleteOne();
    res.json({ success: true, message: "Food item removed" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

module.exports = {
  getAllFoods,
  getCategories,
  createGlobalFoodItem,
  createFoodItem,
  getFoodsByRestaurant,
  updateFoodItem,
  deleteFoodItem,
};
