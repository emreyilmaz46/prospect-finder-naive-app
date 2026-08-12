import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Layout } from "./components/layout";
import { ToastContainer } from "./components/ui";
import { HomePage } from "./pages/HomePage";
import { NewSearchPage } from "./pages/NewSearchPage";
import { RunsPage } from "./pages/RunsPage";
import { RunDetailPage } from "./pages/RunDetailPage";
import { ProspectsPage } from "./pages/ProspectsPage";
import { EmailsPage } from "./pages/EmailsPage";
import { useAppStore } from "./stores/appStore";
import "./index.css";

function AppContent() {
  const location = useLocation();
  const { toasts, removeToast } = useAppStore();

  return (
    <>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/new" element={<NewSearchPage />} />
        <Route path="/runs" element={<RunsPage />} />
        <Route path="/runs/:id" element={<RunDetailPage />} />
        <Route path="/prospects" element={<ProspectsPage />} />
        <Route path="/emails" element={<EmailsPage />} />
      </Routes>
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </>
  );
}

function App() {
  return (
    <Router>
      <Layout>
        <AppContent />
      </Layout>
    </Router>
  );
}

export default App;