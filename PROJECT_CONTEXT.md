# 🤖 AI DEVELOPMENT GUIDE - ПЛАТФОРМА АНАЛИЗА ВОВЛЕЧЕННОСТИ

Этот документ содержит все необходимые промпты, инструкции и контекст для продолжения работы над проектом с AI-ассистентом.

---

## 📋 ТЕКУЩЕЕ СОСТОЯНИЕ ПРОЕКТА (v1.0)

### ✅ Что уже реализовано:

**Backend (FastAPI + Python):**
- ✅ WebSocket сервер для real-time коммуникации
- ✅ REST API для управления комнатами
- ✅ AI-анализ видео через MediaPipe (Face Detection + Face Mesh)
- ✅ Расчет engagement score (0-100%)
- ✅ Отслеживание направления взгляда
- ✅ Определение позы головы (forward/left/right/up/down)
- ✅ Агрегированная статистика (presence_rate, attention_rate)
- ✅ Хранение истории вовлеченности (в памяти)

**Frontend (React):**
- ✅ Главная страница (создание/присоединение к комнате)
- ✅ Страница студента с видео и индикаторами
- ✅ Dashboard преподавателя с графиками
- ✅ WebRTC для видео (локальное, без P2P пока)
- ✅ Визуализация данных (Recharts)
- ✅ Real-time обновления через WebSocket
- ✅ Responsive дизайн (Tailwind CSS)

**DevOps:**
- ✅ Docker контейнеризация
- ✅ Docker Compose оркестрация
- ✅ Готовые скрипты запуска

**Документация:**
- ✅ README.md - общая документация
- ✅ TECHNICAL_DOCS.md - техническая документация для диплома
- ✅ DEMO_SCENARIOS.md - сценарии демонстрации
- ✅ QUICKSTART.md - быстрый старт

### 🎯 Архитектура системы:

```
┌─────────────────────────────────────────────────────────────┐
│                    ENGAGEMENT PLATFORM                       │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐         WebSocket          ┌──────────────┐
│   Frontend   │ ◄──────────────────────────►│   Backend    │
│   (React)    │                             │  (FastAPI)   │
│              │                             │              │
│ • HomePage   │         REST API            │ • WebSocket  │
│ • RoomPage   │ ◄──────────────────────────►│ • AI Engine  │
│ • Dashboard  │                             │ • Room Mgmt  │
└──────────────┘                             └──────────────┘
       │                                            │
       │ WebRTC (local stream)                     │
       │                                            │
       ▼                                            ▼
  getUserMedia()                              MediaPipe
  Canvas capture                              • Face Detection
  Base64 frame                                • Face Mesh (468 pts)
  → WebSocket send                            • Engagement calc
```

### 📊 Структура данных:

**Engagement Data Format:**
```json
{
  "engagement_score": 85,
  "avg_engagement": 78.5,
  "face_detected": true,
  "looking_at_screen": true,
  "head_pose": "forward",
  "stats": {
    "total_frames": 150,
    "face_detected_frames": 145,
    "looking_at_screen": 120,
    "looking_away": 25,
    "presence_rate": 96.67,
    "attention_rate": 82.76
  }
}
```

### 🔧 Технический стек:

**Backend:**
- Python 3.11
- FastAPI 0.104.1
- WebSocket (через FastAPI)
- OpenCV 4.8.1
- MediaPipe 0.10.8
- NumPy 1.24.3

**Frontend:**
- React 18.2.0
- Vite 5.0.5
- Tailwind CSS (CDN)
- Recharts 2.10.3
- Lucide React 0.294.0

**DevOps:**
- Docker
- Docker Compose

---

## 🚀 ПЛАН РАЗВИТИЯ ПРОЕКТА

### Приоритет 1 (Критично для улучшения):

**1.1 База данных (PostgreSQL)**
- Хранение истории уроков
- Статистика по студентам
- Экспорт данных

**1.2 Распознавание эмоций**
- Интеграция FER или DeepFace
- Детекция: интерес, скука, замешательство, радость
- Визуализация эмоций на dashboard

**1.3 Детекция зевания**
- Анализ открытия рта
- Индикатор усталости
- Алерты преподавателю

### Приоритет 2 (Важно):

**2.1 WebRTC P2P**
- Peer-to-peer видео между участниками
- Снижение нагрузки на сервер
- Улучшение качества видео

