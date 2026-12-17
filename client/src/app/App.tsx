import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../shared/auth/AuthContext";
import { ToastProvider } from "../shared/notifications/ToastContext";
import { CurrencyProvider } from "../shared/currency/CurrencyContext";
import { ThemeProvider } from "../shared/theme/ThemeContext";
import { AppLayout } from "../widgets/app-shell/ui/AppLayout";
import { Breadcrumbs } from "../widgets/breadcrumbs/ui/Breadcrumbs";
import AppRouter from "./router";

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <CurrencyProvider>
              <div className="app">
                <AppLayout>
                  <main className="main">
                    <Breadcrumbs />
                    <AppRouter />
                  </main>
                </AppLayout>
              </div>
            </CurrencyProvider>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
