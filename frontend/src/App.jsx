import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import { Icons } from './components/Icons';
import AppRouter from './routes/AppRouter';
import { useNavigate, useLocation } from 'react-router-dom';

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Mapping location.pathname to active navigation indicator
  const currentPage = location.pathname === '/' ? 'home' : location.pathname.substring(1);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);

  // Authentication State
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);

  // Dynamic Lists State
  const [movies, setMovies] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [seats, setSeats] = useState([]);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Selected Booking details
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedFood, setSelectedFood] = useState({}); // { foodId: qty }
  const [checkoutNotes, setCheckoutNotes] = useState('');

  // Auth Forms State
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPass, setAuthConfirmPass] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Admin / Manager / Staff Dashboards State
  const [dashboardTab, setDashboardTab] = useState('movies'); // 'movies', 'showtimes', 'concessions', 'reports'
  const [adminReport, setAdminReport] = useState(null);
  const [revenueReport, setRevenueReport] = useState(null);
  const [repStart, setRepStart] = useState('2026-07-01');
  const [repEnd, setRepEnd] = useState('2026-07-31');

  // Staff scanner
  const [ticketSearchCode, setTicketSearchCode] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [posCart, setPosCart] = useState({}); // { foodId: qty }
  const [posCustomerEmail, setPosCustomerEmail] = useState('');

  // CRUD Forms State
  const [movieForm, setMovieForm] = useState({ title: '', categories: '', duration: 120, release_date: '', description: '', poster_url: '', age_rating: 'P', status: 'COMING_SOON' });
  const [showtimeForm, setShowtimeForm] = useState({ movie_id: '', room_id: '', format_name: '2D', price_surcharge: 0, start_time: '', base_price: 80000 });
  const [foodForm, setFoodForm] = useState({ name: '', type: 'FOOD', price: 50000, status: 'AVAILABLE', description: '' });
  const [allMovies, setAllMovies] = useState([]);

  // Modal alert dialog states
  const [modal, setModal] = useState({ show: false, title: '', message: '', type: 'info' }); // type: 'info' | 'success' | 'error' | 'confirm'
  const [confirmCallback, setConfirmCallback] = useState(null);

  const showAlert = (message, title = 'Notification', type = 'info') => {
    setModal({ show: true, title, message, type });
  };

  const showConfirm = (titleOrMsg, msgOrCallback, callbackOrTitle) => {
    let title = 'Confirm Action';
    let message = '';
    let cb = null;

    if (typeof msgOrCallback === 'function') {
      message = titleOrMsg;
      cb = msgOrCallback;
      if (typeof callbackOrTitle === 'string') title = callbackOrTitle;
    } else {
      title = titleOrMsg;
      message = msgOrCallback;
      cb = callbackOrTitle;
    }

    setModal({ show: true, title, message, type: 'confirm' });
    setConfirmCallback(() => cb);
  };

  const closeModal = () => {
    setModal({ show: false, title: '', message: '', type: 'info' });
    setConfirmCallback(null);
  };

  // New states for extended modules
  const [favorites, setFavorites] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [userList, setUserList] = useState([]);
  const [movieReviews, setMovieReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const loadFavorites = () => {
    api.favorites.list()
      .then(data => setFavorites(Array.isArray(data) ? data : []))
      .catch(err => {
        console.error('Failed to load favorites', err);
        setFavorites([]);
      });
  };

  const loadNotifications = () => {
    api.notifications.list()
      .then(data => setNotifications(data))
      .catch(err => console.error('Failed to load notifications', err));
  };

  const loadUsers = () => {
    api.users.list()
      .then(data => setUserList(data))
      .catch(err => console.error('Failed to load users', err));
  };

  // Fetch Current User on Load or Token Change
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      api.auth.getMe()
        .then(u => {
          setUser(u);
          loadFavorites();
          loadNotifications();
          if (u.role === 'ADMIN') {
            loadUsers();
          }
        })
        .catch(err => {
          console.error(err);
          logout();
        });
    } else {
      localStorage.removeItem('token');
      setUser(null);
      setFavorites([]);
      setNotifications([]);
      setUserList([]);
    }
  }, [token]);

  // Load Initial Movies Catalog
  useEffect(() => {
    loadMovies();
    loadFood();
  }, [searchTerm, categoryFilter, statusFilter]);

  useEffect(() => {
    loadAllMovies();
  }, []);

  const loadMovies = () => {
    api.movies.list({ search: searchTerm, category: categoryFilter, status: statusFilter })
      .then(data => setMovies(data))
      .catch(err => console.error(err));
  };

  const loadAllMovies = () => {
    api.movies.list()
      .then(data => setAllMovies(data))
      .catch(err => console.error(err));
  };

  const loadFood = () => {
    api.food.list()
      .then(data => setFoodItems(data))
      .catch(err => console.error(err));
  };

  const logout = () => {
    setToken('');
    setUser(null);
    navigate('/');
  };

  // Navigations
  const navigateToMovieDetail = (movie) => {
    setSelectedMovie(movie);
    // Fetch showtimes for this movie
    api.showtimes.list({ movie_id: movie.id })
      .then(data => {
        setShowtimes(data);
        navigate(`/movie/${movie.id}`);
      })
      .catch(err => console.error(err));
    // Fetch reviews for this movie
    api.reviews.listByMovie(movie.id)
      .then(data => setMovieReviews(data))
      .catch(err => console.error(err));
  };

  const navigateToSeatSelection = (showtime) => {
    if (new Date(showtime.start_time) < new Date()) {
      showAlert('Showtime Passed', 'Suất chiếu này đã qua giờ, không thể chọn đặt vé nữa.', 'error');
      return;
    }
    if (!token) {
      setAuthError('You must be logged in to book tickets.');
      navigate('/login');
      return;
    }
    setSelectedShowtime(showtime);
    setSelectedSeats([]);
    setSelectedFood({});
    setCheckoutNotes('');

    // Fetch real-time seat layout
    api.showtimes.getSeats(showtime.id)
      .then(data => {
        setSeats(data.seats);
        navigate('/seat-selection');
      })
      .catch(err => console.error(err));
  };

  const navigateToCheckout = () => {
    if (selectedSeats.length === 0) {
      showAlert('Please select at least one seat.', 'Warning', 'error');
      return;
    }
    navigate('/checkout');
  };

  // Ticket booking execution
  const executeBooking = () => {
    const food_items = Object.keys(selectedFood)
      .filter(id => selectedFood[id] > 0)
      .map(id => ({ food_id: parseInt(id), quantity: selectedFood[id] }));

    api.bookings.create(selectedShowtime.id, selectedSeats, food_items, checkoutNotes)
      .then(res => {
        setCreatedBooking(res.booking);
        loadNotifications(); // Reload notifications to get seat hold alert
        navigate('/payment-gateway');
      })
      .catch(err => showAlert(err.message, 'Booking Error', 'error'));
  };

  const navigateToPaymentGateway = (booking) => {
    const bookingDetails = {
      booking_id: booking.booking_id || booking.id,
      id: booking.booking_id || booking.id,
      total_price: booking.total_price,
      Showtime: booking.Showtime,
      ...booking
    };
    setCreatedBooking(bookingDetails);
    navigate('/payment-gateway');
  };

  // Payment execution
  const processPayment = (method) => {
    api.payments.create({ booking_id: createdBooking.id, method })
      .then(res => {
        showAlert(res.message + ' ' + (res.ticketMessage || ''), 'Payment Confirmed', 'success');
        loadNotifications(); // Reload notifications to get payment success alert
        navigate('/history');
      })
      .catch(err => showAlert(err.message, 'Payment Error', 'error'));
  };

  const handleCancelBooking = (bookingId) => {
    api.bookings.cancel(bookingId)
      .then(res => {
        showAlert(res.message, 'Booking Cancelled', 'success');
        loadNotifications(); // Reload notifications to get cancellation alert
        navigate('/');
      })
      .catch(err => showAlert(err.message, 'Cancellation Error', 'error'));
  };

  // Favorites toggle
  const toggleFavorite = (movieId) => {
    if (!token) {
      showAlert('You must be logged in to favorite movies.', 'Auth Error', 'error');
      return;
    }
    const isFav = favorites.some(m => m.id === movieId);
    if (isFav) {
      api.favorites.remove(movieId)
        .then(() => loadFavorites())
        .catch(err => showAlert(err.message, 'Error', 'error'));
    } else {
      api.favorites.add(movieId)
        .then(() => loadFavorites())
        .catch(err => showAlert(err.message, 'Error', 'error'));
    }
  };

  // Submit Review
  const handlePostReview = (e) => {
    e.preventDefault();
    if (!token) {
      showAlert('You must be logged in to submit a review.', 'Auth Error', 'error');
      return;
    }
    api.reviews.create({
      movie_id: selectedMovie.id,
      rating: reviewRating,
      comment: reviewComment
    })
      .then(() => {
        showAlert('Review submitted successfully.', 'Success', 'success');
        setReviewComment('');
        // Reload reviews
        api.reviews.listByMovie(selectedMovie.id)
          .then(data => setMovieReviews(data))
          .catch(err => console.error(err));
      })
      .catch(err => showAlert(err.message, 'Review Error', 'error'));
  };

  // User Management
  const handleUpdateUserRole = (userId, newRole) => {
    api.users.updateRole(userId, newRole)
      .then(res => {
        showAlert(res.message, 'Role Updated', 'success');
        loadUsers();
      })
      .catch(err => showAlert(err.message, 'Error', 'error'));
  };

  const handleUpdateUserStatus = (userId, newStatus) => {
    api.users.updateStatus(userId, newStatus)
      .then(res => {
        showAlert(res.message, 'Status Updated', 'success');
        loadUsers();
      })
      .catch(err => showAlert(err.message, 'Error', 'error'));
  };

  // Notification management
  const handleMarkNotifRead = (id) => {
    api.notifications.markAsRead(id)
      .then(() => loadNotifications())
      .catch(err => console.error(err));
  };

  const handleMarkAllNotifRead = () => {
    api.notifications.markAllRead()
      .then(() => loadNotifications())
      .catch(err => console.error(err));
  };

  // OTP Reset password request
  const requestForgotPassword = (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    api.auth.forgotPassword(authEmail)
      .then(res => {
        setAuthSuccess(res.message);
        navigate('/verify-otp');
      })
      .catch(err => setAuthError(err.message));
  };

  // Verify OTP
  const executeVerifyOtp = (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    api.auth.verifyOtp(authEmail, otpCode)
      .then(res => {
        setAuthSuccess(res.message);
        navigate('/reset-password');
      })
      .catch(err => setAuthError(err.message));
  };

  // Submit Password Reset
  const executeResetPass = (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    api.auth.resetPassword(authEmail, authPassword, authConfirmPass)
      .then(res => {
        setAuthSuccess(res.message + ' Please login.');
        navigate('/login');
      })
      .catch(err => setAuthError(err.message));
  };

  // Register account
  const executeRegister = (e) => {
    e.preventDefault();
    setAuthError('');
    api.auth.register(authFullName, authEmail, authPassword, authPhone)
      .then(res => {
        setToken(res.token);
        navigate('/');
      })
      .catch(err => setAuthError(err.message));
  };

  // Login
  const executeLogin = (e) => {
    e.preventDefault();
    setAuthError('');
    api.auth.login(authEmail, authPassword)
      .then(res => {
        setToken(res.token);
        // Redirect according to roles
        if (res.user.role === 'CUSTOMER') {
          navigate('/');
        } else if (res.user.role === 'STAFF') {
          navigate('/staff-panel');
        } else {
          loadManagerReports();
          navigate('/manager-panel');
        }
      })
      .catch(err => setAuthError(err.message));
  };

  // Manager Reports
  const loadManagerReports = () => {
    api.reports.system()
      .then(data => setAdminReport(data))
      .catch(err => console.error(err));

    api.reports.revenue(repStart, repEnd)
      .then(data => setRevenueReport(data))
      .catch(err => console.error(err));
  };

  // Ticket check in (Staff validation)
  const handleTicketValidation = (e) => {
    e.preventDefault();
    setValidationError('');
    setValidationResult(null);
    api.bookings.validateTicket(null, ticketSearchCode)
      .then(res => {
        setValidationResult(res);
      })
      .catch(err => setValidationError(err.message));
  };

  // Concessions sale at POS
  const executePosSale = () => {
    const items = Object.keys(posCart)
      .filter(id => posCart[id] > 0)
      .map(id => ({ food_id: parseInt(id), quantity: posCart[id] }));

    if (items.length === 0) {
      showAlert('Please add concessions to cart', 'Cart Empty', 'error');
      return;
    }

    api.food.createCounterSale(items, posCustomerEmail || null)
      .then(res => {
        showAlert(res.message, 'Sale Successful', 'success');
        setPosCart({});
        setPosCustomerEmail('');
      })
      .catch(err => showAlert(err.message, 'Sale Error', 'error'));
  };

  // CRUD Movie Operations
  const handleCreateMovie = (e) => {
    e.preventDefault();
    api.movies.create(movieForm)
      .then(() => {
        showAlert('Movie created successfully', 'Success', 'success');
        loadMovies();
        loadAllMovies();
        setMovieForm({ title: '', categories: '', duration: 120, release_date: '', description: '', poster_url: '', age_rating: 'P', status: 'COMING_SOON' });
      })
      .catch(err => showAlert(err.message, 'Error', 'error'));
  };

  const handleDeleteMovie = (id) => {
    showConfirm('Are you sure you want to delete this movie?', () => {
      api.movies.delete(id)
        .then(res => {
          showAlert(res.message, 'Movie Deleted', 'success');
          loadMovies();
          loadAllMovies();
        })
        .catch(err => showAlert(err.message, 'Error', 'error'));
    });
  };

  const handleUpdateMovieStatus = (movieId, newStatus) => {
    api.movies.update(movieId, { status: newStatus })
      .then(() => {
        showAlert('Movie status updated successfully', 'Success', 'success');
        loadMovies();
        loadAllMovies();
      })
      .catch(err => showAlert(err.message, 'Error', 'error'));
  };

  // CRUD Showtime Operations
  const handleCreateShowtime = (e) => {
    e.preventDefault();
    api.showtimes.create(showtimeForm)
      .then(() => {
        showAlert('Showtime scheduled successfully', 'Success', 'success');
        loadMovies(); // refresh
      })
      .catch(err => showAlert(err.message, 'Error', 'error'));
  };

  // CRUD Concessions
  const handleCreateFood = (e) => {
    e.preventDefault();
    api.food.createItem(foodForm)
      .then(() => {
        showAlert('Concession item created', 'Success', 'success');
        loadFood();
        setFoodForm({ name: '', type: 'FOOD', price: 50000, status: 'AVAILABLE', description: '' });
      })
      .catch(err => showAlert(err.message, 'Error', 'error'));
  };

  const handleDeleteFood = (id) => {
    showConfirm('Are you sure you want to delete this concession item?', () => {
      api.food.deleteItem(id)
        .then(res => {
          showAlert(res.message || 'Concession item deleted', 'Success', 'success');
          loadFood();
        })
        .catch(err => showAlert(err.message, 'Error', 'error'));
    });
  };

  const handleUpdateFoodPrice = (id, newPrice) => {
    api.food.updateItem(id, { price: parseFloat(newPrice) })
      .then(() => {
        showAlert('Price updated successfully', 'Success', 'success');
        loadFood();
      })
      .catch(err => showAlert(err.message, 'Error', 'error'));
  };

  return (
    <div>
      {/* Top Navbar */}
      <nav className="glass" style={{ padding: '1rem 2rem', position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h1 onClick={() => navigate('/')} style={{ cursor: 'pointer', fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '2px' }}>
            ✨ GOLDEN SCREEN
          </h1>
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
            <span onClick={() => navigate('/')} style={{ cursor: 'pointer', fontWeight: 500, color: currentPage === 'home' ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
              Movies 
            </span>
            {user && (
              <span onClick={() => navigate('/favorites')} style={{ cursor: 'pointer', fontWeight: 500, color: currentPage === 'favorites' ? 'var(--color-primary)' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                Favorites
                {Array.isArray(favorites) && favorites.length > 0 && (
                  <span style={{
                    background: 'rgba(239,68,68,0.2)',
                    color: '#ef4444',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '0.1rem 0.4rem',
                    borderRadius: '9999px',
                    border: '1px solid rgba(239,68,68,0.3)'
                  }}>
                    ❤️ {favorites.length}
                  </span>
                )}
              </span>
            )}
            {user && user.role === 'CUSTOMER' && (
              <span onClick={() => {
                navigate('/history');
              }} style={{ cursor: 'pointer', fontWeight: 500, color: currentPage === 'history' ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                My Bookings
              </span>
            )}
            {user && user.role === 'STAFF' && (
              <span onClick={() => navigate('/staff-panel')} style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--color-primary)' }}>
                Staff POS Desk
              </span>
            )}
            {user && (user.role === 'MANAGER' || user.role === 'ADMIN') && (
              <span onClick={() => {
                loadManagerReports();
                navigate('/manager-panel');
              }} style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--color-primary)' }}>
                Management Center
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', position: 'relative' }}>
          {user && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.8rem', display: 'flex', gap: '0.35rem', alignItems: 'center', position: 'relative' }}
              >
                <Icons.Bell />
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    background: 'var(--color-primary)',
                    color: '#000',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {notifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="glass" style={{
                  position: 'absolute',
                  top: '45px',
                  right: 0,
                  width: '320px',
                  maxHeight: '400px',
                  overflowY: 'auto',
                  borderRadius: '0.75rem',
                  padding: '1rem',
                  zIndex: 200,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-surface)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>Notifications</strong>
                    <span onClick={handleMarkAllNotifRead} style={{ fontSize: '0.75rem', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}>Mark all read</span>
                  </div>
                  {notifications.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => handleMarkNotifRead(n.id)}
                          style={{
                            padding: '0.5rem',
                            borderRadius: '0.4rem',
                            background: n.is_read ? 'transparent' : 'rgba(255,255,255,0.03)',
                            borderLeft: n.is_read ? '2px solid transparent' : '2px solid var(--color-primary)',
                            cursor: 'pointer',
                            fontSize: '0.8rem'
                          }}
                        >
                          <div style={{ fontWeight: 700, marginBottom: '0.15rem', color: n.is_read ? 'var(--color-text-muted)' : 'var(--color-text)' }}>{n.title}</div>
                          <div style={{ color: 'var(--color-text-muted)', lineHeight: '1.3' }}>{n.message}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textAlign: 'center', padding: '1rem 0' }}>No notifications yet.</div>
                  )}
                </div>
              )}
            </div>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.full_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 700 }}>{user.role}</div>
              </div>
              <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', display: 'flex', gap: '0.5rem', fontSize: '0.85rem' }}>
                <Icons.LogOut /> Log Out
              </button>
            </div>
          ) : (
            <button onClick={() => {
              setAuthError('');
              navigate('/login');
            }} className="btn btn-primary" style={{ padding: '0.5rem 1.25rem' }}>
              Log In
            </button>
          )}
        </div>
      </nav>

      {/* Pages Router Container */}
      <main className="container" style={{ padding: '2rem 0' }}>
        <AppRouter
          currentPage={currentPage}

          movies={movies}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          navigateToMovieDetail={navigateToMovieDetail}
          selectedMovie={selectedMovie}
          showtimes={showtimes}
          user={user}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          navigateToSeatSelection={navigateToSeatSelection}
          movieReviews={movieReviews}
          handlePostReview={handlePostReview}
          reviewRating={reviewRating}
          setReviewRating={setReviewRating}
          reviewComment={reviewComment}
          setReviewComment={setReviewComment}
          selectedShowtime={selectedShowtime}
          selectedSeats={selectedSeats}
          setSelectedSeats={setSelectedSeats}
          selectedFood={selectedFood}
          setSelectedFood={setSelectedFood}
          seats={seats}
          foodItems={foodItems}
          navigateToCheckout={navigateToCheckout}
          checkoutNotes={checkoutNotes}
          setCheckoutNotes={setCheckoutNotes}
          executeBooking={executeBooking}
          onCancel={handleCancelBooking}
          authEmail={authEmail}
          setAuthEmail={setAuthEmail}
          bookingDetails={createdBooking}
          executePayment={processPayment}
          authPassword={authPassword}
          setAuthPassword={setAuthPassword}
          authConfirmPass={authConfirmPass}
          setAuthConfirmPass={setAuthConfirmPass}
          authError={authError}
          setAuthError={setAuthError}
          authSuccess={authSuccess}
          setAuthSuccess={setAuthSuccess}
          executeLogin={executeLogin}
          authFullName={authFullName}
          setAuthFullName={setAuthFullName}
          authPhone={authPhone}
          setAuthPhone={setAuthPhone}
          executeRegister={executeRegister}
          requestForgotPassword={requestForgotPassword}
          otpCode={otpCode}
          setOtpCode={setOtpCode}
          executeVerifyOtp={executeVerifyOtp}
          executeResetPass={executeResetPass}
          ticketSearchCode={ticketSearchCode}
          setTicketSearchCode={setTicketSearchCode}
          validationResult={validationResult}
          validationError={validationError}
          handleTicketValidation={handleTicketValidation}
          posCart={posCart}
          setPosCart={setPosCart}
          posCustomerEmail={posCustomerEmail}
          setPosCustomerEmail={setPosCustomerEmail}
          executePosSale={executePosSale}
          dashboardTab={dashboardTab}
          setDashboardTab={setDashboardTab}
          loadUsers={loadUsers}
          movieForm={movieForm}
          setMovieForm={setMovieForm}
          handleCreateMovie={handleCreateMovie}
          handleUpdateMovieStatus={handleUpdateMovieStatus}
          handleDeleteMovie={handleDeleteMovie}
          allMovies={allMovies}
          showtimeForm={showtimeForm}
          setShowtimeForm={setShowtimeForm}
          handleCreateShowtime={handleCreateShowtime}
          foodForm={foodForm}
          setFoodForm={setFoodForm}
          handleCreateFood={handleCreateFood}
          handleDeleteFood={handleDeleteFood}
          handleUpdateFoodPrice={handleUpdateFoodPrice}
          repStart={repStart}
          setRepStart={setRepStart}
          repEnd={repEnd}
          setRepEnd={setRepEnd}
          loadManagerReports={loadManagerReports}
          revenueReport={revenueReport}
          adminReport={adminReport}
          userList={userList}
          handleUpdateUserRole={handleUpdateUserRole}
          handleUpdateUserStatus={handleUpdateUserStatus}
          showAlert={showAlert}
          showConfirm={showConfirm}
          navigateToPaymentGateway={navigateToPaymentGateway}
        />
      </main>

      {/* Footer Section */}
      <footer className="glass" style={{
        marginTop: 'auto',
        borderTop: '1px solid var(--color-border)',
        padding: '3rem 2rem 1.5rem 2rem',
        background: 'rgba(0,0,0,0.2)',
        fontSize: '0.875rem',
        color: 'var(--color-text-muted)'
      }}>
        <div className="container" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '2.5rem',
          marginBottom: '2rem'
        }}>
          <div>
            <h3 style={{ color: 'var(--color-primary)', fontWeight: 800, letterSpacing: '1px', marginBottom: '1rem', fontSize: '1.2rem' }}>
              ✨ GOLDEN SCREEN
            </h3>
            <p style={{ lineHeight: '1.6', marginBottom: '1rem' }}>
              Experience cinema like never before. High-definition screens, state-of-the-art sound systems, and premium comfort await you at Golden Screen.
            </p>
          </div>
          <div>
            <h4 style={{ color: 'var(--color-text)', fontWeight: 700, marginBottom: '1rem' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <span onClick={() => navigate('/')} style={{ cursor: 'pointer', hover: { color: 'var(--color-primary)' } }}>Now Showing</span>
              <span onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>Coming Soon</span>
              {user && <span onClick={() => navigate('/history')} style={{ cursor: 'pointer' }}>My Bookings</span>}
            </div>
          </div>
          <div>
            <h4 style={{ color: 'var(--color-text)', fontWeight: 700, marginBottom: '1rem' }}>Contact Us</h4>
            <p style={{ marginBottom: '0.5rem' }}>📍 54A Nguyen Chi Thanh, Dong Da, Hanoi</p>
            <p style={{ marginBottom: '0.5rem' }}>📞 Hotline: 1900 1234</p>
            <p>✉️ Support: support@goldenscreen.com</p>
          </div>
        </div>
        <div style={{
          borderTop: '1px solid var(--color-border)',
          paddingTop: '1.5rem',
          textAlign: 'center',
          fontSize: '0.8rem'
        }}>
          &copy; {new Date().getFullYear()} Golden Screen Cinema. All rights reserved.
        </div>
      </footer>

      {/* Global Alert & Confirm Modal Dialog overlay */}
      {modal.show && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div className="glass" style={{
            maxWidth: '480px',
            width: '100%',
            borderRadius: '1.25rem',
            padding: '2rem',
            border: `1px solid ${modal.type === 'error' ? 'rgba(239,68,68,0.4)' : modal.type === 'success' ? 'rgba(16,185,129,0.4)' : 'rgba(245,158,11,0.3)'}`,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
              {modal.type === 'success' ? '✅' : modal.type === 'error' ? '❌' : modal.type === 'confirm' ? '❓' : 'ℹ️'}
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.75rem', color: modal.type === 'error' ? '#ef4444' : modal.type === 'success' ? '#10b981' : 'var(--color-text)' }}>
              {modal.title}
            </h3>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: '1.6', marginBottom: '1.75rem', fontSize: '0.95rem' }}>
              {modal.message}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              {modal.type === 'confirm' ? (
                <>
                  <button 
                    onClick={() => {
                      if (confirmCallback) confirmCallback();
                      closeModal();
                    }}
                    className="btn btn-primary"
                    style={{ padding: '0.6rem 1.75rem', fontSize: '0.9rem', borderRadius: '10px' }}
                  >
                    Confirm
                  </button>
                  <button 
                    onClick={closeModal}
                    className="btn btn-secondary"
                    style={{ padding: '0.6rem 1.75rem', fontSize: '0.9rem', borderRadius: '10px' }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  onClick={closeModal}
                  className="btn btn-primary"
                  style={{ padding: '0.6rem 2.2rem', fontSize: '0.9rem', borderRadius: '10px' }}
                >
                  OK
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
