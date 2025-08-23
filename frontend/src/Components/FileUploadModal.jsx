import { useState } from "react";
import axios from "axios";
import { Plus } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { Tooltip } from "react-tooltip";
import { getToken } from "../utils/storage";
import { useFiles } from "../hooks/useFiles";
import { useAuth } from "../context/AuthContext";

export default function FileUploadModal({ isCollapsed, refreshFiles }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const token = getToken();
  const { user } = useAuth();

  const { getFiles } = useFiles(user?.user_id);
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);

    // Validation: max 5 files
    if (files.length > 5) {
      toast.error("You can only upload up to 5 files at a time");
      return;
    }

    // Validation: each file <= 5MB
    for (let file of files) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`File "${file.name}" exceeds 5MB limit`);
        return;
      }
    }

    setSelectedFiles(files);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error("Please select files first");
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const response = await axios.post(
        "http://localhost:8000/data/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      toast.success("Upload successful!");
      console.log(response.data);

      await refreshFiles(); // 🔥 Refresh Sidebar here

      setIsOpen(false);
      setSelectedFiles([]);
    } catch (error) {
      console.error(error);
      toast.error("Upload failed");
    }
  };

  return (
    <div>
      <Toaster />
      <Tooltip id="file-tooltip" place="right" className="z-50" />
      {/* Button to open modal */}
      <button
        onClick={() => setIsOpen(true)}
        className={`btn rounded-lg bg-blue-500 text-white w-full ${
          isCollapsed ? "justify-center" : "justify-start px-4"
        }`}
        data-tooltip-id={`${isCollapsed ? `file-tooltip` : ``}`}
        data-tooltip-content="Add Data"
      >
        <Plus className="h-4 w-4" strokeWidth={3} />
        {!isCollapsed && <span className="ml-2">Add Data</span>}
      </button>

      {/* DaisyUI modal */}
      {isOpen && (
        <dialog className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Upload Files</h3>

            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="file-input file-input-bordered w-full mt-3"
            />

            {/* Show selected files */}
            <ul className="mt-3 space-y-1">
              {selectedFiles.map((file, idx) => (
                <li key={idx} className="text-sm">
                  {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </li>
              ))}
            </ul>

            <div className="modal-action">
              <button
                className="btn rounded-lg"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </button>
              <button
                className="btn bg-blue-500 text-white rounded-lg"
                onClick={handleUpload}
              >
                Upload
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
