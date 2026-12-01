import { Route, Routes } from 'react-router-dom';
import { SiteLayout, DashLayout } from './components/layout.jsx';
import { RequireRole } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import Turfs from './pages/Turfs.jsx';
import TurfDetail from './pages/TurfDetail.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import Book from './pages/user/Book.jsx';
import MyBookings from './pages/user/MyBookings.jsx';
import OwnerHome from './pages/owner/OwnerHome.jsx';
import OwnerTurfs from './pages/owner/OwnerTurfs.jsx';
import OwnerSports from './pages/owner/OwnerSports.jsx';
import OwnerBookings from './pages/owner/OwnerBookings.jsx';
import OwnerFeedback from './pages/owner/OwnerFeedback.jsx';
import AdminHome from './pages/admin/AdminHome.jsx';
import AdminTurfs from './pages/admin/AdminTurfs.jsx';
import { AdminUsers, AdminOwners } from './pages/admin/AdminPeople.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/turfs" element={<Turfs />} />
        <Route path="/turfs/:id" element={<TurfDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/book/:turfId/:sportId" element={<RequireRole role="user"><Book /></RequireRole>} />
        <Route path="/my-bookings" element={<RequireRole role="user"><MyBookings /></RequireRole>} />
        <Route path="/profile" element={<RequireRole role="user"><div className="container-app page"><Profile /></div></RequireRole>} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/owner" element={<RequireRole role="owner"><DashLayout role="owner" /></RequireRole>}>
        <Route index element={<OwnerHome />} />
        <Route path="turfs" element={<OwnerTurfs />} />
        <Route path="sports" element={<OwnerSports />} />
        <Route path="bookings" element={<OwnerBookings />} />
        <Route path="feedback" element={<OwnerFeedback />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/admin" element={<RequireRole role="admin"><DashLayout role="admin" /></RequireRole>}>
        <Route index element={<AdminHome />} />
        <Route path="turfs" element={<AdminTurfs />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="owners" element={<AdminOwners />} />
      </Route>
    </Routes>
  );
}
