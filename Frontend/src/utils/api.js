/** @format */

import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Interceptor to handle standardized backend response
API.interceptors.response.use(
  (response) => {
    // If response follows { success: true, data: ... } pattern, unwrap it for seamless frontend integration
    if (
      response.data &&
      response.data.success === true &&
      response.data.data !== undefined
    ) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    // Standardize error handling
    if (error.response && error.response.data) {
      // If backend returns { success: false, message: ... }
      // We can attach it to the error object for easier access
      error.message = error.response.data.message || error.message;
    }
    return Promise.reject(error);
  },
);

export default API;