**2.2 Аудио-анализ**
- Детекция речевой активности
- Анализ тона голоса
- Статистика участия в обсуждениях

**2.3 Улучшенная статистика**
- Экспорт отчетов в PDF/Excel
- Графики по времени урока
- Сравнение с предыдущими уроками

### Приоритет 3 (Желательно):

**3.1 Мобильное приложение**
- React Native версия
- Push-уведомления

**3.2 Запись уроков**
- Сохранение видео
- Анализ записей после урока

**3.3 Интеграция с LMS**
- Google Classroom
- Moodle
- Canvas

---

## 📝 ПРОМПТЫ ДЛЯ AI - ПРОДОЛЖЕНИЕ РАЗРАБОТКИ

### 🎯 ПРОМПТ 1: Добавление PostgreSQL

```
Контекст: У меня есть платформа анализа вовлеченности студентов на FastAPI + React.
Текущее состояние: данные хранятся в памяти (dict в Python).

Задача: Добавь PostgreSQL для хранения данных.

Требования:
1. Создай Docker контейнер для PostgreSQL в docker-compose.yml
2. Добавь SQLAlchemy модели для:
   - Rooms (id, created_at, is_active)
   - Participants (id, room_id, name, role, joined_at)
   - EngagementRecords (id, participant_id, timestamp, engagement_score, face_detected, head_pose, stats_json)
3. Создай Alembic миграции
4. Обнови backend/main.py для сохранения данных в БД
5. Добавь эндпоинты для получения истории:
   - GET /rooms/{room_id}/history
   - GET /participants/{participant_id}/stats

Структура должна остаться:
- backend/ (добавить models.py, database.py, migrations/)
- docker-compose.yml (добавить postgres сервис)

Используй:
- SQLAlchemy 2.0+ (async)
- asyncpg
- Alembic для миграций
```

### 🎯 ПРОМПТ 2: Распознавание эмоций

```
Контекст: Платформа анализа вовлеченности студентов. Есть детекция лиц через MediaPipe.

Задача: Добавь распознавание эмоций.

Требования:
1. Интегрируй библиотеку fer (Facial Emotion Recognition) или DeepFace
2. Анализируй эмоции: happy, sad, angry, surprise, fear, disgust, neutral
3. Для образовательного контекста группируй в:
   - Engaged (happy, surprise, neutral-attentive)
   - Bored (neutral-passive, sad)
   - Confused (angry, fear, disgust)
4. Добавь в backend/main.py:
   - Функцию analyze_emotion(frame)
   - Обновленный engagement score учитывающий эмоции
5. Обнови фронтенд:
   - Показывай текущую эмоцию на RoomPage
   - Добавь график эмоций на TeacherDashboard
   - Цветовую индикацию: зеленый (engaged), желтый (confused), красный (bored)

Важно:
- Эмоции должны анализироваться каждые 2-3 секунды (как и сейчас кадры)
- Не должно сильно нагружать CPU
- Используй легковесные модели

Файлы для изменения:
- backend/main.py (добавить emotion анализ)
- backend/requirements.txt (добавить fer или deepface)
- frontend/src/pages/RoomPage.jsx (показать эмоцию)
- frontend/src/pages/TeacherDashboard.jsx (график эмоций)
```

### 🎯 ПРОМПТ 3: Детекция зевания

```
Контекст: Платформа с MediaPipe Face Mesh (468 ключевых точек).

Задача: Добавь детекцию зевания как индикатор усталости.

Требования:
1. Используй Face Mesh landmarks для детекции открытия рта:
   - Верхняя губа: landmark[13]
   - Нижняя губа: landmark[14]
   - Левый угол: landmark[61]
   - Правый угол: landmark[291]
2. Расчет Mouth Aspect Ratio (MAR):
   ```python
   vertical_dist = distance(upper_lip, lower_lip)
   horizontal_dist = distance(left_corner, right_corner)
   MAR = vertical_dist / horizontal_dist
   if MAR > THRESHOLD: # зевание
   ```
3. Зевание = MAR > 0.6 на протяжении 1-2 секунд
4. Обнови engagement score: -10 баллов при зевании
5. Добавь на dashboard:
   - Счетчик зеваний для каждого студента
   - Алерт при частых зеваниях (> 3 за 5 минут)

Файлы:
- backend/main.py (функция detect_yawn)
- frontend/src/pages/TeacherDashboard.jsx (показать счетчик зеваний)
```

