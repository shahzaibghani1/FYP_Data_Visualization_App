"use client";

import { FileText, BarChart3, TrendingUp, Database } from "lucide-react";
import SearchBar from "../../Components/SearchBar";
import { useAuth } from "../../context/AuthContext";

export default function WelcomeDashboard({ activeDataFile, searchQuery }) {
  const { user } = useAuth();

  if (!activeDataFile) {
    return (
      <div className="flex flex-col items-center justify-between h-screen animate-fade-in-up">
        <div className="flex-1 text-2xl flex justify-center font-bold text-gray-900 mt-7">
          Welcome <span className="text-blue-600 ml-2"> {user?.name}</span>
        </div>
        <div className="">
          <p className="text-gray-600 mb-6 text-center p-2">
            Select a data file from the sidebar or upload a new one to start
            analyzing your data with AI-powered insights
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mb-10">
          <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col items-center">
            <Database className="h-8 w-8 text-blue-500 mb-2" />
            <h3 className="font-semibold text-gray-900">Upload Data</h3>

            <p className="text-sm text-gray-600">
              Import your CSV, Excel, or JSON files
            </p>
          </div>

          <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col items-center">
            <TrendingUp className="h-8 w-8 text-green-500 mb-2" />
            <h3 className="font-semibold text-gray-900">Analyze</h3>

            <p className="text-sm text-gray-600">
              Get AI-powered insights and trends
            </p>
          </div>

          <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col items-center">
            <BarChart3 className="h-8 w-8 text-purple-500 mb-2" />
            <h3 className="font-semibold text-gray-900">Visualize</h3>

            <p className="text-sm text-gray-600">
              Create charts and dashboards
            </p>
          </div>
        </div>
      </div>
      // <div className="flex-1 flex items-center justify-center p-8">
      //   <div className="text-center animate-fade-in-up">
      //     {/* <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-6">
      //       <BarChart3 className="w-10 h-10 text-blue-500" />
      //     </div> */}
      //     <h2 className="text-2xl font-bold text-gray-900 mb-40">
      //       Welcome <span className="text-blue-600">Shahzaib</span>
      //     </h2>
      //     <p className="text-gray-600 mb-6 text-center">
      //       Select a data file from the sidebar or upload a new one to start
      //       analyzing your data with AI-powered insights.
      //     </p>
      //     <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl">
      //       <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col items-center">
      //         <Database className="h-8 w-8 text-blue-500 mb-2" />
      //         <h3 className="font-semibold text-gray-900">Upload Data</h3>
      //         <p className="text-sm text-gray-600">
      //           Import your CSV, Excel, or JSON files
      //         </p>
      //       </div>
      //       <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col items-center">
      //         <TrendingUp className="h-8 w-8 text-green-500 mb-2" />
      //         <h3 className="font-semibold text-gray-900">Analyze</h3>
      //         <p className="text-sm text-gray-600">
      //           Get AI-powered insights and trends
      //         </p>
      //       </div>
      //       <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col items-center">
      //         <BarChart3 className="h-8 w-8 text-purple-500 mb-2" />
      //         <h3 className="font-semibold text-gray-900">Visualize</h3>
      //         <p className="text-sm text-gray-600">
      //           Create charts and dashboards
      //         </p>
      //       </div>
      //     </div>
      //   </div>
      // </div>
    );
  }

  return (
    <>
      <div className="flex-1 p-8 animate-fade-in-up">
        <div className="mb-6">
          <div className="flex items-center mb-2">
            <FileText className="h-6 w-6 text-blue-500 mr-2" />
            <h1 className="text-2xl font-bold text-gray-900">
              {activeDataFile.name}
            </h1>
          </div>
          <p className="text-gray-600">
            Uploaded on {activeDataFile.uploadDate} • {activeDataFile.size}
          </p>
        </div>

        {searchQuery && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800">
              <strong>Query:</strong> {searchQuery}
            </p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <BarChart3 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Data Analysis
            </h3>
            <p className="text-gray-600 mb-4">
              Use the search bar below to ask questions about your data or
              request specific analyses.
            </p>
            <div className="text-sm text-gray-500">
              Example queries:
              <ul className="mt-2 space-y-1">
                <li>• "Show me the top 10 customers by revenue"</li>
                <li>• "What are the trends in sales over the last quarter?"</li>
                <li>• "Create a chart showing monthly growth"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <SearchBar />
    </>
  );
}
