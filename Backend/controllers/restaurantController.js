/** @format */

const Restaurant = require("../models/Restaurant");

// @desc    Create restaurant
// @route   POST /api/restaurants
// @access  Private/Admin
const createRestaurant = async (req, res) => {
  try {
    const { name, description, address, isActive } = req.body;
    let image = "";

    if (req.file) {
      image = req.file.path;
    }

    if (!name || !description || !address) {
      return res
        .status(400)
        .json({ success: false, message: "Please fill all required fields" });
    }

    if (!req.user || !req.user._id) {
      return res
        .status(401)
        .json({ success: false, message: "Owner authentication required" });
    }

    const restaurant = await Restaurant.create({
      ownerId: req.user._id,
      name,
      image,
      description,
      address,
      isActive: isActive === "true" || isActive === true,
    });

    res.status(201).json({ success: true, data: restaurant });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get all restaurants
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = async (req, res) => {
  try {
    let filter = {};
    if (!req.user || (req.user && req.user.role === "user")) {
      filter.isActive = true;
    }
    const restaurants = await Restaurant.find(filter).sort({ createdAt: -1 });
    let combinedRestaurants = [...staticRestaurants];
    if (restaurants && restaurants.length > 0) {
      combinedRestaurants = [...staticRestaurants, ...restaurants];
    }
    res.json({
      success: true,
      count: combinedRestaurants.length,
      data: combinedRestaurants,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// Static restaurant data (fallback)
const staticRestaurants = [
  {
    _id: "static1",
    name: "Spicy Villa",
    description: "Best spicy food in town!",
    address: "123 Main St",
    image: "",
    isActive: true,
    isVeg: false,
  },
  {
    _id: "static2",
    name: "Veggie Delight",
    description: "Pure veg restaurant.",
    address: "456 Green Ave",
    image: "",
    isActive: true,
    isVeg: true,
  },
  // ...add more static restaurants up to 10-15
];

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurant = async (req, res) => {
  try {
    // Check for static restaurant
    const staticRestro = staticRestaurants.find((r) => r._id === req.params.id);
    if (staticRestro) {
      return res.json({ success: true, data: staticRestro });
    }
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }
    res.json({ success: true, data: restaurant });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Update restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Admin
const updateRestaurant = async (req, res) => {
  try {
    let restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }

    const { name, description, address, isActive } = req.body;

    // Update fields if provided
    restaurant.name = name || restaurant.name;
    restaurant.description = description || restaurant.description;
    restaurant.address = address || restaurant.address;
    if (isActive !== undefined) {
      restaurant.isActive = isActive === "true" || isActive === true;
    }

    // Handle Image Update
    if (req.file) {
      restaurant.image = req.file.path;
    }

    const updatedRestaurant = await restaurant.save();
    res.json({ success: true, data: updatedRestaurant });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Delete restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }

    await restaurant.deleteOne();
    res.json({ success: true, message: "Restaurant removed" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

module.exports = {
  createRestaurant,
  getRestaurants,
  getRestaurant,
  updateRestaurant,
  deleteRestaurant,
};
