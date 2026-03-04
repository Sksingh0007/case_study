import axiosInstance from "./axiosInstance";

export const createOrder = (orderData) =>
  axiosInstance.post("/order", orderData);

export const getMyOrders = () => axiosInstance.get("/order");
