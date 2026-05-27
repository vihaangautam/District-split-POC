import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DiningHome from './pages/DiningHome';
import RestaurantDetail from './pages/RestaurantDetail';
import PayBill from './pages/PayBill';
import SendLinks from './pages/SendLinks';
import Tracker from './pages/Tracker';
import BottomNav from './components/BottomNav';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<Navigate to="/restaurant/fatty-bao" replace />} />
          <Route path="/dining" element={<DiningHome />} />
          <Route path="/restaurant/:id" element={<RestaurantDetail />} />
          <Route path="/pay/:id" element={<PayBill />} />
          <Route path="/success" element={<SendLinks />} />
          <Route path="/tracker" element={<Tracker />} />
          
          {/* Fallbacks */}
          <Route path="/foryou" element={<div className="page-content" style={{ padding: '40px 20px', color: '#999', textAlign: 'center' }}><h3>For You Section</h3><p>This screen is simulated. Tap the Dining tab in the bottom navigation for interactive flow!</p></div>} />
          <Route path="/movies" element={<div className="page-content" style={{ padding: '40px 20px', color: '#999', textAlign: 'center' }}><h3>Movies Section</h3><p>This screen is simulated. Tap the Dining tab in the bottom navigation for interactive flow!</p></div>} />
          <Route path="/events" element={<div className="page-content" style={{ padding: '40px 20px', color: '#999', textAlign: 'center' }}><h3>Events Section</h3><p>This screen is simulated. Tap the Dining tab in the bottom navigation for interactive flow!</p></div>} />
        </Routes>
        
        {/* Persistent Bottom Nav inside mobile shell */}
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}
