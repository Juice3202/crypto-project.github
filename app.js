class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Something went wrong</h1>
            <p className="text-gray-600 mb-4">We're sorry, but something unexpected happened.</p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-black"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  try {
    const [currentView, setCurrentView] = React.useState('dashboard');
    const [isAuthenticated, setIsAuthenticated] = React.useState(() => {
      return AuthService.isAuthenticated();
    });
    const [user, setUser] = React.useState(() => {
      return AuthService.getCurrentUser();
    });
    const [theme, setTheme] = React.useState(() => {
      return localStorage.getItem('theme') || 'light';
    });

    React.useEffect(() => {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
      setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
    };

    const handleLogin = (userData) => {
      setUser(userData);
      setIsAuthenticated(true);
    };

    const handleLogout = () => {
      AuthService.logout();
      setUser(null);
      setIsAuthenticated(false);
    };

    const handleUserUpdate = async (userData) => {
      try {
        const updatedUser = await AuthService.updateUser(userData);
        setUser(updatedUser);
        return updatedUser;
      } catch (error) {
        console.error('Error updating user:', error);
        throw error;
      }
    };

    if (!isAuthenticated) {
      return <Auth onLogin={handleLogin} theme={theme} onToggleTheme={toggleTheme} />;
    }

    return (
      <div className="min-h-screen bg-[var(--bg-secondary)]" data-name="app" data-file="app.js">
        <Header user={user} theme={theme} onToggleTheme={toggleTheme} onLogout={handleLogout} />
        
        <div className="flex">
          <Sidebar currentView={currentView} onViewChange={setCurrentView} />
          
          <main className="flex-1 p-6">
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'encryption' && <EncryptionPanel />}
            {currentView === 'file-encryption' && <FileEncryption />}
            {currentView === 'digital-signatures' && <DigitalSignatures />}
            {currentView === 'comparison' && <AlgorithmComparison />}
            {currentView === 'web-implementation' && <WebImplementation />}
            {currentView === 'crypto-info' && <CryptoInfo />}
            {currentView === 'history' && <HistoryPanel />}
            {currentView === 'profile' && <UserProfile user={user} onUserUpdate={handleUserUpdate} />}
          </main>
        </div>
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);