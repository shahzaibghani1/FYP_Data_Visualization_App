import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useLocation } from "react-router";
import { getToken } from "../../utils/storage";

const DataFileViewer = () => {
  const { file_id } = useParams(); // Get path parameter
  const location = useLocation();
  const data = location?.state.file;
  const token = getToken();
  const [tableData, setTableData] = useState([]);
  const [columns, setColumns] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/data/files/${file_id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = res?.data?.detail?.data;
        console.log(data);

        if (data.length > 0) {
          setColumns(Object.keys(data[0])); // Get column names dynamically
        }
        setTableData(data);
      } catch (error) {
        console.error("Error fetching file data:", error);
      }
    };

    fetchData();
  }, [file_id]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">File Data</h2>
      <div className="overflow-x-auto">
        <table className="table-auto border-collapse border border-gray-300 w-full">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="border border-gray-300 px-4 py-2 bg-gray-100"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, idx) => (
              <tr key={idx}>
                {columns.map((col) => (
                  <td key={col} className="border border-gray-300 px-4 py-2">
                    {row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataFileViewer;
