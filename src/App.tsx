/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArciProvider } from "./components/ArciProvider";
import AppContent from "./components/layout/HistoricLayout";
import { BrowserRouter as Router } from "react-router-dom";

export default function App() {
  return (
    <ArciProvider>
      <Router>
        <AppContent />
      </Router>
    </ArciProvider>
  );
}
