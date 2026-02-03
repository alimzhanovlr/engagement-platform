# 🎯 БИБЛИОТЕКА ПРОМПТОВ

Готовые промпты для типичных задач разработки. Копируй и адаптируй под свою задачу.

---

## 📋 ОБЩИЙ ШАБЛОН

```
ПРОЕКТ: Платформа анализа вовлеченности студентов
ВЕРСИЯ: 1.0
СТЕК: FastAPI (backend) + React (frontend) + MediaPipe (AI) + Docker

КОНТЕКСТ:
Прочитай: /engagement-platform/PROJECT_CONTEXT.md

ЗАДАЧА:
[Четкое описание задачи]

ТРЕБОВАНИЯ:
1. [Требование 1]
2. [Требование 2]
3. Следуй стандартам кодирования из PROJECT_CONTEXT.md
4. Добавь тесты
5. Обнови документацию

ФАЙЛЫ ДЛЯ ИЗМЕНЕНИЯ:
- [путь/к/файлу1]
- [путь/к/файлу2]

ОЖИДАЕМЫЙ РЕЗУЛЬТАТ:
[Что должно получиться]
```

---

## 🗄️ БАЗА ДАННЫХ

### PostgreSQL - Полная интеграция

```
ПРОЕКТ: Engagement Platform v1.0
КОНТЕКСТ: /engagement-platform/PROJECT_CONTEXT.md

ЗАДАЧА: Добавь PostgreSQL для хранения данных вместо in-memory.

ТРЕБОВАНИЯ:
1. Docker сервис PostgreSQL в docker-compose.yml
2. SQLAlchemy async модели:
   - Room (id UUID, created_at, is_active, teacher_id)
   - Participant (id UUID, room_id FK, name, role, joined_at, left_at)
   - EngagementRecord (id, participant_id FK, timestamp, engagement_score, 
     face_detected, head_pose, stats JSONB)
3. Alembic миграции (init db)
4. Database.py с async connection pool
5. Обнови backend/main.py:
   - Сохраняй все данные в БД (не в dict)
   - Эндпоинты для истории
6. Environment variables для DB credentials

НОВЫЕ ФАЙЛЫ:
- backend/database.py
- backend/models.py
- backend/alembic.ini
- backend/alembic/versions/001_initial.py

ИЗМЕНЕНИЯ:
- backend/main.py (используй models)
- backend/requirements.txt (sqlalchemy, asyncpg, alembic)
- docker-compose.yml (postgres service)
- .env (DB credentials)

СТАНДАРТЫ: Следуй PROJECT_CONTEXT.md → "Стандарты кодирования Python"

ТЕСТЫ: Добавь pytest тесты для models и database queries.
```

### Только миграции (уже есть БД)

```
КОНТЕКСТ: У меня есть SQLAlchemy модели. Нужны Alembic миграции.

ЗАДАЧА: Настрой Alembic и создай первую миграцию.

ТРЕБОВАНИЯ:
1. Инициализируй alembic
2. Настрой alembic.ini для async
3. Создай auto-миграцию из существующих моделей
4. Добавь скрипт для применения миграций

КОМАНДЫ:
alembic init alembic
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head

ФАЙЛЫ:
- backend/alembic.ini
- backend/alembic/env.py (настрой async)
- backend/alembic/versions/
```

---

## 🤖 ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ

### Распознавание эмоций - FER

```
ПРОЕКТ: Engagement Platform
КОНТЕКСТ: /engagement-platform/PROJECT_CONTEXT.md

ЗАДАЧА: Добавь распознавание эмоций через библиотеку FER.

ТРЕБОВАНИЯ:
1. Установи FER: pip install fer
2. В backend/main.py добавь функцию analyze_emotion(frame):
   - Детектируй эмоции: happy, sad, angry, surprise, fear, disgust, neutral
   - Группируй для образования:
     * Engaged: happy, surprise
     * Bored: sad, neutral-low-energy
     * Confused: angry, fear, disgust
3. Обнови engagement_score:
   - Engaged: +5 баллов
   - Confused: -5 баллов
   - Bored: -10 баллов
4. Frontend RoomPage:
   - Показывай текущую эмоцию (emoji + текст)
   - Цветовая индикация
5. Frontend TeacherDashboard:
   - График эмоций по времени (stacked area chart)
   - Процент времени в каждой эмоции

МОДЕЛЬ: Используй легковесную модель FER (не heavy model).

ПРОИЗВОДИТЕЛЬНОСТЬ: 
- Анализируй эмоции не чаще 1 раз в 3 секунды
- Используй тот же кадр что и для face detection

ФАЙЛЫ:
- backend/main.py (функция analyze_emotion)
- backend/requirements.txt (fer)
- frontend/src/pages/RoomPage.jsx (показать эмоцию)
- frontend/src/pages/TeacherDashboard.jsx (график)

ТЕСТЫ: Добавь unit тест с mock изображением.

СТАНДАРТЫ: PROJECT_CONTEXT.md
```

