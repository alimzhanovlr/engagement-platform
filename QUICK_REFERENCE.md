# ⚡ QUICK REFERENCE - Шпаргалка разработчика

## 🎯 БЫСТРЫЕ КОМАНДЫ

### Запуск и управление

```bash
# Быстрый старт
./start.sh

# Полный цикл разработки
docker-compose down && docker-compose up --build

# Просмотр логов
docker-compose logs -f                    # Все логи
docker-compose logs -f backend            # Только backend
docker-compose logs -f frontend           # Только frontend

# Выполнение команд внутри контейнеров
docker-compose exec backend bash          # Shell в backend
docker-compose exec backend pytest        # Запуск тестов
docker-compose exec frontend sh           # Shell в frontend
docker-compose exec frontend npm test     # Тесты frontend

# Очистка
docker-compose down                       # Остановить
docker-compose down -v                    # + удалить volumes
docker-compose down -v --rmi all          # + удалить образы
```

---

## 🤖 БЫСТРЫЕ ПРОМПТЫ ДЛЯ AI

### Для возврата к проекту:

```
Я возвращаюсь к проекту "Платформа анализа вовлеченности".

Прочитай контекст:
- /engagement-platform/PROJECT_CONTEXT.md

Текущая версия: v1.0
Задача: [твоя задача]
```

### Для добавления фичи:

```
Проект: Платформа анализа вовлеченности студентов
Стек: FastAPI + React + MediaPipe + Docker

Задача: Добавь [фича]

Требования:
- Следуй стандартам из PROJECT_CONTEXT.md
- Добавь тесты
- Обнови документацию
- Сохрани обратную совместимость

Файлы для изменения:
- [список файлов]
```

### Для фикса бага:

```
Проект: Engagement Platform

Баг: [описание]

Логи:
[вставь логи из docker-compose logs]

Что пробовал:
- [список попыток]

Помоги исправить.
```

---

## 📂 НАВИГАЦИЯ ПО ПРОЕКТУ

### Важные файлы:

```
Старт:
  START_HERE.md              Начни отсюда
  PROJECT_CONTEXT.md         Полный контекст для AI
  QUICKSTART.md              Быстрый запуск

Backend:
  backend/main.py            Основной код
  backend/requirements.txt   Зависимости

Frontend:
  frontend/src/App.jsx       Routing
  frontend/src/pages/        Страницы
    - HomePage.jsx           Главная
    - RoomPage.jsx           Студент
    - TeacherDashboard.jsx   Преподаватель

Docker:
  docker-compose.yml         Оркестрация
  backend/Dockerfile         Backend образ
  frontend/Dockerfile        Frontend образ
```

### Куда смотреть при ошибках:

```
WebSocket не подключается:
  → backend/main.py (строка ~150)
  → frontend/src/pages/RoomPage.jsx (строка ~50)

AI не работает:
  → backend/main.py (функция analyze_frame)
  
Графики не отображаются:
  → frontend/src/pages/TeacherDashboard.jsx
  
Docker не стартует:
  → docker-compose.yml
  → Логи: docker-compose logs
```

---

## 🎯 ПРИОРИТЕТНЫЕ ЗАДАЧИ

### Must Have (для производства):

```
1. PostgreSQL вместо in-memory хранения
2. WebSocket reconnect
3. Тесты (backend + frontend)
4. Production docker-compose
5. Аутентификация
```

### Should Have (важные фичи):

```
6. Распознавание эмоций
7. Детекция зевания
8. P2P видео (WebRTC)
9. Экспорт в PDF
10. Redis кэширование
```

### Nice to Have (на будущее):

```
11. Мобильное приложение
12. Интеграция с LMS
13. Аудио анализ
14. Запись уроков
15. Dark mode
```

---

## 🔧 ПРОМПТЫ ПО КАТЕГОРИЯМ

### Добавить PostgreSQL:

