import { useState, useEffect } from "react";
import Sidebar from "../../Components/Sidebar";
import SearchBar from "../../Components/SearchBar";
import FileUploadModal from "../../Components/FileUploadModal";
import { Button, isColorValid } from "@mantine/core";
import { Outlet } from "react-router";

export default function DashboardLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeDataFile, setActiveDataFile] = useState(null);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        // lg breakpoint in Tailwind
        setIsSidebarCollapsed(true);
      } else {
        setIsSidebarCollapsed(false);
      }
    };

    handleResize(); // call on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
        onToggleCollapse={() => {
          setIsSidebarCollapsed(!isSidebarCollapsed);
        }}
        activeDataFile={activeDataFile}
        onDataFileClick={handleDataFileClick}
        onAddDataClick={() => setIsUploadModalOpen(true)}
      />

      <div
        className={`flex-1 flex flex-col transition-all duration-300 bg-gray-50 ${
          isSidebarCollapsed ? "ml-18" : "ml-[22%]"
        }`}
      >
        <Outlet context={{ isSidebarCollapsed }} />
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