### Детекция зевания

```
КОНТЕКСТ: У меня есть MediaPipe Face Mesh с 468 точками.

ЗАДАЧА: Детектируй зевание как признак усталости.

АЛГОРИТМ:
1. Рассчитай Mouth Aspect Ratio (MAR):
   - Верхняя губа: landmark[13]
   - Нижняя губа: landmark[14]
   - Левый угол рта: landmark[61]
   - Правый угол: landmark[291]
   
   MAR = vertical_distance / horizontal_distance
   
2. Зевание если MAR > 0.6 на протяжении 1-2 секунд

3. При зевании:
   - Engagement score -10
   - Счетчик зеваний +1
   - Алерт если > 3 зеваний за 5 минут

РЕАЛИЗАЦИЯ:
- backend/main.py (функция detect_yawn)
- Добавь yawn_count в participant_stats
- Dashboard: показывай счетчик зеваний

ВИЗУАЛИЗАЦИЯ:
- TeacherDashboard: бейдж "💤 3" если зевал
- Алерт в секции "Требуют внимания"

ФАЙЛЫ:
- backend/main.py
- frontend/src/pages/TeacherDashboard.jsx
```

### Улучшение точности взгляда

```
ЗАДАЧА: Улучши точность определения направления взгляда.

ТЕКУЩЕЕ РЕШЕНИЕ: Простое сравнение координат носа и глаз.
ПРОБЛЕМА: Низкая точность (~75%), много ложных срабатываний.

НОВОЕ РЕШЕНИЕ:
1. Используй MediaPipe Iris Tracking для более точной детекции
2. Рассчитывай Eye Aspect Ratio (EAR) для каждого глаза
3. Учитывай положение зрачка относительно глаза
4. Добавь калибровку (попросить посмотреть в центр при старте)

АЛГОРИТМ:
# Левый глаз landmarks: 33, 133, 160, 144, 153, 154, 155, 157
# Правый глаз: 362, 263, 387, 373, 380, 381, 382, 384

def calculate_gaze_direction(landmarks):
    # 1. Найди центр зрачка
    # 2. Найди границы глаза
    # 3. Рассчитай относительную позицию
    # 4. Threshold для "смотрит на экран"
    return looking_at_screen, confidence

ЦЕЛЕВАЯ ТОЧНОСТЬ: >90%

ФАЙЛЫ:
- backend/main.py (функция calculate_gaze)
- Добавь calibration флаг
```

---

## 🎥 WEBRTC И ВИДЕО

### WebRTC P2P - Полная реализация

```
ПРОЕКТ: Engagement Platform
ЗАДАЧА: Реализуй peer-to-peer видео через WebRTC.

ТЕКУЩЕЕ: Только локальное видео (getUserMedia), нет передачи.

ТРЕБОВАНИЯ:
1. Backend как signaling server:
   - Обрабатывай SDP offers/answers
   - Пересылай ICE candidates
   - Храни список peer connections

2. Frontend WebRTC logic:
   - Создавай RTCPeerConnection для каждого участника
   - Обменивайся SDP через WebSocket
   - Обрабатывай ICE candidates
   - Отображай remote streams

3. Configuration:
   - STUN: stun:stun.l.google.com:19302
   - TURN (опционально для firewall)

4. UI:
   - TeacherDashboard: сетка видео всех студентов
   - RoomPage: видео преподавателя

НОВЫЕ ФАЙЛЫ:
- frontend/src/hooks/useWebRTC.js
- frontend/src/utils/webrtc-utils.js
- frontend/src/components/VideoGrid.jsx

ИЗМЕНЕНИЯ:
- backend/main.py (signaling logic)
- frontend/src/pages/RoomPage.jsx
- frontend/src/pages/TeacherDashboard.jsx

ОБРАБОТКА ОШИБОК:
- Нет доступа к камере
- Обрыв соединения
- ICE connection failed
- STUN server недоступен

ПРИМЕР useWebRTC:
const { 
  localStream, 
  remoteStreams, 
  createOffer, 
  addAnswer, 
  addIceCandidate 
} = useWebRTC(ws)

СТАНДАРТЫ: PROJECT_CONTEXT.md
```

