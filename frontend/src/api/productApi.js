import axiosInstance from "./axiosInstance";

export const getProducts = (params) =>
  axiosInstance.get("/product", { params });
export const getProductById = (id) => axiosInstance.get(`/product/${id}`);
export const getCategories = () => axiosInstance.get("/product/category");
export const getMyProducts = () => axiosInstance.get("/product/my-products");
export const deleteProduct = (id) => axiosInstance.delete(`/product/${id}`);
export const createCategory = (data) =>
  axiosInstance.post("/product/category", data);

export const createProduct = (data) =>
  axiosInstance.post("/product", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateProduct = (id, data) =>
  axiosInstance.put(`/product/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
