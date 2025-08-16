import React, { useState, useRef, useEffect } from "react";

export function DropdownMenu({ children }) {
  return <div className="relative inline-block">{children}</div>;
}

export function DropdownMenuTrigger({ asChild = false, children }) {
  return React.cloneElement(children, {
    "data-dropdown-trigger": true,
  });
}

export function DropdownMenuContent({
  children,
  align = "start",
  className = "",
}) {
  return (
    <div
      data-dropdown-content
      className={`absolute mt-2 rounded-lg bg-white shadow-lg border border-gray-200 py-2 z-50 ${
        align === "end" ? "right-0" : "left-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function DropdownMenuItem({ children, className = "", onClick }) {
  return (
    <div
      onClick={onClick}
      className={`px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center ${className}`}
    >
      {children}
    </div>
  );
}

export function DropdownMenuSeparator() {
  return <div className="border-t border-gray-200 my-1" />;
}
