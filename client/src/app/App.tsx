import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../shared/auth/AuthContext";
import { ToastProvider } from "../shared/notifications/ToastContext";
import { CurrencyProvider } from "../shared/currency/CurrencyContext";
import { ThemeProvider } from "../shared/theme/ThemeContext";
import Header from "../widgets/site-header/ui/Header";
import Footer from "../widgets/site-footer/ui/Footer";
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
                <Header />
                <main className="main">
                  <Breadcrumbs />
                  <AppRouter />
                </main>
                <Footer />
              </div>
            </CurrencyProvider>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
