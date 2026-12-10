import { createRoot } from "react-dom/client";
import Providers from "./providers/providers";
import { ErrorBoundary } from "react-error-boundary";
import SiteDown from "./sitedown";
import Toasts from "@cairnsgames/toasts/toasts";
import "./app.scss";
import MobileApp from "./mobile/mobile";
import SSRProvider from 'react-bootstrap/SSRProvider';

const App = () => {
  return (
    <ErrorBoundary fallback={<SiteDown />}>
       <SSRProvider> 
      <Providers>
      <MobileApp />
        <Toasts />
      </Providers>
      </SSRProvider>
    </ErrorBoundary>
  );
};
const rootElement = document.getElementById("app");
if (!rootElement) {
  throw new Error("Root element #app not found");
}
const root = createRoot(rootElement);

root.render(<App />);
