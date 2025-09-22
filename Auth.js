function Auth({ onLogin, theme, onToggleTheme }) {
  try {
    const [isLogin, setIsLogin] = React.useState(true);
    const [formData, setFormData] = React.useState({
      email: '',
      password: '',
      name: '',
      confirmPassword: ''
    });
    const [error, setError] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();
      setError('');
      setIsLoading(true);

      try {
        if (isLogin) {
          const user = await AuthService.login(formData.email, formData.password);
          onLogin(user);
        } else {
          if (formData.password !== formData.confirmPassword) {
            throw new Error('Пароли не совпадают');
          }
          const user = await AuthService.register(formData.name, formData.email, formData.password);
          onLogin(user);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    const handleInputChange = (e) => {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      });
    };

    return (
      <div className="min-h-screen bg-[var(--bg-secondary)] flex items-center justify-center p-6" data-name="auth" data-file="components/Auth.js">
        <div className="w-full max-w-md">
          <div className="card">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-[var(--primary-color)] to-[var(--accent-color)] rounded-2xl flex items-center justify-center mx-auto mb-6">
                <div className="icon-shield text-3xl text-white"></div>
              </div>
              <h1 className="text-2xl font-bold gradient-text mb-2">CryptoSecure</h1>
              <p className="text-[var(--text-secondary)]">
                {isLogin ? 'Войдите в систему' : 'Создайте аккаунт'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                    Полное имя
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Введите ваше имя"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Email адрес
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Введите email"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                  Пароль
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Введите пароль"
                  required
                />
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
                    Подтвердите пароль
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Повторите пароль"
                    required
                  />
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-100 border border-red-300 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full"
              >
                {isLoading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-[var(--primary-color)] hover:underline"
              >
                {isLogin ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войдите'}
              </button>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Auth component error:', error);
    return null;
  }
}