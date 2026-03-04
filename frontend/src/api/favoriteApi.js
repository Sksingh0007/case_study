import axiosInstance from "./axiosInstance";

export const getFavorites = () => axiosInstance.get("/favorite");
export const addFavorite = (product_id) =>
  axiosInstance.post("/favorite", { product_id });
export const removeFavorite = (product_id) =>
  axiosInstance.delete(`/favorite/${product_id}`);
