import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './components/Landing';
import Hero from './components/Hero';
import About from './components/About';
import SectorPage from './components/SectorPage';
import EventsPage from './components/EventsPage';
import EventDetailPage from './components/EventDetailPage';
import RegistrationsPage from './components/RegistrationsPage';
import AdminPage from './components/AdminPage';
import NotFound from './components/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Hero />} />
        <Route path="/registrations" element={<RegistrationsPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/sector/:slug" element={<SectorPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
