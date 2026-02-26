import { useEffect, useState } from "react";
import API from "../utils/api";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiMapPin, FiClock } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

const RestaurantCard = ({ restaurant }) => {
  return (
    <Link to={`/restaurant/${restaurant._id}`} className="block group">
      <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col border border-gray-100">
        <div className="h-48 overflow-hidden relative">
          {restaurant.image ? (
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-linear-to-br from-orange-100 to-amber-100 flex items-center justify-center">
              <span className="text-6xl filter drop-shadow-sm">🏪</span>
            </div>
          )}
          {restaurant.isVeg && (
            <span className="absolute top-3 right-3 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-bold border border-green-200">
              PURE VEG
            </span>
          )}
        </div>

        <div className="p-5 flex-1 flex flex-col">
          <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors">
            {restaurant.name}
          </h3>
          <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-1">
            {restaurant.description || "Serving delicious food."}
          </p>

          <div className="flex items-center text-gray-400 text-sm mt-auto pt-4 border-t border-gray-50">
            <FiMapPin size={14} className="mr-1.5 shrink-0" />
            <span className="truncate">{restaurant.address}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        const res = await API.get("/restaurants");
        // API wrapper unwrapps { success, data } -> response.data === data
        const list = res.data || [];
        setRestaurants(list);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load restaurants");
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, [user]);

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
        <p className="text-gray-500 font-medium">Finding nearby restaurants...</p>
      </div>
    );
  }

  // allow viewing restaurants without login

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-linear-to-r from-orange-600 to-red-600 text-white shadow-2xl mb-12">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>

        <div className="relative z-10 px-8 py-16 md:px-16 md:py-20 max-w-2xl">
          <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block backdrop-blur-sm">
            Discover Taste
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
            Hungry? <br />We've got you covered.
          </h1>
          <p className="text-lg text-orange-100 mb-8 max-w-lg">
            Explore top-rated restaurants, cafes, and bistros near you.
            From spicy curries to cheesy pizzas, find your flavor instantly.
          </p>
          <button
            onClick={() => document.getElementById('restaurants-list').scrollIntoView({ behavior: 'smooth' })}
            className="bg-white text-orange-600 px-8 py-3 rounded-full font-bold shadow-lg hover:bg-gray-100 transition focus:ring-4 focus:ring-orange-300 transform hover:-translate-y-1"
          >
            Explore Restaurants
          </button>
        </div>
      </div>

      {/* Restaurants Grid */}
      <div id="restaurants-list">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            Top Restaurants
            <span className="text-orange-500 ml-2">Near You</span>
          </h2>
          <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
            {restaurants.length} Places Found
          </span>
        </div>

        {restaurants.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-6xl block mb-4">🍽️</span>
            <h3 className="text-xl font-medium text-gray-900 mb-2">No Restaurants Found</h3>
            <p className="text-gray-500">Check back later or try refreshing correctly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
