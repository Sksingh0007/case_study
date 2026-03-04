import axiosInstance from "./axiosInstance";

export const getTenants = () => axiosInstance.get("/tenant");
export const createTenant = (data) => axiosInstance.post("/tenant", data);
export const deleteTenant = (id) => axiosInstance.delete(`/tenant/${id}`);
export const getMyTenant = () => axiosInstance.get("/tenant/my-tenant");
export const onboardTenant = (data) => axiosInstance.post("/tenant/onboard", data);
