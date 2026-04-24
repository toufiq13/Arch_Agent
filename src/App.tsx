/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import OrchestrationPage from "./pages/OrchestrationPage";
import ShowcasePage from "./pages/ShowcasePage";
import DemoPage from "./pages/DemoPage";
import { AnimatePresence } from "motion/react";
import { Preloader } from "./components/Preloader";

import { PageTransition } from "./components/PageTransition";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("auth_token") === "true";
  });
  const [isAppReady, setIsAppReady] = useState(false);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <>{children}</>;
  };

  return (
    <>
      <Preloader onComplete={() => setIsAppReady(true)} />
      {isAppReady && (
        <Router>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
              <Route path="/login" element={<PageTransition><LoginPage onLogin={handleLogin} /></PageTransition>} />
              <Route 
                path="/orchestration" 
                element={
                  <ProtectedRoute>
                    <PageTransition><OrchestrationPage /></PageTransition>
                  </ProtectedRoute>
                } 
              />
              <Route path="/showcase" element={<PageTransition><ShowcasePage /></PageTransition>} />
              <Route path="/demo" element={<PageTransition><DemoPage /></PageTransition>} />
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </Router>
      )}
    </>
  );
}
