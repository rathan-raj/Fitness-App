import { useState } from 'react'
import RestTimer from './RestTimer'

const MUSCLE_GROUPS = [
  { label: 'Chest', emoji: '💪' },
  { label: 'Back', emoji: '🏋️' },
  { label: 'Shoulders', emoji: '🔝' },
  { label: 'Biceps', emoji: '💪' },
  { label: 'Triceps', emoji: '🦾' },
  { label: 'Legs', emoji: '🦵' },
  { label: 'Glutes', emoji: '🍑' },
  { label: 'Core', emoji: '🎯' },
  { label: 'Cardio', emoji: '🏃' },
  { label: 'Full Body', emoji: '🌟' },
]

const UNIT_OPTIONS = ['lbs', 'kg']

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export default function WorkoutTab({ onSaveWorkout }) {
  const [exercises, setExercises] = useState([])
  const [exerciseName, setExerciseName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState(MUSCLE_GROUPS[0].label)
  const [unit, setUnit] = useState('lbs')
  const [timerActive, setTimerActive] = useState(false)
  const [timerDuration, setTimerDuration] = useState(60)
  const [savedMessage, setSavedMessage] = useState('')

  const addExercise = () => {
    const name = exerciseName.trim()
    if (!name) return
    setExercises((prev) => [
      ...prev,
      {
        id: generateId(),
        name,
        muscleGroup,
        sets: [],
      },
    ])
    setExerciseName('')
  }

  const removeExercise = (exId) => {
    setExercises((prev) => prev.filter((e) => e.id !== exId))
  }

  const addSet = (exId) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exId
          ? {
              ...ex,
              sets: [...ex.sets, { id: generateId(), reps: '', weight: '', unit }],
            }
          : ex
      )
    )
  }

  const updateSet = (exId, setId, field, value) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exId
          ? {
              ...ex,
              sets: ex.sets.map((s) =>
                s.id === setId ? { ...s, [field]: value } : s
              ),
            }
          : ex
      )
    )
  }

  const removeSet = (exId, setId) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exId
          ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
          : ex
      )
    )
  }

  const logSet = (exId, setId) => {
    // Mark set as logged and start rest timer
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exId
          ? {
              ...ex,
              sets: ex.sets.map((s) =>
                s.id === setId ? { ...s, logged: true } : s
              ),
            }
          : ex
      )
    )
    setTimerActive(true)
  }

  const handleTimerComplete = () => {
    setTimerActive(false)
  }

  const handleTimerSkip = () => {
    setTimerActive(false)
  }

  const handleSaveWorkout = () => {
    const validExercises = exercises
      .map((ex) => ({
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: ex.sets
          .filter((s) => s.reps !== '' && s.weight !== '')
          .map((s) => ({
            reps: Number(s.reps),
            weight: Number(s.weight),
            unit: s.unit,
          })),
      }))
      .filter((ex) => ex.sets.length > 0)

    if (validExercises.length === 0) {
      setSavedMessage('Add at least one exercise with a completed set!')
      setTimeout(() => setSavedMessage(''), 3000)
      return
    }

    const workout = {
      id: generateId(),
      date: new Date().toISOString(),
      exercises: validExercises,
    }

    onSaveWorkout(workout)
    setExercises([])
    setSavedMessage('Workout saved successfully!')
    setTimeout(() => setSavedMessage(''), 3000)
  }

  const getMuscleEmoji = (label) => {
    return MUSCLE_GROUPS.find((m) => m.label === label)?.emoji || '💪'
  }

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <RestTimer
        isActive={timerActive}
        onComplete={handleTimerComplete}
        onSkip={handleTimerSkip}
        defaultDuration={timerDuration}
      />

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Today's Workout</h1>
        <p className="text-gray-400 text-sm mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Unit Toggle */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-gray-400 text-sm">Weight unit:</span>
        <div className="flex bg-dark-700 rounded-lg p-1 gap-1">
          {UNIT_OPTIONS.map((u) => (
            <button
              key={u}
              onClick={() => setUnit(u)}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
                unit === u ? 'bg-accent-500 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Add Exercise Form */}
      <div className="bg-dark-700 rounded-2xl p-5 mb-6 border border-dark-500">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Add Exercise
        </h2>
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={exerciseName}
            onChange={(e) => setExerciseName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addExercise()}
            placeholder="Exercise name (e.g. Bench Press)"
            className="w-full bg-dark-600 border border-dark-500 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent-500 transition-colors"
          />
          <div className="flex gap-3">
            <select
              value={muscleGroup}
              onChange={(e) => setMuscleGroup(e.target.value)}
              className="flex-1 bg-dark-600 border border-dark-500 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-500 transition-colors appearance-none cursor-pointer"
            >
              {MUSCLE_GROUPS.map((mg) => (
                <option key={mg.label} value={mg.label}>
                  {mg.emoji} {mg.label}
                </option>
              ))}
            </select>
            <button
              onClick={addExercise}
              className="px-6 py-3 bg-accent-500 hover:bg-accent-600 text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-accent-500/25 active:scale-95"
            >
              + Add
            </button>
          </div>
        </div>
      </div>

      {/* Exercises List */}
      <div className="flex flex-col gap-4">
        {exercises.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <div className="text-5xl mb-4">🏋️</div>
            <p className="text-lg font-medium text-gray-400">No exercises yet</p>
            <p className="text-sm mt-1">Add your first exercise above to get started</p>
          </div>
        )}

        {exercises.map((ex) => (
          <div key={ex.id} className="bg-dark-700 rounded-2xl border border-dark-500 overflow-hidden">
            {/* Exercise Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-dark-500">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getMuscleEmoji(ex.muscleGroup)}</span>
                <div>
                  <h3 className="font-bold text-white">{ex.name}</h3>
                  <span className="text-xs text-gray-400">{ex.muscleGroup}</span>
                </div>
              </div>
              <button
                onClick={() => removeExercise(ex.id)}
                className="text-gray-500 hover:text-red-400 transition-colors text-xl leading-none"
              >
                ×
              </button>
            </div>

            {/* Sets */}
            <div className="px-5 py-4">
              {ex.sets.length > 0 && (
                <div className="mb-3">
                  <div className="grid grid-cols-12 gap-2 mb-2 px-1">
                    <span className="col-span-1 text-xs text-gray-500 font-medium">#</span>
                    <span className="col-span-4 text-xs text-gray-500 font-medium">Weight</span>
                    <span className="col-span-3 text-xs text-gray-500 font-medium">Reps</span>
                    <span className="col-span-4 text-xs text-gray-500 font-medium text-right">Action</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {ex.sets.map((set, idx) => (
                      <div
                        key={set.id}
                        className={`grid grid-cols-12 gap-2 items-center rounded-xl px-2 py-2 transition-all ${
                          set.logged ? 'bg-green-900/20 border border-green-800/30' : 'bg-dark-600'
                        }`}
                      >
                        <span className="col-span-1 text-sm font-bold text-gray-400">{idx + 1}</span>
                        <div className="col-span-4 flex items-center gap-1">
                          <input
                            type="number"
                            value={set.weight}
                            onChange={(e) => updateSet(ex.id, set.id, 'weight', e.target.value)}
                            placeholder="0"
                            min="0"
                            className="w-full bg-dark-700 border border-dark-500 rounded-lg px-2 py-1.5 text-white text-sm focus:outline-none focus:border-accent-500 text-center"
                            disabled={set.logged}
                          />
                          <span className="text-xs text-gray-500 shrink-0">{set.unit}</span>
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            value={set.reps}
                            onChange={(e) => updateSet(ex.id, set.id, 'reps', e.target.value)}
                            placeholder="0"
                            min="0"
                            className="w-full bg-dark-700 border border-dark-500 rounded-lg px-2 py-1.5 text-white text-sm focus:outline-none focus:border-accent-500 text-center"
                            disabled={set.logged}
                          />
                        </div>
                        <div className="col-span-4 flex justify-end gap-1">
                          {!set.logged ? (
                            <button
                              onClick={() => logSet(ex.id, set.id)}
                              disabled={!set.reps || !set.weight}
                              className="px-2 py-1.5 bg-green-700 hover:bg-green-600 disabled:bg-dark-500 disabled:text-gray-600 text-white text-xs font-semibold rounded-lg transition-all"
                            >
                              Log
                            </button>
                          ) : (
                            <span className="text-green-400 text-xs font-semibold px-2">✓ Done</span>
                          )}
                          <button
                            onClick={() => removeSet(ex.id, set.id)}
                            className="px-2 py-1.5 text-gray-500 hover:text-red-400 text-xs rounded-lg transition-colors"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => addSet(ex.id)}
                className="w-full py-2.5 border border-dashed border-dark-500 hover:border-accent-500 text-gray-500 hover:text-accent-400 rounded-xl text-sm font-medium transition-all"
              >
                + Add Set
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Save Workout */}
      {exercises.length > 0 && (
        <div className="fixed bottom-20 left-0 right-0 px-4 z-40">
          <div className="max-w-2xl mx-auto">
            {savedMessage && (
              <div
                className={`mb-3 px-4 py-3 rounded-xl text-sm font-medium text-center ${
                  savedMessage.includes('success')
                    ? 'bg-green-900/50 text-green-400 border border-green-800'
                    : 'bg-red-900/50 text-red-400 border border-red-800'
                }`}
              >
                {savedMessage}
              </div>
            )}
            <button
              onClick={handleSaveWorkout}
              className="w-full py-4 bg-accent-500 hover:bg-accent-600 text-white font-bold rounded-2xl shadow-2xl shadow-accent-500/30 transition-all hover:scale-[1.01] active:scale-[0.99] text-lg"
            >
              Save Workout 💾
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
