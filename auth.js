class AuthService {
  // Ключ для хранения пользователей в localStorage
  static _usersKey = 'crypto_users';

  // Вспомогательная функция для получения всех пользователей
  static _getUsers() {
    try {
      const users = localStorage.getItem(this._usersKey);
      return users ? JSON.parse(users) : [];
    } catch (error) {
      return [];
    }
  }

  // Вспомогательная функция для сохранения пользователей
  static _saveUsers(users) {
    localStorage.setItem(this._usersKey, JSON.stringify(users));
  }

  static async login(email, password) {
    // Имитируем асинхронность, как при реальном запросе к API
    await new Promise(res => setTimeout(res, 300));

    const users = this._getUsers();
    // ⚠️ ВАЖНО: В реальном приложении пароли нужно хешировать! Здесь для простоты они сравниваются напрямую.
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      throw new Error('Неверный email или пароль');
    }

    // Удаляем пароль из объекта перед сохранением в сессию
    const { password: _, ...userData } = user;

    localStorage.setItem('currentUser', JSON.stringify(userData));
    localStorage.setItem('authToken', this.generateToken());

    return userData;
  }

  static async register(name, email, password) {
    await new Promise(res => setTimeout(res, 300));

    const users = this._getUsers();
    const existingUser = users.find(u => u.email === email);

    if (existingUser) {
      throw new Error('Пользователь с таким email уже существует');
    }

    const studentId = `IB-2024-${String(users.length + 1).padStart(3, '0')}`;
    const newUser = {
      // Генерируем простой ID для пользователя
      id: `user_${Date.now()}`,
      name,
      email,
      password, // ⚠️ Пароль хранится в открытом виде!
      department: 'Информационная безопасность',
      studentId,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    this._saveUsers(users);

    // Логиним пользователя сразу после регистрации
    return this.login(email, password);
  }

  static logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
  }

  static isAuthenticated() {
    return !!localStorage.getItem('authToken');
  }

  static getCurrentUser() {
    const userData = localStorage.getItem('currentUser');
    return userData ? JSON.parse(userData) : null;
  }

  static async updateUser(userData) {
    await new Promise(res => setTimeout(res, 300));

    const users = this._getUsers();
    const currentUser = this.getCurrentUser();

    if (!currentUser) throw new Error('Пользователь не авторизован');

    const userIndex = users.findIndex(u => u.id === currentUser.id);

    if (userIndex !== -1) {
      // Обновляем данные пользователя в "базе"
      users[userIndex] = { ...users[userIndex], ...userData };
      this._saveUsers(users);
      // Обновляем данные в текущей сессии
      localStorage.setItem('currentUser', JSON.stringify(userData));
    } else {
      throw new Error('Пользователь не найден');
    }
  }

  static generateToken() {
    return btoa(Date.now() + Math.random()).replace(/[^a-zA-Z0-9]/g, '');
  }
}