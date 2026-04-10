import { useState, useEffect, useRef } from 'react'

const TIMER_OPTIONS = [30, 60, 90, 120, 180]

export default function RestTimer({ isActive, onComplete, onSkip, defaultDuration = 60 }) {
  const [duration, setDuration] = useState(defaultDuration)
  const [timeLeft, setTimeLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (isActive) {
      setTimeLeft(duration)
      setRunning(true)
    } else {
      setRunning(false)
      setTimeLeft(0)
      clearInterval(intervalRef.current)
    }
  }, [isActive, duration])

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            onComplete && onComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, onComplete])

  const handleSkip = () => {
    clearInterval(intervalRef.current)
    setRunning(false)
    setTimeLeft(0)
    onSkip && onSkip()
  }

  const handleDurationChange = (newDuration) => {
    setDuration(newDuration)
    if (running) {
      clearInterval(intervalRef.current)
      setTimeLeft(newDuration)
      setRunning(true)
    }
  }

  const radius = 54
  const circumference = 2 * Math.PI * radius
  const progress = duration > 0 ? timeLeft / duration : 0
  const strokeDashoffset = circumference * (1 - progress)

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const getTimerColor = () => {
    if (progress > 0.5) return '#22c55e'
    if (progress > 0.25) return '#f59e0b'
    return '#ef4444'
  }

  if (!isActive) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
      <div className="bg-dark-700 rounded-2xl p-8 flex flex-col items-center gap-6 shadow-2xl border border-dark-500 w-80">
        <h2 className="text-xl font-bold text-white tracking-wide">Rest Timer</h2>

        {/* Circular Timer */}
        <div className="relative flex items-center justify-center">
          <svg width="140" height="140" className="-rotate-90">
            {/* Background circle */}
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#22223b"
              strokeWidth="8"
            />
            {/* Progress circle */}
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={getTimerColor()}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="timer-ring"
              style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl font-bold text-white tabular-nums">{formatTime(timeLeft)}</span>
            <span className="text-xs text-gray-400 mt-1">remaining</span>
          </div>
        </div>

        {/* Duration Selector */}
        <div className="flex gap-2">
          {TIMER_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => handleDurationChange(opt)}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
                duration === opt
                  ? 'bg-accent-500 text-white'
                  : 'bg-dark-600 text-gray-400 hover:bg-dark-500 hover:text-white'
              }`}
            >
              {opt}s
            </button>
          ))}
        </div>

        {/* Skip Button */}
        <button
          onClick={handleSkip}
          className="w-full py-3 rounded-xl bg-dark-600 hover:bg-dark-500 text-gray-300 hover:text-white font-semibold transition-all border border-dark-500 hover:border-accent-500"
        >
          Skip Rest
        </button>

        <p className="text-xs text-gray-500 text-center">
          Take a breather! Your next set is waiting.
        </p>
      </div>
    </div>
  )
}
