import React, { useState, useEffect } from 'react';

const ExerciseList = () => {
  const [exercises, setExercises] = useState([]);

  useEffect(() => {
    // Fetch exercise data (replace with actual API or data source)
    const fetchExercises = async () => {
      const data = [
        { muscle: 'Chest', exercises: ['Bench Press', 'Push-ups', 'Chest Fly'] },
        { muscle: 'Back', exercises: ['Pull-ups', 'Deadlifts', 'Bent-over Rows'] },
        { muscle: 'Legs', exercises: ['Squats', 'Lunges', 'Leg Press'] },
        { muscle: 'Arms', exercises: ['Bicep Curls', 'Tricep Dips', 'Hammer Curls'] },
        { muscle: 'Shoulders', exercises: ['Overhead Press', 'Lateral Raises', 'Front Raises'] },
        { muscle: 'Core', exercises: ['Plank', 'Crunches', 'Russian Twists'] },
      ];
      setExercises(data);
    };

    fetchExercises();
  }, []);

  return (
    <div>
      <h2>Exercise List</h2>
      {exercises.map((group, index) => (
        <div key={index}>
          <h3>{group.muscle}</h3>
          <ul>
            {group.exercises.map((exercise, idx) => (
              <li key={idx}>{exercise}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default ExerciseList;