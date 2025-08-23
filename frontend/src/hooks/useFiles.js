import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export function useFiles(userId) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const axiosInstance = axios.create({
    baseURL: "http://localhost:8000/data", // change later
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const getFiles = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/getFiles`);
      setFiles(res?.data?.detail?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to fetch files");
    } finally {
      setLoading(false);
    }
  };

  const updateFile = async (fileId, newName) => {
    try {
      await axiosInstance.put(`/update/${fileId}`, { name: newName });
      toast.success("File name updated!");
      await getFiles();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Update failed");
    }
  };

  const deleteFile = async (fileId) => {
    try {
      await axiosInstance.delete(`/delete/${fileId}`);
      toast.success("File deleted!");
      await getFiles();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Delete failed");
    }
  };

  useEffect(() => {
    getFiles();
  }, [userId]);

  return { files, loading, getFiles, updateFile, deleteFile };
}