```
Добавь PostgreSQL в проект (engagement-platform).

Требования:
- Docker сервис в docker-compose.yml
- SQLAlchemy модели (Rooms, Participants, EngagementRecords)
- Alembic миграции
- Async подключение (asyncpg)

Следуй стандартам из PROJECT_CONTEXT.md
```

### Добавить эмоции:

```
Добавь распознавание эмоций через FER библиотеку.

Интеграция:
- В backend/main.py функцию analyze_emotion()
- Обнови engagement score учитывая эмоции
- Добавь визуализацию на Dashboard

Эмоции: happy, sad, neutral, angry, surprise
Группировка: engaged, bored, confused
```

### Оптимизация:

```
Оптимизируй производительность для 50+ студентов.

Задачи:
- Redis кэш для статистики
- Rate limiting для WebSocket
- Async.gather для параллельной обработки
- React.memo для компонентов
- Виртуализация списков
```

### Тестирование:

```
Добавь тесты для платформы.

Backend (pytest):
- Unit: analyze_frame, engagement_calc
- Integration: WebSocket, API endpoints
- Coverage > 80%

Frontend (Vitest):
- Unit: компоненты
- Integration: hooks
- E2E: Playwright
```

---

## 💾 GIT COMMANDS

### Базовый workflow:

```bash
# Создать фичу
git checkout -b feature/emotion-recognition
# Работаем...
git add .
git commit -m "feat(ai): add emotion recognition"
git push origin feature/emotion-recognition

# Баг фикс
git checkout -b bugfix/websocket-reconnect
# Фиксим...
git commit -m "fix(ws): add automatic reconnection"

# Вернуться к стабильной версии
git checkout main
git pull
```

### Commit message шаблоны:

```
feat(backend): add PostgreSQL integration
feat(frontend): implement emotion display
feat(ai): add yawn detection

fix(websocket): resolve connection drops
fix(dashboard): correct engagement calculation

refactor(backend): split services into modules
refactor(frontend): extract custom hooks

docs(readme): update installation steps
docs(api): add OpenAPI schema

test(backend): add unit tests for analysis
test(frontend): add component tests

chore(docker): update base images
chore(deps): bump react to 18.3.0
```

---

## 🐛 TROUBLESHOOTING

### Backend не стартует:

```bash
# 1. Проверь логи
docker-compose logs backend

# 2. Проверь порт
lsof -i :8000  # Mac/Linux
netstat -ano | findstr :8000  # Windows

# 3. Пересобери
docker-compose down
docker-compose build --no-cache backend
docker-compose up backend
```

### Frontend ошибки:

```bash
# 1. Очисти node_modules
docker-compose down
docker-compose build --no-cache frontend

# 2. Проверь package.json
docker-compose exec frontend npm ls

# 3. Обнови зависимости
docker-compose exec frontend npm update
```

### WebSocket проблемы:

```bash
# Проверь что backend работает
curl http://localhost:8000/

# Проверь WebSocket (в браузере):
const ws = new WebSocket('ws://localhost:8000/ws/test/test')
ws.onopen = () => console.log('Connected')
ws.onerror = (e) => console.error('Error:', e)
```

### Docker problems:

```bash
# Полная очистка
docker-compose down -v
docker system prune -a --volumes
# Затем пересоздай
docker-compose up --build
```

---

## 📊 МОНИТОРИНГ И МЕТРИКИ

### Что проверять в production:

```yaml
Performance:
  - Время отклика API: < 200ms
  - WebSocket latency: < 100ms
  - Frame processing: < 500ms
  - Memory usage: < 2GB per container

Accuracy:
  - Face detection: > 95%
  - Gaze tracking: > 85%
  - Engagement score: корреляция с реальностью

Reliability:
  - Uptime: > 99%
  - WebSocket reconnects: < 5% sessions
  - Error rate: < 1%
```

### Команды для мониторинга:

