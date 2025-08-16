import { BrowserRouter } from "react-router";
import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes/Routes";
import "@mantine/core/styles.css";

import { MantineProvider } from "@mantine/core";

function App() {
  return (
    <>
      <MantineProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </MantineProvider>
    </>
  );
}

export default App;
