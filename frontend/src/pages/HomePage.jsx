import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Video, Users, BarChart3 } from 'lucide-react'

function HomePage() {
  const [roomId, setRoomId] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('student')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const createRoom = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/rooms/create', {
        method: 'POST'
      })
      const data = await response.json()
      
      if (role === 'teacher') {
        navigate(`/teacher/${data.room_id}?name=${encodeURIComponent(name)}`)
      } else {
        navigate(`/room/${data.room_id}?name=${encodeURIComponent(name)}&role=${role}`)
      }
    } catch (error) {
      console.error('Error creating room:', error)
      alert('Ошибка создания комнаты')
    }
    setLoading(false)
  }

  const joinRoom = () => {
    if (!roomId || !name) {
      alert('Введите ID комнаты и ваше имя')
      return
    }
    
    if (role === 'teacher') {
      navigate(`/teacher/${roomId}?name=${encodeURIComponent(name)}`)
    } else {
      navigate(`/room/${roomId}?name=${encodeURIComponent(name)}&role=${role}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-full p-6">
              <Video className="w-16 h-16 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Платформа анализа вовлеченности
          </h1>
          <p className="text-xl text-blue-200">
            Видеоуроки с AI-анализом внимания студентов в реальном времени
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Создать комнату */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <div className="flex items-center mb-6">
              <Users className="w-8 h-8 text-blue-300 mr-3" />
              <h2 className="text-2xl font-bold text-white">Создать урок</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Ваше имя
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Введите ваше имя"
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Роль
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="student" className="bg-gray-800">Студент</option>
                  <option value="teacher" className="bg-gray-800">Преподаватель</option>
                </select>
              </div>

              <button
                onClick={createRoom}
                disabled={!name || loading}
                className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? 'Создание...' : 'Создать новую комнату'}
              </button>
            </div>
          </div>

          {/* Присоединиться */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
            <div className="flex items-center mb-6">
              <BarChart3 className="w-8 h-8 text-green-300 mr-3" />
              <h2 className="text-2xl font-bold text-white">Присоединиться</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Ваше имя
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Введите ваше имя"
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  ID комнаты
                </label>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="Введите ID комнаты"
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Роль
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="student" className="bg-gray-800">Студент</option>
                  <option value="teacher" className="bg-gray-800">Преподаватель</option>
                </select>
              </div>

              <button
                onClick={joinRoom}
                disabled={!roomId || !name}
                className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Присоединиться к уроку
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <div className="text-blue-300 text-3xl mb-2">🎥</div>
            <h3 className="text-lg font-semibold text-white mb-2">HD Видео</h3>
            <p className="text-sm text-gray-300">Качественная видеосвязь через WebRTC</p>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <div className="text-green-300 text-3xl mb-2">🤖</div>
            <h3 className="text-lg font-semibold text-white mb-2">AI Анализ</h3>
            <p className="text-sm text-gray-300">Распознавание лиц и отслеживание внимания</p>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <div className="text-purple-300 text-3xl mb-2">📊</div>
            <h3 className="text-lg font-semibold text-white mb-2">Статистика</h3>
            <p className="text-sm text-gray-300">Детальная аналитика вовлеченности</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage
