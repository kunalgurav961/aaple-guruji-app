import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "./index.css";

import { store } from "./app/store.js";
import { queryClient } from "./config/queryClient.js";
import { setUnauthorizedHandler } from "./config/api.js";
import { env } from "./config/env.js";
import { forgetSavedUser, hydrateUser, sessionExpired } from "./features/auth/state/authSlice.js";
import { startIcons } from "./features/icons/iconsApi.js";
import { stopSync } from "./features/sync/syncService.js";
import "./features/install/install.js"; // must listen before the browser offers the install
import { logger } from "./shared/utils/logger.js";
import { startDepth } from "./shared/depth.js";
import { startTheme } from "./shared/theme.js";
import AppRoutes from "./routes/AppRoutes.jsx";

// Session ended on the server. The records stay on the device.
setUnauthorizedHandler(() => {
  stopSync();
  forgetSavedUser();
  store.dispatch(sessionExpired());
});

store.dispatch(hydrateUser());

startTheme();
startDepth();
startIcons();
document.title = env.APP_NAME;
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch((e) => logger.warn("service worker", e));
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <AppRoutes />
        <ToastContainer position="top-center" autoClose={3500} hideProgressBar newestOnTop />
      </Provider>
    </QueryClientProvider>
  </StrictMode>
);