### 🎯 ПРОМПТ 4: WebRTC P2P видео

```
Контекст: Сейчас видео только локальное (getUserMedia). Нет передачи между участниками.

Задача: Реализуй P2P видео через WebRTC.

Требования:
1. Backend становится сигнальным сервером:
   - Обрабатывай SDP offers/answers
   - Пересылай ICE candidates
2. Frontend:
   - Создавай RTCPeerConnection для каждого участника
   - Обменивайся SDP через WebSocket
   - Отображай видео других участников (не только свое)
3. На TeacherDashboard показывай сетку видео всех студентов
4. На RoomPage студент видит преподавателя и других студентов

Важно:
- Используй STUN сервер (можно Google: stun:stun.l.google.com:19302)
- Обработай ошибки подключения
- Добавь переключение камеры/микрофона

Новые файлы:
- frontend/src/hooks/useWebRTC.js
- frontend/src/utils/webrtc.js

Изменения:
- backend/main.py (добавить signaling логику)
- frontend/src/pages/RoomPage.jsx
- frontend/src/pages/TeacherDashboard.jsx
```

### 🎯 ПРОМПТ 5: Экспорт отчетов в PDF

```
Контекст: Dashboard с графиками и статистикой. Нужен экспорт.

Задача: Добавь экспорт отчета урока в PDF.

Требования:
1. Backend:
   - Используй ReportLab или WeasyPrint
   - Эндпоинт: GET /rooms/{room_id}/report/pdf
   - Включи:
     * Общая информация (дата, время, участники)
     * Средняя вовлеченность класса
     * Список студентов с их показателями
     * Графики (как изображения)
     * Моменты низкой вовлеченности
2. Frontend:
   - Кнопка "Экспорт в PDF" на TeacherDashboard
   - Download файла через fetch blob

Файлы:
- backend/report_generator.py (новый файл)
- backend/main.py (добавить эндпоинт)
- backend/requirements.txt (reportlab или weasyprint)
- frontend/src/pages/TeacherDashboard.jsx (кнопка экспорта)
```

---

## 🏗️ СТАНДАРТЫ КОДИРОВАНИЯ ДЛЯ AI

### Python (Backend):

```python
"""
СТАНДАРТ: Чистый, типизированный, документированный код

1. Type hints везде:
"""
from typing import Dict, List, Optional
from datetime import datetime

async def analyze_frame(
    frame_data: str, 
    participant_id: str
) -> Dict[str, any]:
    """
    Анализирует видео кадр студента.
    
    Args:
        frame_data: Base64 encoded изображение
        participant_id: Уникальный ID участника
        
    Returns:
        Dict с метриками вовлеченности
        
    Raises:
        ValueError: Если frame_data невалидный
    """
    pass

"""
2. Docstrings для всех функций (Google style)

3. Константы в верхнем регистре:
"""
ENGAGEMENT_THRESHOLD_HIGH = 70
ENGAGEMENT_THRESHOLD_LOW = 40
FRAME_ANALYSIS_INTERVAL = 2  # секунды

"""
4. Логирование вместо print:
"""
import logging

logger = logging.getLogger(__name__)
logger.info(f"Participant {participant_id} joined room {room_id}")

"""
5. Обработка ошибок:
"""
try:
    result = await process_frame(frame)
except MediaPipeError as e:
    logger.error(f"MediaPipe failed: {e}")
    return {"error": "Face detection failed"}
except Exception as e:
    logger.exception("Unexpected error")
    return {"error": "Internal error"}

"""
6. Async/await для IO операций:
"""
async def fetch_room_stats(room_id: str) -> dict:
    async with database.session() as session:
        result = await session.execute(query)
        return result.scalars().all()

"""
7. Pydantic модели для валидации:
"""
from pydantic import BaseModel

class EngagementUpdate(BaseModel):
    participant_id: str
    engagement_score: float
    face_detected: bool
    timestamp: datetime
```

### React (Frontend):

