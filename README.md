# Todo Web App

A modern, feature-rich todo application built with React, TypeScript, and Tailwind CSS. This clean and minimal todo app helps you stay organized with advanced features like categories, priorities, due dates, search, filters, and a built-in Pomodoro timer.

## ✨ Features

### Core Functionality
- ✅ Add, edit, and delete tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Persistent storage using localStorage
- ✅ Clean, minimal design

### Advanced Features
- 🏷️ **Categories**: Organize tasks by Work, Personal, Shopping, Health, or Other
- 🎯 **Priorities**: Set tasks as Low, Medium, or High priority
- 📅 **Due Dates**: Set deadlines for your tasks
- 🔍 **Search & Filters**: Find tasks quickly with search and filter by category, priority, or status
- 🌙 **Dark Mode**: Toggle between light and dark themes
- ⏱️ **Pomodoro Timer**: Built-in 25-minute focus timer with start/pause/reset controls
- 🔄 **Recurring Tasks**: Set tasks to repeat daily, weekly, or monthly
- 📝 **Task Notes**: Add detailed notes to any task
- 📦 **Bulk Operations**: Select multiple tasks for batch complete, delete, or priority changes
- 📥📤 **Import/Export**: Export tasks to JSON and import them back
- ⌨️ **Keyboard Shortcuts**: Use Ctrl+A to select all, Ctrl+D to delete selected tasks

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd todo-web-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 📁 Project Structure

```
src/
├── App.tsx          # Main application component
├── index.css        # Global styles and Tailwind imports
├── main.tsx         # React application entry point
└── vite-env.d.ts    # Vite environment types
```

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: React hooks (useState, useEffect)
- **Data Persistence**: localStorage
- **Backend Ready**: Supabase integration prepared (optional)

## 🎨 Design Philosophy

This todo app follows a clean, minimal design philosophy:
- Simple white and slate color scheme
- Clean typography and spacing
- Subtle shadows and borders
- Focus on functionality over flashy visuals
- Responsive design that works on all devices

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## 📱 Usage

### Adding Tasks
1. Type your task in the input field
2. Optionally select a category, priority, due date, and recurrence
3. Click the "Add" button or press Enter

### Managing Tasks
- Click the circle icon to mark tasks as complete
- Double-click task text to edit inline
- Use the search bar to find specific tasks
- Filter by category, priority, or completion status

### Using the Pomodoro Timer
1. Click the timer icon in the header
2. Click "Start" to begin a 25-minute focus session
3. Use "Pause" to pause and "Reset" to restart the timer

### Bulk Operations
1. Check the boxes next to tasks to select them
2. Use the bulk action buttons to complete, delete, or change priority of selected tasks

### Exporting/Importing Tasks
- Click "Export Tasks" to download your tasks as a JSON file
- Click "Import Tasks" to upload and merge tasks from a JSON file

## 🌟 Key Features in Detail

### Task Properties
Each task can have:
- **Text**: The main task description
- **Category**: Work, Personal, Shopping, Health, or Other
- **Priority**: Low, Medium, or High
- **Due Date**: Optional deadline
- **Notes**: Additional details or context
- **Recurring**: Daily, weekly, or monthly repetition

### Smart Filtering
- Search by task text
- Filter by category, priority, or completion status
- Combine multiple filters for precise task finding

### Pomodoro Technique
The built-in timer follows the Pomodoro Technique:
- 25 minutes of focused work
- Short breaks between sessions
- Helps maintain productivity and prevent burnout

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.


**Stay organized and productive!** 📝✨