### Простой экран sharing

```
ЗАДАЧА: Добавь демонстрацию экрана для преподавателя.

ТРЕБОВАНИЯ:
1. Кнопка "Share Screen" на TeacherDashboard
2. getDisplayMedia() API
3. Переключение между камерой и экраном
4. Студенты видят shared screen

РЕАЛИЗАЦИЯ:
const shareScreen = async () => {
  const screenStream = await navigator.mediaDevices.getDisplayMedia({
    video: true
  })
  // Заменить video track в peer connection
}

ФАЙЛЫ:
- frontend/src/pages/TeacherDashboard.jsx
- frontend/src/hooks/useScreenShare.js
```

---

## 🧪 ТЕСТИРОВАНИЕ

### Backend тесты - Полный набор

```
ЗАДАЧА: Добавь comprehensive тестирование для backend.

ТРЕБОВАНИЯ:
1. Pytest setup:
   - conftest.py с fixtures
   - Test database (SQLite in-memory)
   - Mock MediaPipe

2. Unit tests:
   - test_analysis.py:
     * test_analyze_frame_with_face()
     * test_analyze_frame_without_face()
     * test_calculate_engagement_score()
     * test_detect_head_pose()
   
   - test_engagement.py:
     * test_engagement_calculation()
     * test_presence_rate()
     * test_attention_rate()

3. Integration tests:
   - test_websocket.py:
     * test_connect_and_join()
     * test_send_frame()
     * test_receive_engagement_update()
   
   - test_api.py:
     * test_create_room()
     * test_get_room_stats()

4. Fixtures:
   - Mock frames (with/without faces)
   - Test rooms
   - Test participants

СТРУКТУРА:
backend/tests/
├── conftest.py
├── test_analysis.py
├── test_engagement.py
├── test_websocket.py
├── test_api.py
└── fixtures/
    ├── test_frames/
    │   ├── with_face.jpg
    │   └── without_face.jpg
    └── __init__.py

COVERAGE: Минимум 80%

КОМАНДЫ:
pytest
pytest --cov=./ --cov-report=html

ФАЙЛЫ:
- backend/tests/ (новая директория)
- backend/requirements.txt (pytest, pytest-asyncio, pytest-cov)
```

### Frontend тесты

```
ЗАДАЧА: Добавь тесты для React компонентов.

ТРЕБОВАНИЯ:
1. Vitest + React Testing Library

2. Component tests:
   - HomePage.test.jsx
   - RoomPage.test.jsx
   - TeacherDashboard.test.jsx

3. Hook tests:
   - useWebSocket.test.js

4. Integration tests:
   - Создание комнаты
   - Присоединение
   - WebSocket flow

ПРИМЕР:
import { render, screen } from '@testing-library/react'
import HomePage from '../pages/HomePage'

test('renders create room button', () => {
  render(<HomePage />)
  expect(screen.getByText('Создать новую комнату')).toBeInTheDocument()
})

ФАЙЛЫ:
- frontend/src/__tests__/
- frontend/vitest.config.js
- frontend/package.json (vitest, @testing-library/react)
```

---

## 🚀 ДЕПЛОЙ И PRODUCTION

### Production Docker Compose

