import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import Login from './pages/Login';
// import Register from './pages/Register';
// import UserChat from './pages/UserChat';
import BlazeDashboard from './pages/Dashboard';

import VoiceInterface from './pages/Voice';
import TimeSelectionScreen from './pages/TimeSelectionScreen';
import PrinterControl from './pages/PrinterControl';
import FaultMonitor from './pages/FaultMonitor';
import AnalyticsScreen from './pages/Analytics';
import Vision from './pages/Vison';
import AntigraphicGallery from './pages/AntigraphicGallery';

function App() {
  return (
    <Router>
      <Routes>
        {/* <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/chat" element={<UserChat />} /> */}
        <Route path="/" element={<BlazeDashboard/>}/>
        <Route path="/vision-monitor" element={<Vision/>}/>
        <Route path="/voice-interface" element={<VoiceInterface/>}/>
        <Route path="/selection-screen" element={<TimeSelectionScreen/>}/>
        <Route path="/printer-control" element={<PrinterControl/>}/>
        <Route path="/fault-monitor" element={<FaultMonitor/>}/>
        <Route path="/analytics" element={<AnalyticsScreen/>}/>
        <Route path="/model-gallery" element={<AntigraphicGallery/>}/>
       
        

        {/* Add your protected routes like /dashboard here later */}
      </Routes>
    </Router>
  );
}

export default App;