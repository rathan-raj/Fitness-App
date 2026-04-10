import { useState, useMemo } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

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

function getWeekLabel(date) {
  const d = new Date(date)
  const month = d.toLocaleDateString('en-US', { month: 'short' })
  const day = d.getDate()
  return `${month} ${day}`
}

function getStartOfWeek(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function getLast8Weeks() {
  const weeks = []
  const now = new Date()
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - i * 7)
    const startOfWeek = getStartOfWeek(weekStart)
    weeks.push(startOfWeek)
  }
  return weeks
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-dark-700 border border-dark-500 rounded-xl p-3 shadow-xl">
        <p className="text-xs text-gray-400 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
            {p.name}: {p.value?.toLocaleString()}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function ProgressTab({ workouts }) {
  const [selectedExercise, setSelectedExercise] = useState('')

  // Get all unique exercise names
  const allExercises = useMemo(() => {
    const names = new Set()
    workouts.forEach((w) => w.exercises.forEach((ex) => names.add(ex.name)))
    return Array.from(names).sort()
  }, [workouts])

  // Set default selected exercise
  const exerciseToShow = selectedExercise || allExercises[0] || ''

  // Last 8 weeks date ranges
  const weeks = useMemo(() => getLast8Weeks(), [])

  // Build weekly chart data for selected exercise
  const chartData = useMemo(() => {
    if (!exerciseToShow) return []

    return weeks.map((weekStart) => {
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekEnd.getDate() + 7)

      const weekWorkouts = workouts.filter((w) => {
        const d = new Date(w.date)
        return d >= weekStart && d < weekEnd
      })

      let maxWeight = 0
      let totalVolume = 0

      weekWorkouts.forEach((w) => {
        w.exercises
          .filter((ex) => ex.name === exerciseToShow)
          .forEach((ex) => {
            ex.sets.forEach((set) => {
              if (set.weight > maxWeight) maxWeight = set.weight
              totalVolume += set.reps * set.weight
            })
          })
      })

      return {
        week: getWeekLabel(weekStart),
        maxWeight: maxWeight || null,
        volume: totalVolume || null,
      }
    })
  }, [exerciseToShow, workouts, weeks])

  // Summary stats
  const stats = useMemo(() => {
    if (workouts.length === 0) return null

    // Personal record for selected exercise
    let pr = 0
    workouts.forEach((w) => {
      w.exercises
        .filter((ex) => ex.name === exerciseToShow)
        .forEach((ex) => {
          ex.sets.forEach((set) => {
            if (set.weight > pr) pr = set.weight
          })
        })
    })

    // Total workouts
    const totalWorkouts = workouts.length

    // Most trained muscle
    const muscleCounts = {}
    workouts.forEach((w) => {
      w.exercises.forEach((ex) => {
        muscleCounts[ex.muscleGroup] = (muscleCounts[ex.muscleGroup] || 0) + 1
      })
    })
    const mostTrained = Object.entries(muscleCounts).sort((a, b) => b[1] - a[1])[0]

    // Unit from last workout
    const lastUnit = workouts[workouts.length - 1]?.exercises[0]?.sets[0]?.unit || 'lbs'

    return { pr, totalWorkouts, mostTrained, lastUnit }
  }, [workouts, exerciseToShow])

  // All-time volume by muscle for bar chart
  const muscleVolumeData = useMemo(() => {
    const volumes = {}
    workouts.forEach((w) => {
      w.exercises.forEach((ex) => {
        const vol = ex.sets.reduce((s, set) => s + set.reps * set.weight, 0)
        volumes[ex.muscleGroup] = (volumes[ex.muscleGroup] || 0) + vol
      })
    })
    return Object.entries(volumes)
      .map(([muscle, volume]) => ({ muscle: `${MUSCLE_EMOJIS[muscle] || ''} ${muscle}`, volume }))
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 8)
  }, [workouts])

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Progress</h1>
        <p className="text-gray-400 text-sm mt-1">Track your gains over time</p>
      </div>

      {workouts.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <div className="text-6xl mb-4">📈</div>
          <p className="text-lg font-medium text-gray-400">No data yet</p>
          <p className="text-sm mt-1">Log some workouts to see your progress charts</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-dark-700 rounded-2xl p-4 border border-dark-500 text-center">
                <div className="text-2xl font-bold text-accent-400">
                  {stats.totalWorkouts}
                </div>
                <div className="text-xs text-gray-400 mt-1">Total Workouts</div>
              </div>
              <div className="bg-dark-700 rounded-2xl p-4 border border-dark-500 text-center">
                <div className="text-2xl font-bold text-green-400">
                  {stats.pr > 0 ? stats.pr : '–'}
                  {stats.pr > 0 && <span className="text-sm text-gray-500 ml-1">{stats.lastUnit}</span>}
                </div>
                <div className="text-xs text-gray-400 mt-1">PR ({exerciseToShow || 'N/A'})</div>
              </div>
              <div className="bg-dark-700 rounded-2xl p-4 border border-dark-500 text-center">
                <div className="text-xl font-bold text-yellow-400">
                  {stats.mostTrained ? MUSCLE_EMOJIS[stats.mostTrained[0]] || '💪' : '–'}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {stats.mostTrained ? stats.mostTrained[0] : 'Most Trained'}
                </div>
              </div>
            </div>
          )}

          {/* Exercise Selector */}
          <div className="bg-dark-700 rounded-2xl p-5 border border-dark-500">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Select Exercise
            </h2>
            <select
              value={exerciseToShow}
              onChange={(e) => setSelectedExercise(e.target.value)}
              className="w-full bg-dark-600 border border-dark-500 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-500 transition-colors appearance-none cursor-pointer"
            >
              {allExercises.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Max Weight Chart */}
          <div className="bg-dark-700 rounded-2xl p-5 border border-dark-500">
            <h2 className="text-base font-bold text-white mb-1">Max Weight Per Week</h2>
            <p className="text-xs text-gray-500 mb-4">{exerciseToShow} — last 8 weeks</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#22223b" />
                <XAxis
                  dataKey="week"
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  axisLine={{ stroke: '#22223b' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  axisLine={{ stroke: '#22223b' }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="maxWeight"
                  name="Max Weight"
                  stroke="#6c63ff"
                  strokeWidth={2.5}
                  dot={{ fill: '#6c63ff', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#8b85ff' }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Volume Chart */}
          <div className="bg-dark-700 rounded-2xl p-5 border border-dark-500">
            <h2 className="text-base font-bold text-white mb-1">Total Volume Per Week</h2>
            <p className="text-xs text-gray-500 mb-4">{exerciseToShow} — sets × reps × weight</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#22223b" />
                <XAxis
                  dataKey="week"
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  axisLine={{ stroke: '#22223b' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  axisLine={{ stroke: '#22223b' }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="volume"
                  name="Volume"
                  fill="#22c55e"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Muscle Volume Distribution */}
          {muscleVolumeData.length > 0 && (
            <div className="bg-dark-700 rounded-2xl p-5 border border-dark-500">
              <h2 className="text-base font-bold text-white mb-1">Volume by Muscle Group</h2>
              <p className="text-xs text-gray-500 mb-4">All-time total volume distribution</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={muscleVolumeData}
                  layout="vertical"
                  margin={{ top: 5, right: 5, bottom: 5, left: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#22223b" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                    axisLine={{ stroke: '#22223b' }}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="muscle"
                    type="category"
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="volume"
                    name="Volume"
                    fill="#f59e0b"
                    radius={[0, 4, 4, 0]}
                    maxBarSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
