import api from "./api";

export const searchUsers = (q) => api.get("/users/search", { params: { q } });
export const createUser  = (data) => api.post("/users", data);
export const updateUser  = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser  = (id) => api.delete(`/users/${id}`);