```javascript
/**
 * СТАНДАРТ: Функциональные компоненты + hooks
 * 
 * 1. Именование:
 * - Компоненты: PascalCase
 * - Функции/переменные: camelCase
 * - Константы: UPPER_SNAKE_CASE
 */

// 2. Структура компонента:
import React, { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'

const ENGAGEMENT_THRESHOLD = 70

function TeacherDashboard() {
  // 2.1 Hooks сначала
  const { roomId } = useParams()
  const [participants, setParticipants] = useState([])
  const wsRef = useRef(null)
  
  // 2.2 useEffect для side effects
  useEffect(() => {
    connectWebSocket()
    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [roomId])
  
  // 2.3 Вспомогательные функции
  const connectWebSocket = () => {
    // ...
  }
  
  const handleEngagementUpdate = (data) => {
    // ...
  }
  
  // 2.4 Render
  return (
    <div className="container">
      {/* JSX */}
    </div>
  )
}

export default TeacherDashboard

/**
 * 3. Комментарии для сложной логики:
 */
// Рассчитываем средний engagement за последние 10 кадров
const avgEngagement = engagementHistory
  .slice(-10)
  .reduce((sum, val) => sum + val, 0) / 10

/**
 * 4. Деструктуризация props:
 */
function ParticipantCard({ participant, onUpdate }) {
  const { name, role, engagement } = participant
  // ...
}

/**
 * 5. Условный рендеринг:
 */
{isLoading ? (
  <Spinner />
) : participants.length > 0 ? (
  <ParticipantList participants={participants} />
) : (
  <EmptyState />
)}

/**
 * 6. Custom hooks для переиспользуемой логики:
 */
function useWebSocket(url) {
  const [ws, setWs] = useState(null)
  const [data, setData] = useState(null)
  
  useEffect(() => {
    const websocket = new WebSocket(url)
    websocket.onmessage = (e) => setData(JSON.parse(e.data))
    setWs(websocket)
    return () => websocket.close()
  }, [url])
  
  return { ws, data }
}
```

### Docker:

```dockerfile
# СТАНДАРТ: Multi-stage builds, минимальные образы

# Backend Dockerfile
FROM python:3.11-slim as builder

# Установка только build зависимостей
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip wheel --no-cache-dir --no-deps --wheel-dir /app/wheels -r requirements.txt

# Runtime stage
FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 libsm6 libxrender1 libxext6 libgl1-mesa-glx \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /app/wheels /wheels
RUN pip install --no-cache /wheels/*

COPY . .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

# Frontend Dockerfile
FROM node:20-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 🔍 ПРОМПТЫ ДЛЯ УЛУЧШЕНИЯ АРХИТЕКТУРЫ

### ПРОМПТ: Рефакторинг Backend

```
Контекст: backend/main.py содержит весь код (500+ строк). Нужна модульная архитектура.

Задача: Раздели backend на модули.

Новая структура:
backend/
├── main.py                 # FastAPI app, routes
├── config.py               # Конфигурация
├── models.py               # SQLAlchemy модели
├── schemas.py              # Pydantic схемы
├── database.py             # DB connection
├── dependencies.py         # FastAPI dependencies
├── services/
│   ├── __init__.py
│   ├── room_service.py     # Логика комнат
│   ├── analysis_service.py # AI анализ
│   └── websocket_service.py# WebSocket логика
├── utils/
│   ├── __init__.py
│   ├── mediapipe_utils.py  # MediaPipe helpers
│   └── engagement_calc.py  # Расчет метрик
└── tests/
    ├── __init__.py
    ├── test_analysis.py
    └── test_engagement.py

Требования:
1. Используй dependency injection FastAPI
2. Сервисы должны быть независимыми
3. Добавь pytest тесты
4. Сохрани обратную совместимость API
```

### ПРОМПТ: Улучшение производительности

```
Контекст: При 20+ студентах система может тормозить.

Задача: Оптимизируй производительность.

Требования:
1. Backend:
   - Добавь Redis для кэширования статистики
   - Используй asyncio.gather для параллельной обработки кадров
   - Ограничь частоту анализа (макс 1 кадр в 2 сек на студента)
   - Добавь rate limiting для WebSocket

2. Frontend:
   - Debounce отправки кадров
   - Виртуализация списка участников (react-window)
   - Мемоизация компонентов (React.memo)
   - Lazy loading графиков

3. Docker:
   - Добавь Nginx как reverse proxy
   - Load balancing для нескольких backend инстансов

Создай:
- backend/cache.py (Redis кэш)
- docker-compose.prod.yml (с Redis, Nginx)
- nginx/nginx.conf
```

### ПРОМПТ: Тестирование

```
Контекст: Нет автоматических тестов.

Задача: Добавь комплексное тестирование.

