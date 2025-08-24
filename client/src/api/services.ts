import apiClient from "./client";

// Example API service functions
export const apiService = {
  // Example GET request
  getUsers: async () => {
    const response = await apiClient.get("/users");
    return response.data;
  },

  // Example POST request
  createUser: async (userData: { name: string; email: string }) => {
    const response = await apiClient.post("/users", userData);
    return response.data;
  },

  // Example PUT request
  updateUser: async (
    id: string,
    userData: { name?: string; email?: string }
  ) => {
    const response = await apiClient.put(`/users/${id}`, userData);
    return response.data;
  },

  // Example DELETE request
  deleteUser: async (id: string) => {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },

  // Generic request method
  request: async (
    method: "get" | "post" | "put" | "delete",
    url: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: Record<string, any>
  ) => {
    const response =
      method === "get" || method === "delete"
        ? await apiClient[method](url)
        : await apiClient[method](url, data);
    return response.data;
  },
};