```bash
# CPU и Memory
docker stats

# Логи ошибок
docker-compose logs backend | grep ERROR
docker-compose logs frontend | grep ERROR

# Количество подключений
docker-compose exec backend netstat -an | grep :8000

# Размер контейнеров
docker images | grep engagement
```

---

## 🔐 SECURITY CHECKLIST

```yaml
Перед деплоем:
  - [ ] .env не в git
  - [ ] Секреты в environment variables
  - [ ] CORS правильно настроен
  - [ ] Rate limiting включен
  - [ ] Input validation везде
  - [ ] SQL injection защита (ORM)
  - [ ] XSS защита (React escaping)
  - [ ] HTTPS в продакшене
  - [ ] Secure cookies
  - [ ] JWT с коротким TTL
```

---

## 🎨 CODE SNIPPETS

### Новый WebSocket endpoint:

```python
# backend/main.py
@app.websocket("/ws/custom/{param}")
async def custom_endpoint(websocket: WebSocket, param: str):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_json()
            # Обработка
            await websocket.send_json({"result": "ok"})
    except WebSocketDisconnect:
        # Cleanup
        pass
```

### Новая страница React:

```jsx
// frontend/src/pages/NewPage.jsx
import React from 'react'

function NewPage() {
  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <h1 className="text-3xl font-bold text-white">
        New Page
      </h1>
    </div>
  )
}

export default NewPage

// Добавь в App.jsx:
import NewPage from './pages/NewPage'

<Route path="/new" element={<NewPage />} />
```

### Новый API endpoint:

```python
# backend/main.py
from pydantic import BaseModel

class CustomRequest(BaseModel):
    param: str
    value: int

@app.post("/api/custom")
async def custom_endpoint(request: CustomRequest):
    # Валидация автоматическая через Pydantic
    result = process(request.param, request.value)
    return {"result": result}
```

### Custom React hook:

```jsx
// frontend/src/hooks/useCustom.js
import { useState, useEffect } from 'react'

export function useCustom(param) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/custom/${param}`)
      .then(r => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [param])

  return { data, loading }
}
```

---

## 📞 ПОЛУЧЕНИЕ ПОМОЩИ ОТ AI

### Шаблон для эффективного запроса:

```
КОНТЕКСТ:
Проект: Engagement Platform v1.0
Стек: [технологии]
Файл: [путь к файлу]

ПРОБЛЕМА:
[Четкое описание]

ОЖИДАЕМОЕ ПОВЕДЕНИЕ:
[Что должно быть]

ТЕКУЩЕЕ ПОВЕДЕНИЕ:
[Что происходит]

ЛОГИ/ОШИБКИ:
[Вставить логи]

ЧТО ПРОБОВАЛ:
1. [попытка 1]
2. [попытка 2]

ВОПРОС:
[Конкретный вопрос]
```

### Примеры хороших промптов:

```
✅ ХОРОШО:
"В backend/main.py функция analyze_frame не детектирует лица 
при плохом освещении. Нужно добавить предобработку изображения 
(увеличение яркости/контраста). Используй OpenCV, сохрани 
существующую логику."

❌ ПЛОХО:
"Не работает детекция лиц, почини"
```

---

## 🎓 LEARNING RESOURCES

### Для углубления знаний:

```
Backend:
- FastAPI tutorial: https://fastapi.tiangolo.com/tutorial/
- Async Python: https://realpython.com/async-io-python/
- SQLAlchemy ORM: https://docs.sqlalchemy.org/tutorial/

Frontend:
- React docs: https://react.dev/learn
- WebSocket API: https://developer.mozilla.org/en-US/docs/Web/API/WebSocket
- Tailwind CSS: https://tailwindcss.com/docs

AI/CV:
- MediaPipe guide: https://google.github.io/mediapipe/getting_started/python
- OpenCV tutorial: https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html
- Face Recognition: https://github.com/ageitgey/face_recognition
```

---

**Сохрани этот файл рядом с проектом для быстрого доступа!**

Last updated: 2024