Требования:
1. Backend (pytest):
   - Unit тесты для analyze_frame()
   - Unit тесты для engagement_calc
   - Integration тесты для WebSocket
   - Fixtures для test data

2. Frontend (Vitest + React Testing Library):
   - Unit тесты для компонентов
   - Integration тесты для WebSocket hooks
   - E2E тесты (Playwright)

3. Coverage:
   - Минимум 80% покрытия

Структура:
backend/tests/
├── conftest.py
├── test_analysis.py
├── test_engagement.py
├── test_websocket.py
└── fixtures/
    └── test_frames/

frontend/src/__tests__/
├── components/
├── pages/
└── hooks/

Добавь CI/CD (GitHub Actions):
.github/workflows/test.yml
```

---

## 📊 МЕТРИКИ КАЧЕСТВА КОДА

### Для Backend:

```yaml
Code Quality Checklist:
  
  Type Coverage:
    - [ ] Все функции с type hints
    - [ ] mypy проходит без ошибок
    - [ ] Pydantic модели для всех API схем
  
  Testing:
    - [ ] Unit тесты coverage > 80%
    - [ ] Integration тесты для API
    - [ ] WebSocket тесты
  
  Documentation:
    - [ ] Docstrings везде (Google style)
    - [ ] OpenAPI схема актуальна
    - [ ] README обновлен
  
  Performance:
    - [ ] Async/await для IO
    - [ ] Нет блокирующих операций
    - [ ] Кэширование где возможно
  
  Security:
    - [ ] Input validation (Pydantic)
    - [ ] Rate limiting
    - [ ] CORS настроен правильно
    - [ ] Нет secrets в коде
```

### Для Frontend:

```yaml
Code Quality Checklist:
  
  Component Quality:
    - [ ] Функциональные компоненты
    - [ ] PropTypes или TypeScript
    - [ ] Нет console.log в продакшене
  
  Performance:
    - [ ] React.memo для тяжелых компонентов
    - [ ] useMemo/useCallback где нужно
    - [ ] Виртуализация длинных списков
    - [ ] Lazy loading
  
  Accessibility:
    - [ ] Семантический HTML
    - [ ] ARIA атрибуты
    - [ ] Keyboard navigation
  
  Testing:
    - [ ] Unit тесты для компонентов
    - [ ] Integration тесты
    - [ ] E2E критические флоу
```

---

## 🐛 ИЗВЕСТНЫЕ ПРОБЛЕМЫ И TODO

### Критические баги:

```markdown
1. [ ] WebSocket переподключение при обрыве связи
   - Сейчас: при обрыве нужно перезагружать страницу
   - Нужно: автоматический reconnect с exponential backoff
   
2. [ ] Memory leak при длительной работе
   - engagement_history растет неограниченно
   - Нужно: ограничить размер или сохранять в БД
   
3. [ ] Race condition при одновременном join/leave
   - Иногда дублируются участники
   - Нужно: транзакции или locks
```

### Средний приоритет:

```markdown
4. [ ] Улучшить точность детекции взгляда
   - Сейчас: простое сравнение координат
   - Нужно: ML модель для gaze estimation
   
5. [ ] Добавить mobile-responsive дизайн
   - Dashboard не оптимизирован для телефонов
   
6. [ ] Локализация (i18n)
   - Сейчас: только русский
   - Нужно: английский, казахский
```

### Низкий приоритет:

```markdown
7. [ ] Dark mode
8. [ ] Кастомизация порогов engagement
9. [ ] Экспорт в Excel
10. [ ] Интеграция с календарем
```

---

## 💡 ПРОМПТЫ ДЛЯ КОНКРЕТНЫХ ЗАДАЧ

### Фикс бага с WebSocket reconnect:

```
Контекст: В frontend/src/pages/RoomPage.jsx WebSocket не переподключается при обрыве.

Задача: Добавь автоматический reconnect.

Требования:
1. Создай custom hook useWebSocket с:
   - Автоматический reconnect
   - Exponential backoff (1s, 2s, 4s, 8s, макс 30s)
   - Callback onReconnect
   
2. Сохраняй состояние при переподключении:
   - participant_id
   - room_id
   - name, role

3. Показывай UI индикатор:
   - "Подключение..." (желтый)
   - "Подключено" (зеленый)
   - "Переподключение..." (оранжевый)

Файл: frontend/src/hooks/useWebSocket.js (новый)

