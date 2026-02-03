import React, { useEffect, useState, useRef } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Users, Activity, Eye, TrendingUp, Clock } from 'lucide-react'

function TeacherDashboard() {
  const { roomId } = useParams()
  const [searchParams] = useSearchParams()
  const name = searchParams.get('name') || 'Teacher'

  const [ws, setWs] = useState(null)
  const [participants, setParticipants] = useState([])
  const [engagementData, setEngagementData] = useState({})
  const [roomStats, setRoomStats] = useState(null)
  const [chartData, setChartData] = useState([])
  const participantId = useRef(Math.random().toString(36).substr(2, 9))
  const statsIntervalRef = useRef(null)

  useEffect(() => {
    connectWebSocket()
    fetchRoomStats()

    // Обновляем статистику каждые 5 секунд
    statsIntervalRef.current = setInterval(() => {
      fetchRoomStats()
    }, 5000)

    return () => {
      if (ws) {
        ws.close()
      }
      if (statsIntervalRef.current) {
        clearInterval(statsIntervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    // Обновляем данные для графика
    if (Object.keys(engagementData).length > 0) {
      const avgEngagement = Object.values(engagementData).reduce((sum, data) => {
        return sum + (data.avg_engagement || 0)
      }, 0) / Object.keys(engagementData).length

      setChartData(prev => {
        const newData = [...prev, {
          time: new Date().toLocaleTimeString(),
          engagement: Math.round(avgEngagement)
        }]
        // Храним только последние 20 точек
        return newData.slice(-20)
      })
    }
  }, [engagementData])

  const fetchRoomStats = async () => {
    try {
      const response = await fetch(`/api/rooms/${roomId}/stats`)
      const data = await response.json()
      setRoomStats(data)
    } catch (error) {
      console.error('Error fetching room stats:', error)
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
        role: 'teacher'
      }))
    }
    
    websocket.onmessage = (event) => {
      const message = JSON.parse(event.data)
      
      switch (message.type) {
        case 'room-state':
          // ИСПРАВЛЕНО: Убираем дубликаты по ID
          const uniqueParticipants = message.participants
            .filter(p => p.role !== 'teacher')
            .filter((p, index, self) =>
              index === self.findIndex(t => t.id === p.id)
            )
          setParticipants(uniqueParticipants)
          break
        case 'participant-joined':
          if (message.participant.role !== 'teacher') {
            // ИСПРАВЛЕНО: Проверяем что участника еще нет в списке
            setParticipants(prev => {
              const exists = prev.some(p => p.id === message.participant.id)
              if (exists) {
                return prev
              }
              return [...prev, message.participant]
            })
          }
          break
        case 'participant-left':
          setParticipants(prev =>
            prev.filter(p => p.id !== message.participant_id)
          )
          setEngagementData(prev => {
            const newData = { ...prev }
            delete newData[message.participant_id]
            return newData
          })
          break
        case 'participant-engagement':
          setEngagementData(prev => ({
            ...prev,
            [message.participant_id]: message.data
          }))
          break
      }
    }

    setWs(websocket)
  }

  const getEngagementColor = (score) => {
    if (score >= 70) return 'text-green-400'
    if (score >= 40) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getEngagementBgColor = (score) => {
    if (score >= 70) return 'from-green-500/20 to-green-600/20 border-green-500/30'
    if (score >= 40) return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30'
    return 'from-red-500/20 to-red-600/20 border-red-500/30'
  }

  const avgRoomEngagement = Object.values(engagementData).length > 0
    ? Math.round(
        Object.values(engagementData).reduce((sum, data) => sum + (data.avg_engagement || 0), 0) /
        Object.values(engagementData).length
      )
    : 0

  const participantsList = participants.map(p => {
    const engagement = engagementData[p.id]
    return {
      ...p,
      engagement: engagement?.avg_engagement || 0,
      stats: engagement?.stats || {}
    }
  }).sort((a, b) => b.engagement - a.engagement)

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="bg-gradient-to-r from-blue-900 to-purple-900 rounded-lg p-6 border border-blue-500/30">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Dashboard учителя</h1>
              <p className="text-blue-200">Комната: {roomId} • {name}</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-white mb-1">{avgRoomEngagement}%</div>
              <div className="text-sm text-blue-200">Средняя вовлеченность</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6">
        {/* Left Column - Statistics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-5 h-5 text-blue-400" />
                <span className="text-2xl font-bold text-white">{participants.length}</span>
              </div>
              <p className="text-sm text-gray-400">Участников</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-5 h-5 text-green-400" />
                <span className={`text-2xl font-bold ${getEngagementColor(avgRoomEngagement)}`}>
                  {avgRoomEngagement}%
                </span>
              </div>
              <p className="text-sm text-gray-400">Вовлеченность</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <Eye className="w-5 h-5 text-purple-400" />
                <span className="text-2xl font-bold text-white">
                  {participantsList.filter(p => p.engagement >= 70).length}
                </span>
              </div>
              <p className="text-sm text-gray-400">Активных</p>
            </div>
          </div>

          {/* Engagement Chart */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-400" />
              Динамика вовлеченности класса
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="time" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <Line
                  type="monotone"
                  dataKey="engagement"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  dot={{ fill: '#3B82F6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Students Engagement Bar Chart */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Сравнение студентов</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={participantsList}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                />
                <Bar dataKey="engagement" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column - Participants */}
        <div className="space-y-6">
          {/* Students List */}
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Студенты ({participants.length})
            </h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {participantsList.map((participant) => {
                const engagement = engagementData[participant.id]
                const score = engagement?.avg_engagement || 0

                return (
                  <div
                    key={participant.id}
                    className={`bg-gradient-to-r ${getEngagementBgColor(score)} rounded-lg p-4 border`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                          <span className="text-white font-bold">
                            {participant.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-white font-medium">{participant.name}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(participant.joined_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getEngagementColor(score)}`}>
                          {Math.round(score)}%
                        </div>
                      </div>
                    </div>

                    {engagement && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">Вовлеченность</span>
                          <div className="flex-1 mx-2 bg-gray-700 rounded-full h-1.5">
                            <div
                              className={score >= 70 ? 'bg-green-500' : score >= 40 ? 'bg-yellow-500' : 'bg-red-500'}
                              style={{ width: `${score}%`, height: '100%', borderRadius: '9999px' }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-gray-900/50 rounded p-2">
                            <div className="text-gray-400">Лицо</div>
                            <div className={engagement.face_detected ? 'text-green-400' : 'text-red-400'}>
                              {engagement.face_detected ? '✓ Да' : '✗ Нет'}
                            </div>
                          </div>
                          <div className="bg-gray-900/50 rounded p-2">
                            <div className="text-gray-400">Взгляд</div>
                            <div className={engagement.looking_at_screen ? 'text-green-400' : 'text-yellow-400'}>
                              {engagement.looking_at_screen ? '✓ На экран' : '→ В сторону'}
                            </div>
                          </div>
                        </div>

                        {engagement.stats && (
                          <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                            <div className="bg-gray-900/50 rounded p-2">
                              <div className="text-gray-400">Присутствие</div>
                              <div className="text-blue-400 font-medium">
                                {engagement.stats.presence_rate}%
                              </div>
                            </div>
                            <div className="bg-gray-900/50 rounded p-2">
                              <div className="text-gray-400">Внимание</div>
                              <div className="text-purple-400 font-medium">
                                {engagement.stats.attention_rate}%
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="text-xs text-gray-400 mt-2">
                          Поза: <span className="text-blue-400">{engagement.head_pose}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              {participants.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Пока нет участников
                </div>
              )}
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-gradient-to-br from-red-900/30 to-orange-900/30 rounded-lg p-4 border border-red-500/30">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
              ⚠️ Требуют внимания
            </h3>
            <div className="space-y-2">
              {participantsList
                .filter(p => p.engagement < 40)
                .map(p => (
                  <div key={p.id} className="bg-red-900/20 rounded p-3">
                    <p className="text-white font-medium">{p.name}</p>
                    <p className="text-red-400 text-sm">Низкая вовлеченность: {Math.round(p.engagement)}%</p>
                  </div>
                ))}
              {participantsList.filter(p => p.engagement < 40).length === 0 && (
                <p className="text-gray-400 text-sm">Все студенты вовлечены! 🎉</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard