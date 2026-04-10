# Fitness App

## Overview
The Fitness App is a React-based application designed to help users track their workouts, monitor progress, and manage rest times. Built with Vite for fast development and optimized performance.

## Features
- **Workout Tab**: Log and manage your workout routines.
- **Progress Tab**: Visualize your fitness progress over time.
- **History Tab**: Review past workouts and achievements.
- **Rest Timer**: Stay on track with built-in rest timers.

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```bash
   cd Fitness-App
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

## Usage

1. Start the development server:
   ```bash
   npm run dev
   ```
2. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

## Testing

Run the test suite to ensure everything is working correctly:
```bash
npm test
```

## Project Structure
```
Fitness-App/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── __tests__/
│   │   └── app.test.js
│   ├── components/
│   │   ├── HistoryTab.jsx
│   │   ├── ProgressTab.jsx
│   │   ├── RestTimer.jsx
│   │   └── WorkoutTab.jsx
│   └── hooks/
│       └── useLocalStorage.js
```

## Contributing

1. Fork the repository.
2. Create a new branch:
   ```bash
   git checkout -b feature-name
   ```
3. Commit your changes:
   ```bash
   git commit -m "Add feature"
   ```
4. Push to the branch:
   ```bash
   git push origin feature-name
   ```
5. Open a pull request.

## License
This project is licensed under the MIT License.