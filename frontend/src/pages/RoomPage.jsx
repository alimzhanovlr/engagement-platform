import React, { useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Mic, MicOff, Video, VideoOff, Users, Activity } from 'lucide-react'

function RoomPage() {
  const { roomId } = useParams()
  const [searchParams] = useSearchParams()
  const name = searchParams.get('name') || 'Anonymous'
  const role = searchParams.get('role') || 'student'

  const [ws, setWs] = useState(null)
  const [participants, setParticipants] = useState([])
  const [engagement, setEngagement] = useState(null)
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isAudioOn, setIsAudioOn] = useState(true)

  const localVideoRef = useRef(null)
  const streamRef = useRef(null)
  const participantId = useRef(Math.random().toString(36).substr(2, 9))
  const frameIntervalRef = useRef(null)

  useEffect(() => {
    initializeMedia()
    connectWebSocket()

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (ws) {
        ws.close()
      }
      if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current)
      }
    }
  }, [])

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      })

      streamRef.current = stream
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }
    } catch (error) {
      console.error('Error accessing media devices:', error)
      alert('Не удалось получить доступ к камере/микрофону')
    }
  }

  const connectWebSocket = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.hostname}:8000/ws/${roomId}/${participantId.current}`

    const websocket = new WebSocket(wsUrl)

    websocket.onopen = () => {
      console.log('WebSocket connected')
      websocket.send(JSON.stringify({
        type: 'join',
        name: name,
        role: role
      }))

      // Начинаем отправку кадров для анализа
      startFrameAnalysis(websocket)
    }

    websocket.onmessage = (event) => {
      const message = JSON.parse(event.data)

      switch (message.type) {
        case 'room-state':
          // ИСПРАВЛЕНО: Убираем дубликаты по ID
          const uniqueParticipants = message.participants.filter(
            (p, index, self) => index === self.findIndex(t => t.id === p.id)
          )
          setParticipants(uniqueParticipants)
          break
        case 'participant-joined':
          // ИСПРАВЛЕНО: Проверяем что участника еще нет
          setParticipants(prev => {
            const exists = prev.some(p => p.id === message.participant.id)
            if (exists) return prev
            return [...prev, message.participant]
          })
          break
        case 'participant-left':
          setParticipants(prev =>
            prev.filter(p => p.id !== message.participant_id)
          )
          break
        case 'engagement-update':
          setEngagement(message.data)
          break
      }
    }

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error)
    }

    websocket.onclose = () => {
      console.log('WebSocket disconnected')
    }

    setWs(websocket)
  }

  const startFrameAnalysis = (websocket) => {
    // Отправляем кадр каждые 2 секунды для анализа
    frameIntervalRef.current = setInterval(() => {
      if (localVideoRef.current && streamRef.current) {
        const canvas = document.createElement('canvas')
        canvas.width = 640
        canvas.height = 480
        const ctx = canvas.getContext('2d')
        ctx.drawImage(localVideoRef.current, 0, 0, canvas.width, canvas.height)

        const frameData = canvas.toDataURL('image/jpeg', 0.8)

        websocket.send(JSON.stringify({
          type: 'video-frame',
          frame: frameData
        }))
      }
    }, 2000)
  }

  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsVideoOn(videoTrack.enabled)
      }
    }
  }

  const toggleAudio = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsAudioOn(audioTrack.enabled)
      }
    }
  }

  const getEngagementColor = (score) => {
    if (score >= 70) return 'text-green-400'
    if (score >= 40) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getEngagementBg = (score) => {
    if (score >= 70) return 'bg-green-500'
    if (score >= 40) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-4">
        <div className="bg-gray-800 rounded-lg p-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Комната: {roomId}</h1>
            <p className="text-gray-400">Участник: {name}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-300">
              <Users className="w-5 h-5" />
              <span>{participants.length} участников</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-4">
        {/* Main Video Area */}
        <div className="lg:col-span-2 space-y-4">
          {/* Local Video */}
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-lg">
              <p className="text-white font-medium">{name} (Вы)</p>
            </div>

            {/* Engagement Indicator */}
            {engagement && (
              <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded-lg p-3 min-w-[200px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300 text-sm">Вовлеченность</span>
                  <Activity className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getEngagementBg(engagement.avg_engagement)}`}
                      style={{ width: `${engagement.avg_engagement}%` }}
                    />
                  </div>
                  <span className={`font-bold ${getEngagementColor(engagement.avg_engagement)}`}>
                    {Math.round(engagement.avg_engagement)}%
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Лицо обнаружено:</span>
                    <span className={engagement.face_detected ? 'text-green-400' : 'text-red-400'}>
                      {engagement.face_detected ? 'Да' : 'Нет'}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Взгляд на экран:</span>
                    <span className={engagement.looking_at_screen ? 'text-green-400' : 'text-yellow-400'}>
                      {engagement.looking_at_screen ? 'Да' : 'Нет'}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Поза головы:</span>
                    <span className="text-blue-400">{engagement.head_pose}</span>
                  </div>
                </div>

                {engagement.stats && (
                  <div className="mt-3 pt-3 border-t border-gray-700 space-y-1 text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Присутствие:</span>
                      <span className="text-green-400">{engagement.stats.presence_rate}%</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Внимание:</span>
                      <span className="text-blue-400">{engagement.stats.attention_rate}%</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Controls */}
            <div className="absolute bottom-4 right-4 flex space-x-2">
              <button
                onClick={toggleAudio}
                className={`p-3 rounded-full ${isAudioOn ? 'bg-gray-700' : 'bg-red-600'} hover:opacity-80 transition`}
              >
                {isAudioOn ? (
                  <Mic className="w-6 h-6 text-white" />
                ) : (
                  <MicOff className="w-6 h-6 text-white" />
                )}
              </button>
              <button
                onClick={toggleVideo}
                className={`p-3 rounded-full ${isVideoOn ? 'bg-gray-700' : 'bg-red-600'} hover:opacity-80 transition`}
              >
                {isVideoOn ? (
                  <Video className="w-6 h-6 text-white" />
                ) : (
                  <VideoOff className="w-6 h-6 text-white" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Participants List */}
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Участники ({participants.length})
            </h3>
            <div className="space-y-2">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="flex items-center justify-between p-3 bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <span className="text-white font-bold">
                        {participant.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-medium">{participant.name}</p>
                      <p className="text-xs text-gray-400 capitalize">{participant.role}</p>
                    </div>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded-lg p-4 border border-blue-500/30">
            <h3 className="text-lg font-semibold text-white mb-3">💡 Советы</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>• Смотрите на экран для высокой вовлеченности</li>
              <li>• Держите голову прямо</li>
              <li>• Убедитесь в хорошем освещении</li>
              <li>• Избегайте отвлекающих факторов</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoomPage