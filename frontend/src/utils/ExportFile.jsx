import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { unparse } from "papaparse";
import * as XLSX from "xlsx"; // --- CSV Export ---

const handleExportCSV = (table) => {
  const filteredRows = table
    .getFilteredRowModel()
    .rows.map((row) => row.original);
  const csv = unparse(filteredRows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "table-data.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- PDF Export ---
export const handleExportPDF = (table) => {
  const doc = new jsPDF();
  const filteredRows = table
    .getFilteredRowModel()
    .rows.map((row) => row.original);

  autoTable(doc, {
    head: [chatColumns.map((col) => col.header)],
    body: filteredRows.map((row) =>
      chatColumns.map((col) => row[col.accessorKey])
    ),
  });

  doc.save("table-data.pdf");
};

// --- XLSX Export ---
export const handleExportXLSX = (table) => {
  const filteredRows = table
    .getFilteredRowModel()
    .rows.map((row) => row.original);

  // Convert to worksheet
  const worksheet = XLSX.utils.json_to_sheet(filteredRows);

  // Add headers explicitly (to ensure order matches chatColumns)
  const headers = chatColumns.map((col) => col.header);
  const dataWithHeaders = [
    headers,
    ...filteredRows.map((row) =>
      chatColumns.map((col) => row[col.accessorKey])
    ),
  ];
  const worksheetWithHeaders = XLSX.utils.aoa_to_sheet(dataWithHeaders);

  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheetWithHeaders, "Data");

  // Export
  XLSX.writeFile(workbook, "table-data.xlsx");
};