```
ЗАДАЧА: Создай production-ready docker-compose.

ТРЕБОВАНИЯ:
1. Новый файл: docker-compose.prod.yml

2. Сервисы:
   - nginx (reverse proxy)
   - backend (multiple replicas)
   - frontend (static build)
   - postgres
   - redis (cache)
   - prometheus (metrics)
   - grafana (visualization)

3. Volumes для persistence:
   - postgres data
   - redis data
   - logs

4. Networks:
   - frontend (nginx <-> backend)
   - backend (backend <-> db, redis)

5. Secrets через environment files

6. Health checks для всех сервисов

7. Restart policies

ФАЙЛЫ:
- docker-compose.prod.yml
- nginx/nginx.conf
- .env.production

NGINX CONFIG:
- SSL termination
- WebSocket proxy_pass
- Load balancing для backend
- Static файлы frontend
- Gzip compression
```

### CI/CD Pipeline

```
ЗАДАЧА: Настрой GitHub Actions для CI/CD.

PIPELINE:
1. On push to main:
   - Lint (black, mypy, eslint)
   - Test (backend + frontend)
   - Build Docker images
   - Push to registry

2. On tag (v*):
   - Deploy to staging
   - Run E2E tests
   - Deploy to production (manual approve)

3. Nightly:
   - Security scan
   - Dependency updates

ФАЙЛЫ:
- .github/workflows/ci.yml
- .github/workflows/deploy.yml
- .github/workflows/security.yml

ПРИМЕР ci.yml:
name: CI
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: docker-compose -f docker-compose.test.yml up --abort-on-container-exit
```

---

## 📊 АНАЛИТИКА И ОТЧЕТЫ

### Экспорт в PDF

```
ЗАДАЧА: Добавь экспорт отчета урока в PDF.

ТРЕБОВАНИЯ:
1. Backend (ReportLab или WeasyPrint):
   - Функция generate_report(room_id)
   - Включает:
     * Общая информация (дата, время, длительность)
     * Список участников
     * Средняя вовлеченность класса
     * Графики (сохраненные как PNG)
     * Детальная статистика по каждому студенту
     * Моменты низкой вовлеченности
     * Рекомендации

2. Frontend:
   - Кнопка "Скачать отчет" на TeacherDashboard
   - Loading state при генерации
   - Download через blob

ENDPOINT:
GET /rooms/{room_id}/report/pdf
Response: application/pdf

ФАЙЛЫ:
- backend/report_generator.py (новый)
- backend/main.py (endpoint)
- backend/requirements.txt (reportlab)
- frontend/src/pages/TeacherDashboard.jsx

ПРИМЕР:
const downloadReport = async () => {
  const response = await fetch(`/api/rooms/${roomId}/report/pdf`)
  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `report_${roomId}.pdf`
  a.click()
}
```

### Dashboard Analytics

```
ЗАДАЧА: Улучши аналитику на dashboard.

НОВЫЕ ФИЧИ:
1. Фильтры:
   - По уровню вовлеченности (высокая/средняя/низкая)
   - По времени (последние 5/10/15/30 минут)
   - По эмоциям (если реализованы)

2. Дополнительные графики:
   - Heatmap активности по времени
   - Distribution chart вовлеченности
   - Comparison view (текущий vs прошлые уроки)

3. Quick stats:
   - Средняя длительность внимания
   - Количество отвлечений
   - Самый/наименее вовлеченный период

4. Экспорт данных:
   - JSON
   - CSV
   - Excel

КОМПОНЕНТЫ:
- frontend/src/components/EngagementFilters.jsx
- frontend/src/components/AdvancedCharts.jsx
- frontend/src/utils/data-export.js

ФАЙЛЫ:
- frontend/src/pages/TeacherDashboard.jsx (обнови)
```

---

## 🔧 РЕФАКТОРИНГ И УЛУЧШЕНИЯ

### Backend - Модульная архитектура

