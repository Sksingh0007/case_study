import axiosInstance from "./axiosInstance";

export const loginUser = (email, password) => {
  const formData = new FormData();
  formData.append("email", email);
  formData.append("password", password);
  return axiosInstance.post("/login", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const signupUser = (email, password, name) => {
  const formData = new FormData();
  formData.append("email", email);
  formData.append("password", password);
  formData.append("name", name);
  return axiosInstance.post("/signup", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const logoutUser = () => axiosInstance.post("/logout");
