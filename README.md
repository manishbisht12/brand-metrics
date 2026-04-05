# Smart Task Manager with Insights 

A modern, highly-polished vanilla JavaScript application for managing tasks, automatically classifying them, and generating real-time productivity insights. Built with a focus on UI/UX, responsive design, and clean, modular code.

## Features Implemented

1. **Task Management**: Create tasks with titles, priority levels (Low/Medium/High), and estimated hours. Mark as complete or delete.
2. **Persistent Storage**: Fully utilizes `localStorage` to save user data securely in the browser.
3. **Smart Categorization**: 
   - Tasks ≤ 2 hours are tagged as **Quick Tasks**.
   - Tasks > 2 hours are tagged as **Long Tasks**.
4. **Dynamic Productivity Insights**:
   - Calculates a real-time productivity score: `(Completed Task Time / Total Task Time) * 100`.
   - Displays logical statuses (**Poor** `< 40%`, **Average** `40-70%`, **Excellent** `> 70%`) with visual progress bars and dynamic colors.
5. **Async Simulation**: Simulates server delay (1-2 seconds logic) utilizing JS Promises. Features a premium glassmorphic loader state during saving.
6. **Advanced Filter & Search**: Instantly filter tasks by priority or search by title in real-time.
7. **Bonus: Dark Mode Toggle**: A seamless light/dark mode switch built with CSS variables to ensure perfect contrast on any device.

##  Assumptions Made
- The productivity metric makes the most sense if calculated based on *estimated hours completed* rather than simply count of tasks. This rewards users more fairly for finishing a 4-hour task vs a 10-minute task.
- When an empty task board is loaded, the productivity score logically rests at 0% with an empty state to direct the user.
- Assumed standard browser security settings where `localStorage` is accessible.
- Task search handles case-insensitive string matching.

## Time Taken
- Planning & architecture: ~15 mins
- UI/UX & CSS styling (Glassmorphism, Animations, Dark Mode): ~30 mins
- Core JS logic, State Management, and Data binding: ~35 mins
- Debouncing, Polish & QA: ~10 mins
- **Total Estimated Time**: ~1.5 hours

##  Technology Stack
- **HTML5**: Semantic and accessible markup.
- **CSS3**: Extensive use of CSS Variables (Custom properties) for theme management, Flexbox/Grid for layout, and modern UI touches (hover effects, SVG icons).
- **Vanilla JavaScript (ES6+)**: `async/await`, Promises, array methods, and event delegation. No external libraries or frameworks were used.

##  How to run
Simply open `index.html` in any modern web browser or use VSCode's Live Server extension. Everything runs locally in your browser.
