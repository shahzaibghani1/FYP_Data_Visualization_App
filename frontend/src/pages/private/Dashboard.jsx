import { useState } from "react";
import Sidebar from "../../Components/Sidebar";
import MainContent from "../../Components/MainContent";
import SearchBar from "../../Components/SearchBar";
import FileUploadModal from "../../Components/FileUploadModal";
import { Button } from "@mantine/core";
import { Outlet } from "react-router";

export default function DashboardLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeDataFile, setActiveDataFile] = useState(null);
  const [dataFiles, setDataFiles] = useState([
    {
      id: 1,
      name: "Sales Data Q1 2024",
      uploadDate: "2024-01-15",
      size: "2.3 MB",
    },
    {
      id: 2,
      name: "Customer Analytics",
      uploadDate: "2024-01-10",
      size: "1.8 MB",
    },
    {
      id: 3,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 4,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 5,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 6,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 7,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 8,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 9,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 10,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
    {
      id: 3,
      name: "Marketing Metrics",
      uploadDate: "2024-01-08",
      size: "3.1 MB",
    },
  ]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleFileUpload = (newFile) => {
    const fileData = {
      id: Date.now(),
      name: newFile.name,
      uploadDate: new Date().toISOString().split("T")[0],
      size: `${(newFile.size / (1024 * 1024)).toFixed(1)} MB`,
    };
    setDataFiles((prev) => [fileData, ...prev]);
    setActiveDataFile(fileData);
    setIsUploadModalOpen(false);
  };

  const handleDataFileClick = async (file) => {
    setActiveDataFile(file);
    // TODO: Call API to fetch data for this file
    console.log("Fetching data for file:", file.name);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    // TODO: Perform operations on active data file
    console.log("Searching:", query, "in file:", activeDataFile?.name);
  };

  return (
    <div className="h-screen bg-gray-50 flex">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        dataFiles={dataFiles}
        activeDataFile={activeDataFile}
        onDataFileClick={handleDataFileClick}
        onAddDataClick={() => setIsUploadModalOpen(true)}
      />

      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isSidebarCollapsed ? "ml-16" : "ml-80"
        }`}
      >
        <Outlet />
      </div>

      <style jsx>{`
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-in-left {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse-glow {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
          }
        }

        .animate-fade-in-down {
          animation: fade-in-down 0.6s ease-out;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }

        .animate-slide-in-left {
          animation: slide-in-left 0.5s ease-out;
        }

        .animate-pulse-glow:hover {
          animation: pulse-glow 1.5s infinite;
        }
      `}</style>
    </div>
  );
}
