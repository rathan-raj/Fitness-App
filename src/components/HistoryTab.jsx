import { useState } from 'react'

const MUSCLE_EMOJIS = {
  Chest: '💪',
  Back: '🏋️',
  Shoulders: '🔝',
  Biceps: '💪',
  Triceps: '🦾',
  Legs: '🦵',
  Glutes: '🍑',
  Core: '🎯',
  Cardio: '🏃',
  'Full Body': '🌟',
}

function formatDate(isoString) {
  const date = new Date(isoString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  })
}

function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function WorkoutCard({ workout, onDelete }) {
  const [expanded, setExpanded] = useState(false)

  const totalSets = workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0)
  const totalVolume = workout.exercises.reduce((sum, ex) => {
    return sum + ex.sets.reduce((s, set) => s + set.reps * set.weight, 0)
  }, 0)
  const muscleGroups = [...new Set(workout.exercises.map((ex) => ex.muscleGroup))]

  return (
    <div className="bg-dark-700 rounded-2xl border border-dark-500 overflow-hidden transition-all">
      {/* Card Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-5 py-4 hover:bg-dark-600 transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base font-bold text-white">{formatDate(workout.date)}</span>
              <span className="text-xs text-gray-500">{formatTime(workout.date)}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {muscleGroups.map((mg) => (
                <span
                  key={mg}
                  className="text-xs bg-dark-600 text-gray-300 px-2 py-0.5 rounded-full"
                >
                  {MUSCLE_EMOJIS[mg] || '💪'} {mg}
                </span>
              ))}
            </div>
            <div className="flex gap-4 text-xs text-gray-400">
              <span>
                <span className="text-accent-400 font-semibold">{workout.exercises.length}</span> exercises
              </span>
              <span>
                <span className="text-accent-400 font-semibold">{totalSets}</span> sets
              </span>
              <span>
                <span className="text-accent-400 font-semibold">{totalVolume.toLocaleString()}</span>{' '}
                {workout.exercises[0]?.sets[0]?.unit || 'lbs'} volume
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-gray-400 text-lg transition-transform duration-200" style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              ▾
            </span>
          </div>
        </div>
      </button>

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t border-dark-500">
          <div className="px-5 py-4 flex flex-col gap-4">
            {workout.exercises.map((ex, exIdx) => (
              <div key={exIdx}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{MUSCLE_EMOJIS[ex.muscleGroup] || '💪'}</span>
                  <span className="font-semibold text-white">{ex.name}</span>
                  <span className="text-xs text-gray-500 bg-dark-600 px-2 py-0.5 rounded-full">
                    {ex.muscleGroup}
                  </span>
                </div>
                <div className="bg-dark-600 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-dark-500">
                        <th className="text-left text-xs text-gray-500 font-medium px-3 py-2">Set</th>
                        <th className="text-center text-xs text-gray-500 font-medium px-3 py-2">Weight</th>
                        <th className="text-center text-xs text-gray-500 font-medium px-3 py-2">Reps</th>
                        <th className="text-center text-xs text-gray-500 font-medium px-3 py-2">Volume</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ex.sets.map((set, setIdx) => (
                        <tr key={setIdx} className="border-b border-dark-700 last:border-0">
                          <td className="px-3 py-2 text-gray-400 font-bold text-xs">{setIdx + 1}</td>
                          <td className="px-3 py-2 text-center text-white font-semibold">
                            {set.weight} <span className="text-xs text-gray-500">{set.unit}</span>
                          </td>
                          <td className="px-3 py-2 text-center text-white font-semibold">{set.reps}</td>
                          <td className="px-3 py-2 text-center text-gray-400 text-xs">
                            {(set.reps * set.weight).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {/* Delete Button */}
            <button
              onClick={() => onDelete(workout.id)}
              className="self-end px-4 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-all border border-red-900/30 hover:border-red-700/50"
            >
              Delete Workout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function HistoryTab({ workouts, onDeleteWorkout }) {
  // Group workouts by month
  const grouped = workouts.reduce((acc, w) => {
    const key = new Date(w.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    if (!acc[key]) acc[key] = []
    acc[key].push(w)
    return acc
  }, {})

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Workout History</h1>
        <p className="text-gray-400 text-sm mt-1">
          {workouts.length} workout{workouts.length !== 1 ? 's' : ''} logged
        </p>
      </div>

      {workouts.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-lg font-medium text-gray-400">No workouts yet</p>
          <p className="text-sm mt-1">Complete and save a workout to see it here</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {Object.entries(grouped).map(([month, monthWorkouts]) => (
            <div key={month}>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 px-1">
                {month}
              </h2>
              <div className="flex flex-col gap-3">
                {monthWorkouts.map((workout) => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    onDelete={onDeleteWorkout}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
