import { useState, useEffect } from 'react';
import { Plus, Trash2, Check, Circle, Search, Edit2, Calendar, Play, Pause, RotateCcw } from 'lucide-react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  notes?: string;
  recurring?: 'daily' | 'weekly' | 'monthly';
  lastCompleted?: number;
}

const categories = ['Work', 'Personal', 'Shopping', 'Health', 'Other'];
const priorities = ['low', 'medium', 'high'];

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCompleted, setFilterCompleted] = useState<'all' | 'completed' | 'pending'>('all');
  const [darkMode, setDarkMode] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [showNotes, setShowNotes] = useState<string | null>(null);
  const [notesValue, setNotesValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [selectedDueDate, setSelectedDueDate] = useState('');
  const [selectedRecurring, setSelectedRecurring] = useState<'daily' | 'weekly' | 'monthly' | ''>('');
  const [showTimer, setShowTimer] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle recurring tasks
  useEffect(() => {
    const checkRecurringTasks = () => {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      setTasks(currentTasks =>
        currentTasks.map(task => {
          if (task.recurring && task.completed && task.lastCompleted) {
            const lastCompleted = new Date(task.lastCompleted);
            let shouldReset = false;

            switch (task.recurring) {
              case 'daily':
                shouldReset = lastCompleted < today;
                break;
              case 'weekly':
                const weekAgo = new Date(today);
                weekAgo.setDate(today.getDate() - 7);
                shouldReset = lastCompleted < weekAgo;
                break;
              case 'monthly':
                const monthAgo = new Date(today);
                monthAgo.setMonth(today.getMonth() - 1);
                shouldReset = lastCompleted < monthAgo;
                break;
            }

            if (shouldReset) {
              return { ...task, completed: false, lastCompleted: undefined };
            }
          }
          return task;
        })
      );
    };

    checkRecurringTasks();
    const interval = setInterval(checkRecurringTasks, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const addTask = () => {
    if (inputValue.trim() === '') return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      text: inputValue,
      completed: false,
      createdAt: Date.now(),
      category: selectedCategory || undefined,
      priority: selectedPriority,
      dueDate: selectedDueDate || undefined,
      recurring: selectedRecurring || undefined,
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
    setSelectedCategory('');
    setSelectedDueDate('');
    setSelectedRecurring('');
    setSelectedPriority('medium');
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map(task =>
        task.id === id ? {
          ...task,
          completed: !task.completed,
          lastCompleted: !task.completed ? Date.now() : task.lastCompleted
        } : task
      )
    );
  };

  const startEditing = (task: Task) => {
    setEditingTask(task.id);
    setEditValue(task.text);
  };

  const saveEdit = () => {
    if (editingTask && editValue.trim()) {
      setTasks(
        tasks.map(task =>
          task.id === editingTask ? { ...task, text: editValue } : task
        )
      );
    }
    setEditingTask(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setEditValue('');
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || task.category === filterCategory;
    const matchesPriority = !filterPriority || task.priority === filterPriority;
    const matchesCompleted = filterCompleted === 'all' ||
      (filterCompleted === 'completed' && task.completed) ||
      (filterCompleted === 'pending' && !task.completed);
    return matchesSearch && matchesCategory && matchesPriority && matchesCompleted;
  });

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const toggleTaskSelection = (taskId: string) => {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedTasks(newSelected);
  };

  const exportTasks = () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `tasks-${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importTasks = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedTasks = JSON.parse(e.target?.result as string);
          if (Array.isArray(importedTasks)) {
            setTasks([...tasks, ...importedTasks]);
          }
        } catch (error) {
          alert('Invalid file format');
        }
      };
      reader.readAsText(file);
    }
    event.target.value = '';
  };

  const startTimer = () => {
    if (timerInterval) return;
    setIsTimerRunning(true);
    const interval = setInterval(() => {
      setTimerSeconds(prev => {
        if (prev === 0) {
          if (timerMinutes === 0) {
            // Timer finished
            clearInterval(interval);
            setIsTimerRunning(false);
            setTimerInterval(null);
            // Play notification sound (if supported)
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(' Timer Complete!', {
                body: 'Time for a break!',
                icon: '/favicon.ico'
              });
            }
            return 0;
          }
          setTimerMinutes(prev => prev - 1);
          return 59;
        }
        return prev - 1;
      });
    }, 1000);
    setTimerInterval(interval);
  };

  const pauseTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
    setIsTimerRunning(false);
  };

  const resetTimer = () => {
    pauseTimer();
    setTimerMinutes(25);
    setTimerSeconds(0);
  };

  const toggleTimer = () => {
    setShowTimer(!showTimer);
  };

  const selectAllTasks = () => {
    setSelectedTasks(new Set(filteredTasks.map(task => task.id)));
  };

  const clearSelection = () => {
    setSelectedTasks(new Set());
  };

  const bulkComplete = () => {
    setTasks(tasks.map(task =>
      selectedTasks.has(task.id) ? { ...task, completed: true } : task
    ));
    clearSelection();
  };

  const bulkDelete = () => {
    setTasks(tasks.filter(task => !selectedTasks.has(task.id)));
    clearSelection();
  };

  const bulkChangePriority = (priority: 'low' | 'medium' | 'high') => {
    setTasks(tasks.map(task =>
      selectedTasks.has(task.id) ? { ...task, priority } : task
    ));
    clearSelection();
  };

  const openNotes = (task: Task) => {
    setShowNotes(task.id);
    setNotesValue(task.notes || '');
  };

  const saveNotes = () => {
    if (showNotes) {
      setTasks(tasks.map(task =>
        task.id === showNotes ? { ...task, notes: notesValue } : task
      ));
    }
    setShowNotes(null);
    setNotesValue('');
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'a':
          e.preventDefault();
          selectAllTasks();
          break;
        case 'd':
          e.preventDefault();
          if (selectedTasks.size > 0) bulkDelete();
          break;
        case 'Enter':
          if (inputValue.trim()) {
            e.preventDefault();
            addTask();
          }
          break;
      }
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedTasks, inputValue]);

  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      if (timerInterval) {
        clearInterval(timerInterval);
      }
    };
  }, []);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  const completedCount = tasks.filter(task => task.completed).length;
  const totalCount = tasks.length;

  return (
    <div className={`min-h-screen transition-all duration-300 ${
      darkMode
        ? 'bg-slate-50 text-slate-900'
        : 'bg-white text-slate-900'
    }`}>
      <div className="container mx-auto px-6 py-8 max-w-4xl">

        <div className={`rounded-xl shadow-sm overflow-hidden border ${
          darkMode ? 'bg-white border-slate-200' : 'bg-white border-slate-200'
        }`}>
          {/* Header */}
          <div className={`px-6 py-6 border-b ${
            darkMode ? 'bg-slate-50 border-slate-200' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <h1 className="text-2xl font-semibold text-slate-900">
                  Tasks
                </h1>
                <p className="text-slate-600 text-sm">
                  {completedCount} of {totalCount} completed
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={toggleTimer}
                  className={`p-2 rounded-md transition-colors ${
                    darkMode ? 'hover:bg-slate-100' : 'hover:bg-slate-100'
                  }`}
                  title="Pomodoro Timer"
                >
                  <span className="text-base">⏱️</span>
                </button>
                <button
                  onClick={toggleDarkMode}
                  className={`p-2 rounded-md transition-colors ${
                    darkMode ? 'hover:bg-slate-100' : 'hover:bg-slate-100'
                  }`}
                >
                  {darkMode ?
                    <span className="text-base">☀️</span> :
                    <span className="text-base">🌙</span>
                  }
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Search and Filters */}
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-64 relative">
                  <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search tasks..."
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-3">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent min-w-40"
                  >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>

                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent min-w-40"
                  >
                    <option value="">All Priorities</option>
                    {priorities.map(pri => (
                      <option key={pri} value={pri}>
                        {pri.charAt(0).toUpperCase() + pri.slice(1)}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filterCompleted}
                    onChange={(e) => setFilterCompleted(e.target.value as any)}
                    className="px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent min-w-40"
                  >
                    <option value="all">All Tasks</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bulk Actions and Export/Import */}
            <div className="mb-6 flex flex-wrap gap-3 items-center">
              <div className="flex gap-2">
                <button
                  onClick={selectAllTasks}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  Select All
                </button>
                {selectedTasks.size > 0 && (
                  <>
                    <button
                      onClick={clearSelection}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    >
                      Clear ({selectedTasks.size})
                    </button>
                    <button
                      onClick={bulkComplete}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Complete Selected
                    </button>
                    <button
                      onClick={bulkDelete}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Delete Selected
                    </button>
                    <select
                      onChange={(e) => bulkChangePriority(e.target.value as any)}
                      className={`px-3 py-2 border-2 rounded-lg focus:outline-none focus:border-blue-500 transition-colors ${
                        darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200'
                      }`}
                      defaultValue=""
                    >
                      <option value="" disabled>Change Priority</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </>
                )}
              </div>
              <div className="flex gap-2 ml-auto">
                <button
                  onClick={exportTasks}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  Export Tasks
                </button>
                <label className={`px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
                  darkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300'
                }`}>
                  Import Tasks
                  <input
                    type="file"
                    accept=".json"
                    onChange={importTasks}
                    className="hidden"
                  />
                </label>
              </div>
            </div>



            {/* Pomodoro Timer */}
            {showTimer && (
              <div className="mb-6 p-6 bg-slate-50 rounded-lg border border-slate-200">
                <div className="text-center space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-slate-900">Pomodoro Timer</h3>
                    <div className="text-4xl font-mono font-bold text-slate-700">
                      {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                    </div>
                  </div>

                  <div className="flex justify-center gap-3">
                    <button
                      onClick={isTimerRunning ? pauseTimer : startTimer}
                      className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                        isTimerRunning
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isTimerRunning ? <Pause size={16} /> : <Play size={16} />}
                        {isTimerRunning ? 'Pause' : 'Start'}
                      </span>
                    </button>

                    <button
                      onClick={resetTimer}
                      className="px-6 py-2 rounded-lg font-medium bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <RotateCcw size={16} />
                        Reset
                      </span>
                    </button>
                  </div>

                  <p className="text-sm text-slate-600">
                    Focus for 25 minutes, then take a 5-minute break
                  </p>
                </div>
              </div>
            )}
            <div className="mb-8 space-y-4">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add a new task..."
                  className={`flex-1 px-4 py-3 border-2 rounded-lg focus:outline-none focus:border-blue-500 transition-colors ${
                    darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'border-gray-200'
                  }`}
                />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`px-4 py-3 border-2 rounded-lg focus:outline-none focus:border-blue-500 transition-colors ${
                    darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200'
                  }`}
                >
                  <option value="">Category</option>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value as any)}
                  className={`px-4 py-3 border-2 rounded-lg focus:outline-none focus:border-blue-500 transition-colors ${
                    darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200'
                  }`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <input
                  type="date"
                  value={selectedDueDate}
                  onChange={(e) => setSelectedDueDate(e.target.value)}
                  className={`px-4 py-3 border-2 rounded-lg focus:outline-none focus:border-blue-500 transition-colors ${
                    darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200'
                  }`}
                />
                <select
                  value={selectedRecurring}
                  onChange={(e) => setSelectedRecurring(e.target.value as any)}
                  className={`px-4 py-3 border-2 rounded-lg focus:outline-none focus:border-blue-500 transition-colors ${
                    darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200'
                  }`}
                >
                  <option value="">No Repeat</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
                <button
                  onClick={addTask}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-md hover:shadow-lg"
                >
                  <Plus size={20} />
                  Add
                </button>
              </div>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="text-center py-16">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <Circle size={32} className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                </div>
                <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {tasks.length === 0 ? 'No tasks yet. Add one above!' : 'No tasks match your filters.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`group flex items-center gap-3 p-4 rounded-lg transition-all border-2 ${
                      selectedTasks.has(task.id)
                        ? (darkMode ? 'bg-blue-900 border-blue-600' : 'bg-blue-50 border-blue-300')
                        : darkMode
                        ? 'bg-gray-700 hover:bg-gray-600 border-gray-600 hover:border-gray-500'
                        : 'bg-gray-50 hover:bg-gray-100 border-transparent hover:border-gray-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTasks.has(task.id)}
                      onChange={() => toggleTaskSelection(task.id)}
                      className="flex-shrink-0 w-4 h-4"
                    />
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all hover:border-blue-600 ${
                        task.completed ? 'border-green-500 bg-green-500' : 'border-gray-400'
                      }`}
                    >
                      {task.completed && (
                        <Check size={16} className="text-white" />
                      )}
                    </button>

                    <div className="flex-1">
                      {editingTask === task.id ? (
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') saveEdit();
                            if (e.key === 'Escape') cancelEdit();
                          }}
                          onBlur={saveEdit}
                          className={`w-full px-2 py-1 border rounded focus:outline-none ${
                            darkMode ? 'bg-gray-600 border-gray-500 text-white' : 'border-gray-300'
                          }`}
                          autoFocus
                        />
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-lg cursor-pointer ${
                              task.completed
                                ? (darkMode ? 'text-gray-500 line-through' : 'text-gray-400 line-through')
                                : (darkMode ? 'text-white' : 'text-gray-800')
                            }`}
                            onDoubleClick={() => startEditing(task)}
                          >
                            {task.text}
                          </span>
                          {task.category && (
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              task.category === 'Work' ? 'bg-blue-100 text-blue-800' :
                              task.category === 'Personal' ? 'bg-green-100 text-green-800' :
                              task.category === 'Shopping' ? 'bg-purple-100 text-purple-800' :
                              task.category === 'Health' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {task.category}
                            </span>
                          )}
                          {task.priority && (
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              task.priority === 'high' ? 'bg-red-100 text-red-800' :
                              task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {task.priority}
                            </span>
                          )}
                          {task.recurring && (
                            <span className={`px-2 py-1 text-xs rounded-full bg-indigo-100 text-indigo-800`}>
                              {task.recurring}
                            </span>
                          )}
                          {task.dueDate && (
                            <span className={`flex items-center gap-1 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                              <Calendar size={14} />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openNotes(task)}
                        className={`p-1 rounded hover:bg-gray-200 ${darkMode ? 'hover:bg-gray-600' : ''}`}
                        title="Add/View notes"
                      >
                        📝
                      </button>
                      <button
                        onClick={() => startEditing(task)}
                        className={`p-1 rounded hover:bg-gray-200 ${darkMode ? 'hover:bg-gray-600' : ''}`}
                      >
                        <Edit2 size={16} className={darkMode ? 'text-gray-400' : 'text-gray-600'} />
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={`text-center mt-12 text-sm font-medium ${
          darkMode ? 'text-gray-400' : 'text-gray-500'
        } space-y-2`}>
          <div className="flex items-center justify-center space-x-6 flex-wrap">
            <span className="flex items-center space-x-1">
              <span className="text-purple-400">💾</span>
              <span>Auto-saved</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="text-blue-400">✏️</span>
              <span>Double-click to edit</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="text-green-400">🎯</span>
              <span>Use filters</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="text-orange-400">⌨️</span>
              <span>Ctrl+A / Ctrl+D</span>
            </span>
          </div>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mt-4`}>
            Made with ❤️ for productivity lovers
          </div>
        </div>
      </div>

      {/* Notes Modal */}
      {showNotes && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={`w-full max-w-lg rounded-3xl shadow-2xl backdrop-blur-xl border border-white/20 ${
            darkMode ? 'bg-white/10' : 'bg-white/90'
          } p-8 transform transition-all duration-300 scale-100`}>
            <div className="space-y-6">
              <div className="text-center">
                <h3 className={`text-2xl font-bold ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}>📝 Task Notes</h3>
                <p className={`text-sm mt-2 ${
                  darkMode ? 'text-gray-300' : 'text-gray-600'
                }`}>Add detailed information for this task</p>
              </div>

              <textarea
                value={notesValue}
                onChange={(e) => setNotesValue(e.target.value)}
                placeholder="✨ Write your notes here..."
                className={`w-full h-40 p-4 rounded-2xl border-0 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all duration-300 resize-none ${
                  darkMode
                    ? 'bg-white/10 text-white placeholder-gray-400 border border-white/20 focus:bg-white/15'
                    : 'bg-white/70 text-gray-900 placeholder-gray-500 border border-gray-200/50 focus:bg-white/90'
                } shadow-lg`}
                autoFocus
              />

              <div className="flex gap-4 justify-end">
                <button
                  onClick={() => setShowNotes(null)}
                  className={`px-6 py-3 rounded-2xl font-medium transition-all duration-300 hover:scale-105 ${
                    darkMode
                      ? 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                      : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                  } backdrop-blur-sm`}
                >
                  Cancel
                </button>
                <button
                  onClick={saveNotes}
                  className="group relative px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-2xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-2xl"
                >
                  <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative">💾 Save Notes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
