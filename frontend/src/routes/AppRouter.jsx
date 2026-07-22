import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from '../pages/Home';
import MovieDetail from '../pages/MovieDetail';
import SeatSelection from '../pages/SeatSelection';
import Checkout from '../pages/Checkout';
import PaymentGateway from '../pages/PaymentGateway';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ForgotPassword from '../pages/ForgotPassword';
import VerifyOtp from '../pages/VerifyOtp';
import ResetPassword from '../pages/ResetPassword';
import BookingHistory from '../pages/BookingHistory';
import StaffPanel from '../pages/StaffPanel';
import ManagerPanel from '../pages/ManagerPanel';
import Favorites from '../pages/Favorites';

export default function AppRouter(props) {
  return (
    <Routes>
      <Route path="/" element={<Home {...props} />} />
      <Route path="/movie/:id" element={<MovieDetail {...props} />} />
      <Route path="/seat-selection" element={<SeatSelection {...props} />} />
      <Route path="/checkout" element={<Checkout {...props} />} />
      <Route path="/payment-gateway" element={<PaymentGateway navigateToSeatSelection={props.navigateToSeatSelection} {...props} />} />
      <Route path="/login" element={<Login {...props} />} />
      <Route path="/register" element={<Register {...props} />} />
      <Route path="/forgot-password" element={<ForgotPassword {...props} />} />
      <Route path="/verify-otp" element={<VerifyOtp {...props} />} />
      <Route path="/reset-password" element={<ResetPassword {...props} />} />
      <Route path="/history" element={<BookingHistory {...props} />} />
      <Route path="/my-bookings" element={<BookingHistory {...props} />} />
      <Route path="/favorites" element={<Favorites {...props} />} />
      <Route path="/staff-panel" element={<StaffPanel {...props} />} />
      <Route path="/manager-panel" element={<ManagerPanel {...props} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
