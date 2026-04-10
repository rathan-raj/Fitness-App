import { useState } from 'react'
import WorkoutTab from './components/WorkoutTab'
import HistoryTab from './components/HistoryTab'
import ProgressTab from './components/ProgressTab'
import { useLocalStorage } from './hooks/useLocalStorage'

const TABS = [
  { id: 'workout', label: 'Workout', emoji: '🏋️' },
  { id: 'history', label: 'History', emoji: '📋' },
  { id: 'progress', label: 'Progress', emoji: '📈' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('workout')
  const [workouts, setWorkouts] = useLocalStorage('fitnessAppData', [])

  const handleSaveWorkout = (workout) => {
    setWorkouts((prev) => [workout, ...prev])
  }

  const handleDeleteWorkout = (id) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id))
  }

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-dark-900 border-b border-dark-600">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            <span className="text-xl font-extrabold text-white tracking-tight">FitTrack</span>
          </div>
          <div className="text-xs text-gray-500">
            {workouts.length} workout{workouts.length !== 1 ? 's' : ''} logged
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 pt-6 pb-24">
        {activeTab === 'workout' && (
          <WorkoutTab onSaveWorkout={handleSaveWorkout} />
        )}
        {activeTab === 'history' && (
          <HistoryTab workouts={workouts} onDeleteWorkout={handleDeleteWorkout} />
        )}
        {activeTab === 'progress' && (
          <ProgressTab workouts={workouts} />
        )}
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-dark-800 border-t border-dark-600">
        <div className="max-w-2xl mx-auto flex">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center gap-1 py-3 transition-all ${
                  isActive ? 'text-accent-400' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <span className="text-xl leading-none">{tab.emoji}</span>
                <span className={`text-xs font-semibold ${isActive ? 'text-accent-400' : ''}`}>
                  {tab.label}
                </span>
                {isActive && (
                  <span className="absolute bottom-0 w-10 h-0.5 bg-accent-500 rounded-t-full" />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