```
ЗАДАЧА: Раздели backend/main.py (500+ строк) на модули.

НОВАЯ СТРУКТУРА:
backend/
├── main.py              # FastAPI app, routes только
├── config.py            # Settings (Pydantic BaseSettings)
├── models.py            # SQLAlchemy models
├── schemas.py           # Pydantic schemas (request/response)
├── database.py          # DB connection
├── dependencies.py      # FastAPI dependencies
├── services/
│   ├── __init__.py
│   ├── room_service.py       # CRUD для комнат
│   ├── analysis_service.py   # AI анализ логика
│   └── websocket_service.py  # WebSocket handling
├── utils/
│   ├── __init__.py
│   ├── mediapipe_utils.py    # MediaPipe helpers
│   └── engagement_calc.py    # Расчет метрик
└── tests/

ПРИНЦИПЫ:
- Dependency Injection
- Single Responsibility
- Сервисы независимые
- Легко тестируемые

ПРИМЕР main.py после рефакторинга:
from fastapi import FastAPI, Depends
from services.room_service import RoomService
from dependencies import get_room_service

app = FastAPI()

@app.post("/rooms/create")
async def create_room(
    service: RoomService = Depends(get_room_service)
):
    return await service.create_room()

СТАНДАРТЫ: PROJECT_CONTEXT.md
ТЕСТЫ: Обнови после рефакторинга
```

### Frontend - TypeScript миграция

```
ЗАДАЧА: Мигрируй frontend на TypeScript.

ПЛАН:
1. Rename .jsx → .tsx, .js → .ts
2. Добавь tsconfig.json
3. Типизируй:
   - Props компонентов
   - WebSocket messages
   - API responses
   - State и contexts

ПРИОРИТЕТ:
1. Сначала: utils, hooks
2. Потом: components
3. Последнее: pages

ПРИМЕР:
// Before
function ParticipantCard({ participant }) {
  return <div>{participant.name}</div>
}

// After
interface Participant {
  id: string
  name: string
  role: 'student' | 'teacher'
  engagement: number
}

interface ParticipantCardProps {
  participant: Participant
  onUpdate?: (id: string) => void
}

function ParticipantCard({ participant, onUpdate }: ParticipantCardProps) {
  return <div>{participant.name}</div>
}

ФАЙЛЫ:
- tsconfig.json
- frontend/src/**/*.tsx
- frontend/src/types/ (новая директория)
```

---

## 🔐 БЕЗОПАСНОСТЬ

### Аутентификация JWT

```
ЗАДАЧА: Добавь JWT authentication.

ТРЕБОВАНИЯ:
1. Backend:
   - User model (id, email, password_hash, role)
   - POST /auth/register
   - POST /auth/login (возвращает access + refresh tokens)
   - POST /auth/refresh
   - Middleware для проверки токена
   - Только owner комнаты видит dashboard

2. Security:
   - Bcrypt для паролей
   - Short-lived access tokens (15 min)
   - Long-lived refresh tokens (7 days)
   - Token в httpOnly cookies или Authorization header

3. Frontend:
   - LoginPage, RegisterPage
   - AuthContext
   - Автоматический refresh при 401
   - Redirect при unauthorized

4. WebSocket:
   - Передача токена в query params или headers
   - Валидация при подключении

ФАЙЛЫ:
- backend/auth.py (новый)
- backend/middleware.py (новый)
- backend/models.py (User model)
- frontend/src/pages/LoginPage.jsx
- frontend/src/pages/RegisterPage.jsx
- frontend/src/contexts/AuthContext.jsx

БИБЛИОТЕКИ:
- PyJWT, passlib, bcrypt

СТАНДАРТЫ: PROJECT_CONTEXT.md
```

---

## 💡 ИСПОЛЬЗОВАНИЕ

### Как использовать эти промпты:

1. **Выбери нужный промпт** из категории
2. **Скопируй текст**
3. **Адаптируй** под свою конкретную задачу
4. **Отправь AI-ассистенту**
5. **Проверь результат**
6. **Обнови PROGRESS.md**

### Комбинирование промптов:

Можно объединять несколько промптов:
```
Выполни две задачи последовательно:

ЗАДАЧА 1: [PostgreSQL промпт]
ЗАДАЧА 2: [Тесты промпт]

После каждой задачи покажи что сделано.
```

### Модификация промптов:

Добавляй свои требования:
```
[Базовый промпт]

ДОПОЛНИТЕЛЬНО:
- Используй конкретную библиотеку X
- Добавь feature Y
- Сделай в стиле Z
```

---

**Сохрани этот файл для быстрого доступа к готовым промптам!**

Последнее обновление: 2024
