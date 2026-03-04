import axiosInstance from "./axiosInstance";

export const getMe = () => axiosInstance.get("/user/me");
export const getAllUsers = () => axiosInstance.get("/user/");
export const getUserById = (id) => axiosInstance.get(`/user/${id}`);
