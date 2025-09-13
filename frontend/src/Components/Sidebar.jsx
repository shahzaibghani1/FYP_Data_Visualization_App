"use client";

import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Search,
  FileText,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import FileUploadModal from "./FileUploadModal";
import { Tooltip } from "react-tooltip";
import Logout from "./Logout";
import { useAuth } from "../context/AuthContext";
import { useFiles } from "../hooks/useFiles";
import { formatDate } from "../utils/date";

export default function Sidebar({
  isCollapsed,
  onToggleCollapse,
  activeDataFile,
  onDataFileClick,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const userName = user?.name.split(" ")[0] || "User";
  const userInitial = userName.charAt(0);
  const userImage = null;
  const [contextMenu, setContextMenu] = useState(null);

  const handleContextMenu = (e, file) => {
    e.preventDefault();
    setSelectedFile(file);
    setContextMenu({
      mouseX: e.clientX + 2,
      mouseY: e.clientY - 6,
    });
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };

  // Fetch files from API via hook
  const { files, updateFile, deleteFile, getFiles, loading } = useFiles(
    user?.user_id
  );
  const [activeFileId, setActiveFileId] = useState(null);

  const handleFileClick = (file) => {
    setActiveFileId(file.file_id);
    navigate(`/dashboard/file/${file.file_id}`, { state: { file } });
  };

  const [selectedFile, setSelectedFile] = useState(null);
  const [newFileName, setNewFileName] = useState("");
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Right click handler
  const handleRightClick = (e, file) => {
    e.preventDefault();
    setSelectedFile(file);
    document.getElementById("file-context-menu").showModal();
  };

  return (
    <div
      className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-lg transition-all duration-300 z-40 flex flex-col
        ${isCollapsed ? "w-16" : "w-1/5"}`}
    >
      <Tooltip id="file-tooltip" place="right" className="z-50" />

      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200">
        <div
          className={`flex items-center transition-all duration-300 cursor-pointer ${
            isCollapsed ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
          onClick={() => navigate("/dashboard")}
        >
          {!isCollapsed && (
            <>
              <BarChart3 className="h-8 w-8 text-blue-500 transition-transform duration-300 hover:scale-110" />
              <span className="ml-2 text-2xl font-bold text-gray-900">
                InsightX
              </span>
            </>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="btn btn-md btn-soft bg-white btn-square hover:bg-blue-500 hover:text-white"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Action Buttons */}
      <div className="p-2 space-y-2 text-sm">
        <FileUploadModal isCollapsed={isCollapsed} refreshFiles={getFiles} />

        {/* Search */}
        <button
          onClick={() => navigate("/dashboard/search")}
          className={`btn w-full rounded-lg ${
            isCollapsed ? "justify-center" : "justify-start px-4"
          }`}
          data-tooltip-id={isCollapsed ? `file-tooltip` : ``}
          data-tooltip-content="Search Data"
        >
          <Search className="h-4 w-4" strokeWidth={3} />
          {!isCollapsed && <span className="ml-2">Search Data</span>}
        </button>
      </div>

      {!isCollapsed && (
        <div className="px-4 py-2">
          <h3 className="text-sm font-semibold text-gray-700">Data Files</h3>
        </div>
      )}

      {/* File List */}
      <div className="p-2 space-y-1 text-sm overflow-y-auto overflow-x-hidden flex-1">
        {files.map((file) => (
          <div
            key={file.file_id}
            onClick={() => handleFileClick?.(file)}
            onContextMenu={(e) => handleContextMenu(e, file)}
            className="mb-2 relative"
          >
            {!isCollapsed && (
              <button
                className={`p-3 rounded-lg transition-all duration-200 flex items-center w-full cursor-pointer
                ${
                  activeFileId === file.file_id
                    ? "bg-blue-50 border-l-4 border-blue-500 shadow-md"
                    : "hover:bg-gray-200"
                }`}
              >
                <FileText
                  className={`h-4 w-4 flex-shrink-0 ${
                    activeFileId === file.file_id
                      ? "text-blue-500"
                      : "text-gray-400"
                  }`}
                />
                <div className="ml-4 flex flex-col items-start ">
                  <p
                    className={`text-sm font-medium ${
                      activeFileId === file.file_id
                        ? "text-blue-700"
                        : "text-gray-900"
                    }`}
                  >
                    {file.original_filename}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(file.upload_date)}
                  </p>
                </div>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Dropdown at Bottom */}
      <div
        className={`dropdown dropdown-top border-t border-gray-200 duration-300 ${
          isCollapsed ? "py-1" : "p-1"
        }`}
      >
        <label
          tabIndex={0}
          className="btn justify-start bg-white border-none hover:bg-gray-100 w-full h-16"
        >
          <div className="flex items-center gap-2 text-md">
            <div className="avatar">
              <div className="w-8 rounded-full bg-blue-500 text-white flex items-center justify-center">
                {userImage ? (
                  <img src={userImage} alt="User Avatar" />
                ) : (
                  <div className="mt-1">{userInitial}</div>
                )}
              </div>
            </div>
            {!isCollapsed && <span className="ml-2">{userName}</span>}
          </div>
        </label>

        <ul
          tabIndex={0}
          className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-52 font-semibold"
        >
          <li>
            <a>Profile</a>
          </li>
          <li>
            <a>Settings</a>
          </li>
          <li>
            <Logout />
          </li>
        </ul>
      </div>
      {contextMenu && (
        <ul
          className="absolute bg-white border border-gray-300 shadow-md z-50 text-sm m-2 p-2 rounded-xl"
          style={{
            top: contextMenu.mouseY,
            left: contextMenu.mouseX,
          }}
          onMouseLeave={handleCloseContextMenu}
        >
          <li
            className="px-4 py-2 hover:bg-gray-100 rounded-xl cursor-pointer"
            onClick={() => {
              setShowUpdateModal(true);
              handleCloseContextMenu();
            }}
          >
            Rename
          </li>
          <li
            className="px-4 py-2 hover:bg-gray-100 rounded-xl cursor-pointer text-red-600"
            onClick={() => {
              setShowDeleteModal(true);
              handleCloseContextMenu();
            }}
          >
            Delete
          </li>
        </ul>
      )}

      {/* Update Modal */}
      {showUpdateModal && (
        <dialog className="modal" open>
          <div className="modal-box">
            <h3 className="font-bold text-lg">Update File Name</h3>
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              className="input input-bordered w-full mt-2"
            />
            <div className="modal-action">
              <button
                className="btn btn-primary"
                onClick={() => {
                  updateFile(selectedFile.file_id, newFileName);
                  setShowUpdateModal(false);
                }}
              >
                Update
              </button>
              <button className="btn" onClick={() => setShowUpdateModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </dialog>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteModal && (
        <dialog className="modal" open>
          <div className="modal-box">
            <h3 className="font-bold text-lg">Confirm Delete</h3>
            <p>
              Are you sure you want to delete "{selectedFile?.original_filename}
              "?
            </p>
            <div className="modal-action">
              <button
                className="btn btn-error text-black"
                onClick={() => {
                  deleteFile(selectedFile.file_id);
                  navigate("/dashboard");
                  setShowDeleteModal(false);
                }}
              >
                Delete
              </button>
              <button className="btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
