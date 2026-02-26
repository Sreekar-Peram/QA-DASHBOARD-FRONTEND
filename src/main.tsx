import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { AppProvider } from "@/app/providers/AppProvider";
import { router } from "@/app/router";
import "@mantine/core/styles.css";
import "@/index.css";

console.log("Main.tsx re-introducing styles...");

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AppProvider>
        <RouterProvider router={router} />
      </AppProvider>
    </React.StrictMode>,
  );
}
