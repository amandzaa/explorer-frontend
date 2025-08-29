import axios from "axios";

const API_BASE_URL = "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const folderService = {
  // Get all folders (hierarchical)
  async getAllFolders() {
    try {
      const response = await api.get("/folders");
      return response.data;
    } catch (error) {
      console.error("Error fetching all folders:", error);
      throw error;
    }
  },

  // Get folder details with contents
  async getFolderDetails(folderId) {
    try {
      const response = await api.get(`/folders/${folderId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching folder details:", error);
      throw error;
    }
  },

  // Get direct subfolders
  async getSubfolders(folderId) {
    try {
      const response = await api.get(`/folders/${folderId}/subfolders`);
      return response.data;
    } catch (error) {
      console.error("Error fetching subfolders:", error);
      throw error;
    }
  },

  // Create new folder
  async createFolder(folderData) {
    try {
      const response = await api.post("/folders", folderData);
      return response.data;
    } catch (error) {
      console.error("Error creating folder:", error);
      throw error;
    }
  },

  // Delete folder
  async deleteFolder(folderId) {
    try {
      const response = await api.delete(`/folders/${folderId}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting folder:", error);
      throw error;
    }
  },
};

export const fileService = {
  // Get all files
  async getAllFiles() {
    try {
      const response = await api.get("/files");
      return response.data;
    } catch (error) {
      console.error("Error fetching all files:", error);
      throw error;
    }
  },

  // Get file by ID
  async getFileById(fileId) {
    try {
      const response = await api.get(`/files/${fileId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching file:", error);
      throw error;
    }
  },

  // Get files by folder
  async getFilesByFolder(folderId) {
    try {
      const response = await api.get(`/files/folder/${folderId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching files by folder:", error);
      throw error;
    }
  },

  // Create new file
  async createFile(fileData) {
    try {
      const response = await api.post("/files", fileData);
      return response.data;
    } catch (error) {
      console.error("Error creating file:", error);
      throw error;
    }
  },

  // Update file
  async updateFile(fileId, fileData) {
    try {
      const response = await api.put(`/files/${fileId}`, fileData);
      return response.data;
    } catch (error) {
      console.error("Error updating file:", error);
      throw error;
    }
  },

  // Delete file
  async deleteFile(fileId) {
    try {
      const response = await api.delete(`/files/${fileId}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting file:", error);
      throw error;
    }
  },
};

export default api;
