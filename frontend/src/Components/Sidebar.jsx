"use client";

import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  FileText,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import FileUploadModal from "./FileUploadModal";
import { Tooltip } from "react-tooltip";

export default function Sidebar({
  isCollapsed,
  onToggleCollapse,
  dataFiles,
  activeDataFile,
  onDataFileClick,
  onAddDataClick,
}) {
  const userName = "Shahzaib";
  const userInitial = userName.charAt(0);
  const userImage = null;
  const navigate = useNavigate();

  return (
    <div
      className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-lg transition-all duration-300 z-40 flex flex-col
        ${isCollapsed ? "w-16" : "w-80"}`}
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
      <div className="p-2 space-y-2  text-md">
        {/* Add Data */}

        {/* <button
            onClick={onAddDataClick}
            className={`btn rounded-lg bg-blue-500 text-white w-full ${
              isCollapsed ? "justify-center" : "justify-start px-4"
            }`}
          >
            <Plus className="h-4 w-4" strokeWidth={3} />
            {!isCollapsed && <span className="ml-2">Add Data</span>}
          </button> */}
        <FileUploadModal isCollapsed={isCollapsed} />

        {/* Search */}
        <div
          className="tooltip tooltip-right w-full"
          data-tip={isCollapsed ? "Search Data" : ""}
        >
          <button
            onClick={() => {
              navigate("/dashboard/search");
            }}
            className={`btn w-full rounded-lg ${
              isCollapsed ? "justify-center" : "justify-start px-4"
            }`}
            data-tooltip-id="file-tooltip"
            data-tooltip-content="Search Data"
          >
            <Search className="h-4 w-4" strokeWidth={3} />
            {!isCollapsed && <span className="ml-2">Search Data</span>}
          </button>
        </div>
      </div>

      <div className="p-2 space-y-1 text-md overflow-y-auto overflow-x-hidden flex-1">
        {/* Data Files */}
        {dataFiles.map((file) => (
          <div
            key={file.id}
            onClick={() => onDataFileClick(file)}
            className="mb-2 relative"
          >
            {/* Collapsed mode with tooltip */}
            {isCollapsed ? (
              <div className="flex justify-center static z-50">
                <div
                  className="tooltip tooltip-right z-50"
                  data-tip={file.name}
                  // These styles ensure tooltip renders outside container
                >
                  <button
                    className={`btn p-3 rounded-lg transition-all duration-200 cursor-pointer
                  ${
                    activeDataFile?.id === file.id
                      ? "bg-blue-50 border-l-4 border-blue-500 shadow-md"
                      : "hover:bg-gray-200"
                  }`}
                    data-tooltip-id="file-tooltip"
                    data-tooltip-content={file.name}
                  >
                    <FileText
                      className={`h-4 w-4 ${
                        activeDataFile?.id === file.id
                          ? "text-blue-500"
                          : "text-gray-400"
                      }`}
                    />
                  </button>
                </div>
              </div>
            ) : (
              // Expanded mode with file details
              <button
                className={`p-3 rounded-lg transition-all duration-200 flex items-center w-full cursor-pointer
              ${
                activeDataFile?.id === file.id
                  ? "bg-blue-50 border-l-4 border-blue-500 shadow-md"
                  : "hover:bg-gray-200"
              }`}
              >
                <FileText
                  className={`h-4 w-4 flex-shrink-0 ${
                    activeDataFile?.id === file.id
                      ? "text-blue-500"
                      : "text-gray-400"
                  }`}
                />
                <div className="ml-3 min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${
                      activeDataFile?.id === file.id
                        ? "text-blue-700"
                        : "text-gray-900"
                    }`}
                  >
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 truncate">
                    {file.uploadDate} • {file.size}
                  </p>
                </div>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Data Files (fills remaining space) */}
      {/* Data Files (fills remaining space) */}
      {/* <div className="flex-1 flex flex-col overflow-x-visible w-full z-50">
        {!isCollapsed && (
          <div className="px-4 py-2">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Data Files
            </h3>
          </div>
        )}
        <div className="px-2 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 w-full">
          {dataFiles.map((file) => (
            <div
              key={file.id}
              onClick={() => onDataFileClick(file)}
              className="mb-2 relative"
            >
              {isCollapsed ? (
                <div className="flex justify-center static z-50">
                  <div
                    className="tooltip tooltip-right z-50"
                    data-tip={file.name}
        
                  >
                    <button
                      className={`btn p-3 rounded-lg transition-all duration-200 cursor-pointer
                  ${
                    activeDataFile?.id === file.id
                      ? "bg-blue-50 border-l-4 border-blue-500 shadow-md"
                      : "hover:bg-gray-200"
                  }`}
                    >
                      <FileText
                        className={`h-4 w-4 ${
                          activeDataFile?.id === file.id
                            ? "text-blue-500"
                            : "text-gray-400"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className={`p-3 rounded-lg transition-all duration-200 flex items-center w-full cursor-pointer
              ${
                activeDataFile?.id === file.id
                  ? "bg-blue-50 border-l-4 border-blue-500 shadow-md"
                  : "hover:bg-gray-200"
              }`}
                >
                  <FileText
                    className={`h-4 w-4 flex-shrink-0 ${
                      activeDataFile?.id === file.id
                        ? "text-blue-500"
                        : "text-gray-400"
                    }`}
                  />
                  <div className="ml-3 min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        activeDataFile?.id === file.id
                          ? "text-blue-700"
                          : "text-gray-900"
                      }`}
                    >
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 truncate">
                      {file.uploadDate} • {file.size}
                    </p>
                  </div>
                </button>
              )}
            </div>
          ))}
        </div>
      </div> */}

      {/* Dropdown at Bottom */}
      <div
        className={`dropdown dropdown-top border-t border-gray-200 duration-300 ${
          isCollapsed ? "py-1" : "p-1"
        }`}
      >
        <label
          tabIndex={0}
          className="btn justify-start bg-white border-none hover:bg-gray-100 w-full h-12"
        >
          <div className="flex items-center gap-2 text-lg">
            <div className="avatar">
              <div className="w-8 rounded-full bg-blue-500 text-white flex items-center justify-center">
                {userImage ? (
                  <img src={userImage} alt="User Avatar" />
                ) : (
                  <span>{userInitial}</span>
                )}
              </div>
            </div>
            {!isCollapsed && <span className="ml-2">{userName}</span>}
          </div>
        </label>

        <ul
          tabIndex={0}
          className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-52"
        >
          <li>
            <a>Profile</a>
          </li>
          <li>
            <a>Settings</a>
          </li>
          <li>
            <a className="text-red-500">Logout</a>
          </li>
        </ul>
      </div>
    </div>
  );
}
