import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { GlobalErrorBoundary } from "./features/diagnostics/GlobalErrorBoundary";
import { RuntimeMonitor } from "./features/diagnostics/RuntimeMonitor";

createRoot(document.getElementById("root")!).render(<><RuntimeMonitor /><GlobalErrorBoundary><App /></GlobalErrorBoundary></>);
