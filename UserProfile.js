function UserProfile({ user, onUserUpdate }) {
  try {
    const [isEditing, setIsEditing] = React.useState(false);
    const [formData, setFormData] = React.useState({
      name: user.name || '',
      email: user.email || '',
      department: user.department || 'Информационная безопасность',
      studentGroup: user.studentGroup || `ИБ-2024-${String(Math.floor(Math.random() * 9) + 1)}`
    });
    const [securitySettings, setSecuritySettings] = React.useState({
      twoFactor: true,
      loginNotifications: false,
      autoLogout: true
    });

    // Update form data when user prop changes
    React.useEffect(() => {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        department: user.department || 'Информационная безопасность',
        studentGroup: user.studentGroup || `ИБ-2024-${String(Math.floor(Math.random() * 9) + 1)}`
      });
    }, [user]);

    const handleSave = async () => {
      try {
        await onUserUpdate(formData);
        setIsEditing(false);
      } catch (error) {
        console.error('Error updating profile:', error);
        // You could add a toast notification here
        alert('Ошибка обновления профиля: ' + error.message);
      }
    };

    const handleCancel = () => {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        department: user.department || 'Информационная безопасность',
        studentGroup: user.studentGroup || `ИБ-2024-${String(Math.floor(Math.random() * 9) + 1)}`
      });
      setIsEditing(false);
    };

    return (
      <div className="space-y-8 max-w-7xl mx-auto" data-name="user-profile" data-file="components/UserProfile.js">
        <div className="section-header">
          <h2 className="section-title">Личный кабинет</h2>
          <p className="section-subtitle">
            Управление профилем пользователя и настройками системы безопасности
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-[var(--primary-color)] to-[var(--accent-color)] rounded-2xl flex items-center justify-center">
                    <div className="icon-user text-2xl text-white"></div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)]">Профиль пользователя</h3>
                    <p className="text-sm text-[var(--text-secondary)]">Основная информация о пользователе</p>
                  </div>
                </div>
                {!isEditing ? (
                  <button onClick={() => setIsEditing(true)} className="btn-primary">
                    <div className="icon-edit text-lg mr-2"></div>
                    Редактировать
                  </button>
                ) : (
                  <div className="flex space-x-3">
                    <button onClick={handleSave} className="btn-primary">
                      <div className="icon-check text-lg mr-2"></div>
                      Сохранить
                    </button>
                    <button onClick={handleCancel} className="btn-secondary">
                      <div className="icon-x text-lg mr-2"></div>
                      Отмена
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">Полное имя</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="input-field"
                        placeholder="Введите ваше имя"
                      />
                    ) : (
                      <div className="p-3 bg-[var(--bg-tertiary)] rounded-xl">
                        <p className="font-medium text-[var(--text-primary)]">{formData.name}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">Email адрес</label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="input-field"
                        placeholder="Введите email"
                      />
                    ) : (
                      <div className="p-3 bg-[var(--bg-tertiary)] rounded-xl">
                        <p className="font-medium text-[var(--text-primary)]">{formData.email}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">Факультет</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      className="input-field"
                      placeholder="Введите факультет"
                    />
                  ) : (
                    <div className="p-3 bg-[var(--bg-tertiary)] rounded-xl">
                      <p className="font-medium text-[var(--text-primary)]">{formData.department}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">Группа студента</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.studentGroup}
                      onChange={(e) => setFormData({...formData, studentGroup: e.target.value})}
                      className="input-field"
                      placeholder="Введите группу"
                    />
                  ) : (
                    <div className="p-3 bg-[var(--bg-tertiary)] rounded-xl">
                      <p className="font-medium text-[var(--text-primary)]">{formData.studentGroup}</p>
                    </div>
                  )}
                </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card-compact">
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">Статистика активности</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-xl">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Операций шифрования</span>
                  <span className="text-lg font-bold text-[var(--primary-color)]">12</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-xl">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Последний вход</span>
                  <span className="text-sm text-[var(--text-secondary)]">Сегодня</span>
                </div>
              </div>
            </div>

            <div className="card-compact">
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">Настройки безопасности</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Двухфакторная аутентификация</span>
                  <button
                    onClick={() => setSecuritySettings(prev => ({...prev, twoFactor: !prev.twoFactor}))}
                    className={`w-10 h-6 rounded-full relative transition-colors ${
                      securitySettings.twoFactor ? 'bg-[var(--accent-color)]' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      securitySettings.twoFactor ? 'right-1' : 'left-1'
                    }`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Уведомления о входе</span>
                  <button
                    onClick={() => setSecuritySettings(prev => ({...prev, loginNotifications: !prev.loginNotifications}))}
                    className={`w-10 h-6 rounded-full relative transition-colors ${
                      securitySettings.loginNotifications ? 'bg-[var(--accent-color)]' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      securitySettings.loginNotifications ? 'right-1' : 'left-1'
                    }`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Автоматический выход</span>
                  <button
                    onClick={() => setSecuritySettings(prev => ({...prev, autoLogout: !prev.autoLogout}))}
                    className={`w-10 h-6 rounded-full relative transition-colors ${
                      securitySettings.autoLogout ? 'bg-[var(--accent-color)]' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      securitySettings.autoLogout ? 'right-1' : 'left-1'
                    }`}></div>
                  </button>
                </div>
              </div>
            </div>

            <div className="card-compact">
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">Дополнительная информация</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Дата регистрации</span>
                  <span className="text-sm text-[var(--text-secondary)]">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : 'Декабрь 2024'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Уровень доступа</span>
                  <span className="text-sm font-semibold text-[var(--accent-color)]">Студент</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-primary)]">Статус аккаунта</span>
                  <span className="text-sm font-semibold text-green-600">Активен</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('UserProfile component error:', error);
    return null;
  }
}
