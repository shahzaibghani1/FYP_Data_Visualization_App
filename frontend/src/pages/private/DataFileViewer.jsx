import React, { useMemo, useEffect, useState } from "react";
import { MaterialReactTable } from "material-react-table";
import { getToken } from "../../utils/storage";
import { useParams, useLocation } from "react-router";
import axios from "axios";
import { motion } from "framer-motion";
import { TextField, Button, Box } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SearchBar from "../../Components/SearchBar";
import { useOutletContext } from "react-router";

const DataFileViewer = () => {
  const { isSidebarCollapsed } = useOutletContext();

  const { file_id } = useParams();
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [query, setQuery] = useState("");
  const [queryResponse, setQueryResponse] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = getToken();
        const res = await axios.get(
          `http://localhost:8000/data/files/${file_id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        console.log(res);

        const rows = res.data.detail?.data || [];
        setData(rows);

        if (rows.length > 0) {
          setColumns(
            Object.keys(rows[0]).map((key) => ({
              accessorKey: key,
              header: key.charAt(0).toUpperCase() + key.slice(1),
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching file data:", error);
      }
    };

    fetchData();
  }, [file_id]);

  const handleSearch = async () => {
    console.log(query);

    const searchQuery = query;
    if (!query.trim()) return;
    try {
      const token = getToken();
      const res = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/query/ask`,
        { file_id: file_id, query: searchQuery }, // send query in body
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Suppose API returns filtered rows
      console.log(res);
      setQueryResponse(res.data.detail?.data || []);
    } catch (error) {
      console.error("Error performing search:", error);
    }
  };

  const memoColumns = useMemo(() => columns, [columns]);
  const memoData = useMemo(() => data, [data]);
  const handleQuerySubmit = () => {
    console.log("Run natural language query:", query);
    // 🔥 Here you can call your API
  };

  return (
    <>
      <div className="tabs tabs-border">
        <input
          type="radio"
          name="my_tabs_3"
          className="tab"
          aria-label="Data Table"
          defaultChecked
        />
        <div className="tab-content">
          <div className="flex flex-col">
            <div className="">
              <MaterialReactTable
                columns={memoColumns}
                data={memoData}
                enableFullScreenToggle
                enableDensityToggle
                enableColumnFilters
                enableGlobalFilter
                enablePagination
                enableStickyHeader
                muiTopToolbarProps={{
                  sx: {
                    "& .MuiBox-root": {
                      justifyContent: "flex-start !important", // force everything left
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>
        <input
          type="radio"
          name="my_tabs_3"
          className="tab"
          aria-label="Smart Query"
        />
        <div className="tab-content">
          <div
            className="fixed bottom-0 z-10 transition-all duration-300"
            style={{
              left: isSidebarCollapsed ? "64px" : "20%",
              width: isSidebarCollapsed ? "calc(100% - 64px)" : "80%",
            }}
          >
            <SearchBar
              query={query}
              setQuery={setQuery}
              onSearch={handleSearch}
            />
          </div>
        </div>
        <input
          type="radio"
          name="my_tabs_3"
          className="tab"
          aria-label="Visualize Data"
        />
        <div className="tab-content">
          <div
            className="fixed bottom-0 z-10 transition-all duration-300"
            style={{
              left: isSidebarCollapsed ? "64px" : "20%",
              width: isSidebarCollapsed ? "calc(100% - 64px)" : "80%",
            }}
          >
            <SearchBar
              query={query}
              setQuery={setQuery}
              onSearch={handleSearch}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default DataFileViewer;