Пример использования:
```javascript
const { ws, connectionStatus } = useWebSocket(wsUrl, {
  onReconnect: () => {
    // Повторно отправить join message
  }
})
```

### Добавление аутентификации:

```
Контекст: Сейчас нет аутентификации, любой может создать/войти в комнату.

Задача: Добавь простую аутентификацию через JWT.

Требования:
1. Backend:
   - POST /auth/register (email, password)
   - POST /auth/login (возвращает JWT)
   - Middleware для проверки токена
   - Только владелец комнаты видит dashboard

2. Frontend:
   - Страница Login/Register
   - Сохранение токена в localStorage
   - Автоматическая отправка в заголовках

3. WebSocket:
   - Передача токена при подключении
   - Валидация на сервере

Новые файлы:
- backend/auth.py
- backend/middleware.py
- frontend/src/pages/LoginPage.jsx
- frontend/src/contexts/AuthContext.jsx
```

---

## 🎨 UI/UX УЛУЧШЕНИЯ

### ПРОМПТ: Редизайн Dashboard

```
Контекст: Текущий dashboard функциональный, но можно лучше.

Задача: Улучши UX dashboard преподавателя.

Требования:
1. Добавь фильтры:
   - По уровню вовлеченности (высокая/средняя/низкая)
   - По времени (последние 5/10/15 минут)

2. Улучши графики:
   - Добавь zoom на Line Chart
   - Показывай tooltips с деталями
   - Цветовое кодирование порогов

3. Добавь Quick Actions:
   - Быстрое сообщение студенту с низкой вовлеченностью
   - Пауза урока
   - Экспорт текущего состояния

4. Улучши карточки студентов:
   - Показывай миниатюру видео
   - История engagement за урок (sparkline)
   - Бейдж с ролью

5. Добавь настройки:
   - Порог для алертов
   - Частота анализа
   - Чувствительность детекции

Файлы:
- frontend/src/pages/TeacherDashboard.jsx
- frontend/src/components/StudentCard.jsx (новый)
- frontend/src/components/EngagementFilters.jsx (новый)
```

---

## 📖 КОНТЕКСТ ДЛЯ ВОЗВРАТА К ПРОЕКТУ

### Когда вернешься к проекту, сообщи AI:

```
Я возвращаюсь к проекту "Платформа анализа вовлеченности студентов".

Текущее состояние:
- v1.0 с базовым функционалом (FastAPI + React + MediaPipe)
- Docker Compose готов к запуску
- Есть детекция лиц, взгляда, engagement score
- Нет БД (данные в памяти)
- Нет распознавания эмоций
- Нет P2P видео

Прочитай файлы:
1. /PROJECT_CONTEXT.md (этот файл)
2. /README.md
3. /TECHNICAL_DOCS.md

Цель сессии: [опиши что хочешь сделать]

Используй стандарты кодирования из PROJECT_CONTEXT.md
```

### Быстрый старт при возврате:

```bash
# 1. Проверь что все на месте
ls -la engagement-platform/

# 2. Прочитай состояние
cat PROJECT_CONTEXT.md

# 3. Запусти проект
cd engagement-platform
docker-compose up

# 4. Проверь что работает
open http://localhost:3000

# 5. Выбери задачу из PLAN.md
# 6. Используй соответствующий промпт
```

---

## 🔗 ПОЛЕЗНЫЕ ССЫЛКИ И РЕСУРСЫ

### Документация технологий:

```markdown
Backend:
- FastAPI: https://fastapi.tiangolo.com/
- MediaPipe: https://google.github.io/mediapipe/
- OpenCV: https://docs.opencv.org/
- SQLAlchemy: https://docs.sqlalchemy.org/

Frontend:
- React: https://react.dev/
- Vite: https://vitejs.dev/
- Recharts: https://recharts.org/
- Tailwind: https://tailwindcss.com/

AI/ML:
- FER: https://github.com/justinshenk/fer
- DeepFace: https://github.com/serengil/deepface
- Face Recognition: https://github.com/ageitgey/face_recognition

WebRTC:
- MDN WebRTC: https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API
- WebRTC samples: https://webrtc.github.io/samples/
```

### Датасеты для обучения:

```markdown
Для улучшения моделей:
- FER2013: https://www.kaggle.com/c/challenges-in-representation-learning-facial-expression-recognition-challenge
- CK+: http://www.consortium.ri.cmu.edu/ckagree/
- AffectNet: http://mohammadmahoor.com/affectnet/
- LFW (Labeled Faces in the Wild): http://vis-www.cs.umass.edu/lfw/
```

