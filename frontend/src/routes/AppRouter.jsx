import React from 'react';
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

export default function AppRouter({
  currentPage,
  ...pageProps
}) {
  switch (currentPage) {
    case 'home':
      return <Home {...pageProps} />;
    case 'movie-detail':
      return <MovieDetail {...pageProps} />;
    case 'seat-selection':
      return <SeatSelection {...pageProps} />;
    case 'checkout':
      return <Checkout {...pageProps} />;
    case 'payment-gateway':
      return <PaymentGateway navigateToSeatSelection={pageProps.navigateToSeatSelection} {...pageProps} />;
    case 'login':
      return <Login {...pageProps} />;
    case 'register':
      return <Register {...pageProps} />;
    case 'forgot-password':
      return <ForgotPassword {...pageProps} />;
    case 'verify-otp':
      return <VerifyOtp {...pageProps} />;
    case 'reset-password':
      return <ResetPassword {...pageProps} />;
    case 'history':
      return <BookingHistory {...pageProps} />;
    case 'favorites':
      const Favorites = require('../pages/Favorites').default;
      return <Favorites {...pageProps} />;
    case 'staff-panel':
      return <StaffPanel {...pageProps} />;
    case 'manager-panel':
      return <ManagerPanel {...pageProps} />;
    default:
      return <Home {...pageProps} />;
  }
}
