import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../utils/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { FiPlus, FiMapPin, FiStar } from "react-icons/fi";

const RestaurantMenu = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch restaurant details first
        let resRestaurant = null;
        try {
          const resRes = await API.get(`/restaurants/${id}`);
          if (resRes && resRes.data) resRestaurant = resRes.data;
        } catch (e) {
          // restaurant fetch failed (maybe static id not in DB)
          console.debug("Restaurant fetch failed for id", id, e?.message || e);
        }

        // Fetch foods for this restaurant (may be static or DB)
        let foodsData = [];
        try {
          const foodRes = await API.get(`/foods/${id}`);
          if (foodRes && foodRes.data) foodsData = foodRes.data || [];
        } catch (e) {
          console.debug("Foods fetch failed for restaurant", id, e?.message || e);
        }

        // If we couldn't fetch restaurant but have foods, show a minimal restaurant object so UI renders
        if (!resRestaurant && foodsData.length > 0) {
          resRestaurant = {
            _id: id,
            name: foodsData[0].restaurantName || "Restaurant",
            description: "",
            address: "",
            image: "",
            isVeg: false,
          };
        }

        setRestaurant(resRestaurant);
        setFoods((foodsData || []).filter((f) => f.isAvailable));
      } catch (err) {
        console.error(err);
        toast.error("Failed to load restaurant details");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  // allow unauthenticated users to view restaurant menu; login required for cart actions

  const handleAddToCart = async (foodId) => {
    if (!user) {
      toast.error("Please login to add items to cart");
      return;
    }
    setAddingId(foodId);
    try {
      await addToCart(foodId, 1);
      toast.success("Added to cart!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to add to cart");
    } finally {
      setAddingId(null);
    }
  };

  // Group foods by category
  const categories = foods.reduce((acc, food) => {
    if (!acc[food.category]) acc[food.category] = [];
    acc[food.category].push(food);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
        <p className="text-gray-500 font-medium">Loading menu...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <span className="text-6xl mb-4">🏪</span>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Restaurant Not Found</h2>
        <p className="text-gray-500">The restaurant you are looking for does not exist or has been removed.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      {/* Restaurant Header */}
      <div className="bg-white rounded-3xl shadow-lg run overflow-hidden mb-10 border border-gray-100 relative">
        <div className="h-48 md:h-72 bg-gray-200 overflow-hidden relative">
          {restaurant.image ? (
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-orange-400 to-red-500 flex items-center justify-center text-white text-8xl">
              🏪
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 text-white">
            <h1 className="text-3xl md:text-5xl font-extrabold mb-2 drop-shadow-md">{restaurant.name}</h1>
            <div className="flex items-center text-white/90 text-sm md:text-base">
              <FiMapPin className="mr-2" />
              <span>{restaurant.address}</span>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 bg-white">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <p className="text-gray-600 leading-relaxed text-lg">
                {restaurant.description || "Serving tasty food with love."}
              </p>
            </div>
            {restaurant.isVeg && (
              <span className="inline-flex items-center px-4 py-2 rounded-full bg-green-100 text-green-800 font-bold text-sm border border-green-200 self-start">
                🥦 PURE VEG
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Menu Sections */}
      {Object.keys(categories).length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-300">
          <span className="text-5xl block mb-4">📜</span>
          <h3 className="text-xl font-medium text-gray-900">Menu Empty</h3>
          <p className="text-gray-500 mt-2">Check back later for delicious items.</p>
        </div>
      ) : (
        Object.entries(categories).map(([category, items]) => (
          <div key={category} className="mb-12">
            <div className="flex items-center mb-6">
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">{category}</h2>
              <div className="ml-4 h-1 bg-gray-200 flex-grow rounded-full"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((food) => (
                <div
                  key={food._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col"
                >
                  <div className="h-48 bg-gray-100 overflow-hidden relative">
                    {food.image ? (
                      <img
                        src={food.image}
                        alt={food.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl bg-gray-50">
                        🍽️
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm flex items-center">
                      <FiStar className="text-yellow-400 mr-1" fill="currentColor" size={12} />
                      <span className="text-xs font-bold text-gray-700">{food.rating || 4.2}</span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-800 leading-tight">{food.name}</h3>
                      <span className="text-lg font-extrabold text-orange-600 block">₹{food.price}</span>
                    </div>

                    <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">
                      {food.description}
                    </p>

                    <button
                      onClick={() => handleAddToCart(food._id)}
                      disabled={addingId === food._id}
                      className="w-full flex items-center justify-center space-x-2 bg-gray-900 text-white py-3 rounded-xl hover:bg-orange-600 transition-colors duration-300 font-medium disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {addingId === food._id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                          <span>Adding...</span>
                        </>
                      ) : (
                        <>
                          <FiPlus size={18} />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default RestaurantMenu;