### Полезные библиотеки:

```markdown
Для расширения функционала:
- insightface: распознавание лиц, возраст, пол
- py-feat: анализ лицевых действий
- opensmile: анализ эмоций по голосу
- librosa: обработка аудио
- reportlab: генерация PDF
- celery: асинхронные задачи
```

---

## 🎯 ROADMAP НА 3-6 МЕСЯЦЕВ

### Месяц 1-2 (Foundation):
```
Week 1-2:
  - [ ] PostgreSQL интеграция
  - [ ] Тесты (backend + frontend)
  - [ ] Рефакторинг архитектуры

Week 3-4:
  - [ ] Распознавание эмоций
  - [ ] Детекция зевания
  - [ ] Dashboard improvements
```

### Месяц 3-4 (Features):
```
Week 5-6:
  - [ ] WebRTC P2P видео
  - [ ] Аудио анализ
  - [ ] Экспорт в PDF/Excel

Week 7-8:
  - [ ] Аутентификация
  - [ ] Multi-tenancy
  - [ ] Admin panel
```

### Месяц 5-6 (Scale):
```
Week 9-10:
  - [ ] Redis кэширование
  - [ ] Load balancing
  - [ ] Мониторинг (Prometheus + Grafana)

Week 11-12:
  - [ ] Мобильное приложение (MVP)
  - [ ] Интеграция с LMS
  - [ ] Production deployment
```

---

## 💾 BACKUP И VERSION CONTROL

### Git workflow:

```bash
# Ветки
main          # Стабильная версия
develop       # Разработка
feature/*     # Новые фичи
bugfix/*      # Фиксы
hotfix/*      # Срочные фиксы

# Commit message format
<type>(<scope>): <subject>

# Types:
feat:     Новая фича
fix:      Баг фикс
refactor: Рефакторинг
docs:     Документация
test:     Тесты
chore:    Техническое

# Примеры:
feat(backend): add emotion recognition
fix(websocket): resolve reconnection issue
refactor(dashboard): split into components
docs(readme): update installation guide
```

### Важные файлы для сохранения:

```
Обязательно в git:
✅ Весь код (backend/, frontend/)
✅ Конфигурация (docker-compose.yml, .env.example)
✅ Документация (*.md)
✅ Тесты

НЕ коммитить:
❌ .env (с реальными секретами)
❌ node_modules/
❌ __pycache__/
❌ *.pyc
❌ .DS_Store
❌ Логи
```

---

## 🚨 ВАЖНЫЕ НАПОМИНАНИЯ

### При разработке новых фич:

1. **Всегда читай существующий код** перед изменениями
2. **Следуй существующим паттернам** в проекте
3. **Добавляй тесты** для новой функциональности
4. **Обновляй документацию** (README, TECHNICAL_DOCS)
5. **Проверяй обратную совместимость** API
6. **Тестируй в Docker** перед коммитом
7. **Не ломай существующий функционал**

### Чеклист перед коммитом:

```bash
# 1. Проверь что всё работает
docker-compose up
# Открой http://localhost:3000 и протестируй

# 2. Запусти тесты
docker-compose exec backend pytest
docker-compose exec frontend npm test

# 3. Проверь code style
docker-compose exec backend black .
docker-compose exec backend mypy .
docker-compose exec frontend npm run lint

# 4. Обнови документацию если нужно
# 5. Сделай осмысленный commit
git commit -m "feat(emotion): add emotion recognition with FER"
```

---

## 📞 ПОДДЕРЖКА И ВОПРОСЫ

### Если что-то сломалось:

1. **Проверь логи:**
   ```bash
   docker-compose logs backend
   docker-compose logs frontend
   ```

2. **Пересобери контейнеры:**
   ```bash
   docker-compose down
   docker-compose up --build
   ```

3. **Очисти всё и начни заново:**
   ```bash
   docker-compose down -v
   docker system prune -a
   docker-compose up --build
   ```

### Для AI-ассистента:

Если нужна помощь, предоставь:
- Описание проблемы
- Логи ошибок
- Что уже пробовал
- Файлы которые менял

---

**Этот документ - твоя карта для продолжения разработки. Успехов! 🚀**

Последнее обновление: 2024
Версия проекта: 1.0
