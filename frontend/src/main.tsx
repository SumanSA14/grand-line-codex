import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SpoilerProvider, LogbookProvider } from "./store";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <SpoilerProvider>
        <LogbookProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </LogbookProvider>
      </SpoilerProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
