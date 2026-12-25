import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import TradeLogsPage from "./pages/TradeLogs";
import Stashes from "./pages/Stashes";
import Party from "./pages/Party";
import Cards from "./pages/Cards";
import BottomTabs from "./components/BottomTabs";
import { ToastContainer } from "react-toastify";
import { Bounce } from "react-toastify/unstyled";

function App() {
  return (
    <main className="min-h-screen w-full font-work text-white bg-custom-dark pb-24">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trade-logs" element={<TradeLogsPage />} />
        <Route path="/stashes" element={<Stashes />} />
        <Route path="/party" element={<Party />} />
        <Route path="/cards" element={<Cards />} />
      </Routes>

      <BottomTabs />

      <ToastContainer
        position="bottom-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
        theme="dark"
        className={"px-3 pb-24"}
        transition={Bounce}
      />
    </main>
  );
}

export default App;
