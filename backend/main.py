from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import asyncio
import json
import base64
import cv2
import numpy as np
from datetime import datetime
import mediapipe as mp
from collections import defaultdict
import uuid

app = FastAPI()

# CORS настройки
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MediaPipe инициализация
mp_face_mesh = mp.solutions.face_mesh
mp_face_detection = mp.solutions.face_detection
face_mesh = mp_face_mesh.FaceMesh(
    max_num_faces=1,
    refine_landmarks=True,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)
face_detection = mp_face_detection.FaceDetection(min_detection_confidence=0.5)

# Хранилище активных комнат
rooms: Dict[str, Dict] = {}
# Хранилище подключений
connections: Dict[str, List[WebSocket]] = defaultdict(list)
# Статистика участников
participant_stats: Dict[str, Dict] = defaultdict(lambda: {
    'face_detected_frames': 0,
    'total_frames': 0,
    'looking_at_screen': 0,
    'looking_away': 0,
    'emotions': defaultdict(int),
    'engagement_history': [],
    'last_update': datetime.now().isoformat()
})


def analyze_frame(frame_data: str, participant_id: str) -> dict:
    """Анализирует кадр и возвращает метрики вовлеченности"""
    try:
        # Декодируем base64 изображение
        img_data = base64.b64decode(frame_data.split(',')[1])
        nparr = np.frombuffer(img_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return {'error': 'Invalid frame'}
        
        # Конвертируем в RGB для MediaPipe
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        h, w, _ = frame.shape
        
        stats = participant_stats[participant_id]
        stats['total_frames'] += 1
        
        # Детекция лица
        face_results = face_detection.process(rgb_frame)
        
        engagement_score = 0
        face_detected = False
        looking_at_screen = False
        head_pose = "unknown"
        
        if face_results.detections:
            face_detected = True
            stats['face_detected_frames'] += 1
            
            # Анализ позы головы с помощью Face Mesh
            mesh_results = face_mesh.process(rgb_frame)
            
            if mesh_results.multi_face_landmarks:
                landmarks = mesh_results.multi_face_landmarks[0]
                
                # Ключевые точки для определения направления взгляда
                # Нос (1), Подбородок (152), Левый глаз (33), Правый глаз (263)
                nose = landmarks.landmark[1]
                chin = landmarks.landmark[152]
                left_eye = landmarks.landmark[33]
                right_eye = landmarks.landmark[263]
                
                # Простой анализ направления взгляда
                nose_x = nose.x
                eye_center_x = (left_eye.x + right_eye.x) / 2
                
                # Если нос близко к центру глаз по X - смотрит прямо
                horizontal_diff = abs(nose_x - eye_center_x)
                
                if horizontal_diff < 0.05:  # Порог для "смотрит на экран"
                    looking_at_screen = True
                    stats['looking_at_screen'] += 1
                    head_pose = "forward"
                else:
                    stats['looking_away'] += 1
                    if nose_x < eye_center_x:
                        head_pose = "left"
                    else:
                        head_pose = "right"
                
                # Вертикальный анализ (вниз/вверх)
                nose_y = nose.y
                chin_y = chin.y
                vertical_diff = chin_y - nose_y
                
                if vertical_diff > 0.3:
                    head_pose = "down"
                    looking_at_screen = False
                elif vertical_diff < 0.05:
                    head_pose = "up"
            
            # Расчет engagement score (0-100)
            if looking_at_screen:
                engagement_score = 85
            elif head_pose in ["left", "right"]:
                engagement_score = 50
            elif head_pose == "down":
                engagement_score = 30
            else:
                engagement_score = 60
                
        else:
            engagement_score = 0  # Нет лица в кадре
        
        # Сохраняем в историю
        stats['engagement_history'].append({
            'timestamp': datetime.now().isoformat(),
            'score': engagement_score,
            'face_detected': face_detected,
            'head_pose': head_pose
        })
        
        # Оставляем только последние 100 записей
        if len(stats['engagement_history']) > 100:
            stats['engagement_history'] = stats['engagement_history'][-100:]
        
        stats['last_update'] = datetime.now().isoformat()
        
        # Расчет среднего engagement за последние кадры
        recent_scores = [h['score'] for h in stats['engagement_history'][-20:]]
        avg_engagement = sum(recent_scores) / len(recent_scores) if recent_scores else 0
        
        return {
            'participant_id': participant_id,
            'engagement_score': round(engagement_score, 2),
            'avg_engagement': round(avg_engagement, 2),
            'face_detected': face_detected,
            'looking_at_screen': looking_at_screen,
            'head_pose': head_pose,
            'stats': {
                'total_frames': stats['total_frames'],
                'face_detected_frames': stats['face_detected_frames'],
                'looking_at_screen': stats['looking_at_screen'],
                'looking_away': stats['looking_away'],
                'presence_rate': round((stats['face_detected_frames'] / stats['total_frames'] * 100), 2) if stats['total_frames'] > 0 else 0,
                'attention_rate': round((stats['looking_at_screen'] / stats['face_detected_frames'] * 100), 2) if stats['face_detected_frames'] > 0 else 0
            }
        }
        
    except Exception as e:
        print(f"Error analyzing frame: {e}")
        return {'error': str(e)}


@app.get("/")
async def root():
    return {"message": "Engagement Detection Platform API"}


@app.post("/rooms/create")
async def create_room():
    """Создает новую комнату"""
    room_id = str(uuid.uuid4())[:8]
    rooms[room_id] = {
        'id': room_id,
        'created_at': datetime.now().isoformat(),
        'participants': [],
        'is_active': True
    }
    return {'room_id': room_id}


@app.get("/rooms/{room_id}")
async def get_room(room_id: str):
    """Получает информацию о комнате"""
    if room_id not in rooms:
        return {'error': 'Room not found'}
    return rooms[room_id]


@app.get("/rooms/{room_id}/stats")
async def get_room_stats(room_id: str):
    """Получает статистику по всем участникам комнаты"""
    if room_id not in rooms:
        return {'error': 'Room not found'}
    
    room = rooms[room_id]
    stats = {}
    
    for participant in room['participants']:
        participant_id = participant['id']
        if participant_id in participant_stats:
            stats[participant_id] = {
                'name': participant['name'],
                'role': participant['role'],
                'stats': participant_stats[participant_id]
            }
    
    # Расчет средней вовлеченности по комнате
    all_scores = []
    for p_id, p_data in stats.items():
        recent = p_data['stats']['engagement_history'][-10:]
        if recent:
            avg = sum(h['score'] for h in recent) / len(recent)
            all_scores.append(avg)
    
    room_avg_engagement = sum(all_scores) / len(all_scores) if all_scores else 0
    
    return {
        'room_id': room_id,
        'participants': stats,
        'room_avg_engagement': round(room_avg_engagement, 2),
        'total_participants': len(stats)
    }


@app.websocket("/ws/{room_id}/{participant_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str, participant_id: str):
    """WebSocket для видеопотока и сигналинга"""
    await websocket.accept()
    connections[room_id].append(websocket)
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message['type'] == 'join':
                # Участник присоединяется
                if room_id not in rooms:
                    await websocket.send_json({'type': 'error', 'message': 'Room not found'})
                    continue
                
                participant = {
                    'id': participant_id,
                    'name': message.get('name', 'Anonymous'),
                    'role': message.get('role', 'student'),
                    'joined_at': datetime.now().isoformat()
                }

                participant_exists = any(p['id'] == participant_id for p in rooms[room_id]['participants'])
                if not participant_exists:
                    rooms[room_id]['participants'].append(participant)

                # Инициализируем статистику
                if participant_id not in participant_stats:
                    participant_stats[participant_id] = {
                        'face_detected_frames': 0,
                        'total_frames': 0,
                        'looking_at_screen': 0,
                        'looking_away': 0,
                        'engagement_history': [],
                        'last_update': datetime.now().isoformat()
                    }
                
                # Отправляем всем о новом участнике
                for conn in connections[room_id]:
                    if conn != websocket:
                        await conn.send_json({
                            'type': 'participant-joined',
                            'participant': participant
                        })
                
                # Отправляем текущий список участников
                await websocket.send_json({
                    'type': 'room-state',
                    'participants': rooms[room_id]['participants']
                })
            
            elif message['type'] == 'video-frame':
                # Анализируем кадр
                frame_data = message.get('frame')
                if frame_data:
                    analysis = analyze_frame(frame_data, participant_id)
                    
                    # Отправляем результат анализа обратно
                    await websocket.send_json({
                        'type': 'engagement-update',
                        'data': analysis
                    })
                    
                    # Отправляем учителю обновление
                    for conn in connections[room_id]:
                        try:
                            await conn.send_json({
                                'type': 'participant-engagement',
                                'participant_id': participant_id,
                                'data': analysis
                            })
                        except:
                            pass
            
            elif message['type'] == 'webrtc-offer':
                # Пересылаем WebRTC offer другому участнику
                target_id = message.get('target')
                for conn in connections[room_id]:
                    try:
                        await conn.send_json({
                            'type': 'webrtc-offer',
                            'from': participant_id,
                            'offer': message.get('offer')
                        })
                    except:
                        pass
            
            elif message['type'] == 'webrtc-answer':
                # Пересылаем WebRTC answer
                target_id = message.get('target')
                for conn in connections[room_id]:
                    try:
                        await conn.send_json({
                            'type': 'webrtc-answer',
                            'from': participant_id,
                            'answer': message.get('answer')
                        })
                    except:
                        pass
            
            elif message['type'] == 'ice-candidate':
                # Пересылаем ICE candidates
                for conn in connections[room_id]:
                    if conn != websocket:
                        try:
                            await conn.send_json({
                                'type': 'ice-candidate',
                                'from': participant_id,
                                'candidate': message.get('candidate')
                            })
                        except:
                            pass
    
    except WebSocketDisconnect:
        # Участник отключился
        connections[room_id].remove(websocket)
        
        if room_id in rooms:
            rooms[room_id]['participants'] = [
                p for p in rooms[room_id]['participants'] 
                if p['id'] != participant_id
            ]
            
            # Уведомляем остальных
            for conn in connections[room_id]:
                try:
                    await conn.send_json({
                        'type': 'participant-left',
                        'participant_id': participant_id
                    })
                except:
                    pass


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
