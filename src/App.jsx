import { useState, useEffect } from 'react';
import './App.css';

function App() {
  // All states in one place
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('personal');
  const [filter, setFilter] = useState('all');
  const [theme, setTheme] = useState('light');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  
  // Categories data
  const categories = [
    { id: 'personal', name: 'Personal', color: '#3b82f6' },
    { id: 'work', name: 'Work', color: '#10b981' },
    { id: 'shopping', name: 'Shopping', color: '#8b5cf6' },
    { id: 'health', name: 'Health', color: '#ef4444' },
    { id: 'learning', name: 'Learning', color: '#f59e0b' }
  ];

  // Load tasks and theme from localStorage
  useEffect(() => {
    const savedTasks = JSON.parse(localStorage.getItem('myPortfolioTasks'));
    const savedTheme = localStorage.getItem('taskManagerTheme') || 'light';
    
    if (savedTasks) setTasks(savedTasks);
    setTheme(savedTheme);
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem('myPortfolioTasks', JSON.stringify(tasks));
  }, [tasks]);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskManagerTheme', theme);
  }, [theme]);

  // ========== ALL CRUD OPERATIONS ==========
  
  // Add new task
  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    
    const selectedCategory = categories.find(cat => cat.id === category);
    
    const newTaskObject = {
      id: Date.now(),
      text: newTask,
      completed: false,
      createdAt: new Date().toISOString(),
      dueDate: dueDate || null,
      priority: priority,
      category: selectedCategory || categories[0]
    };
    
    setTasks([...tasks, newTaskObject]);
    setNewTask('');
    setDueDate('');
    setPriority('medium');
  };

  // Toggle task completion
  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  // Start editing a task
  const startEdit = (id, text) => {
    setEditingId(id);
    setEditText(text);
  };

  // Save edited task
  const saveEdit = (id) => {
    if (editText.trim()) {
      setTasks(tasks.map(task => 
        task.id === id ? { ...task, text: editText } : task
      ));
    }
    setEditingId(null);
    setEditText('');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  // Export tasks to JSON
  const exportToJSON = () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `tasks-${new Date().toISOString().split('T')[0]}.json`);
    linkElement.click();
  };

  // Export tasks to CSV
  const exportToCSV = () => {
    const headers = ['Task', 'Status', 'Category', 'Priority', 'Due Date', 'Created'];
    const rows = tasks.map(task => [
      `"${task.text}"`,
      task.completed ? 'Completed' : 'Pending',
      task.category.name,
      task.priority,
      task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date',
      new Date(task.createdAt).toLocaleDateString()
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `tasks-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Import tasks from file
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedTasks = JSON.parse(event.target.result);
        if (Array.isArray(importedTasks)) {
          setTasks(importedTasks);
          alert(`Successfully imported ${importedTasks.length} tasks!`);
        }
      } catch (error) {
        alert('Error importing file. Please ensure it\'s a valid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  // Filter tasks based on current filter
  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    if (filter === 'personal') return task.category.id === 'personal';
    if (filter === 'work') return task.category.id === 'work';
    return true;
  });

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <div className="app-container">
      {/* Header with Theme Toggle */}
      <header>
        <div className="header-top">
          <h1>🎯 Enhanced Task Manager</h1>
          <button 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="theme-toggle"
          >
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>
        <p>A professional React app with all features</p>
        
        {/* Statistics */}
        <div className="stats">
          <div className="stat-item">
            <span className="stat-number">{totalTasks}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{pendingTasks}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{completedTasks}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </header>

      <main>
        {/* Task Input Form */}
        <form onSubmit={addTask} className="task-form">
          <div className="form-row">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="What needs to be done?"
              className="task-input"
            />
            <button type="submit" className="add-button">
              Add Task
            </button>
          </div>
          
          <div className="form-options">
            {/* Priority Selector */}
            <select 
              value={priority} 
              onChange={(e) => setPriority(e.target.value)}
              className="priority-select"
            >
              <option value="low">⬇ Low Priority</option>
              <option value="medium">⚡ Medium Priority</option>
              <option value="high">❗ High Priority</option>
            </select>
            
            {/* Due Date Picker */}
            <div className="date-picker-container">
              <button 
                type="button"
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="date-toggle-btn"
              >
                📅 {dueDate ? new Date(dueDate).toLocaleDateString() : 'Add Due Date'}
              </button>
              
              {showDatePicker && (
                <div className="date-picker-popup">
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="date-input"
                  />
                  <button 
                    type="button"
                    onClick={() => setDueDate('')}
                    className="clear-date-btn"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
            
            {/* Category Selector */}
            <div className="category-buttons">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`category-btn ${category === cat.id ? 'active' : ''}`}
                  style={{ backgroundColor: category === cat.id ? cat.color : 'transparent' }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Filter Buttons */}
        <div className="filter-bar">
          <button 
            onClick={() => setFilter('all')}
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          >
            All ({totalTasks})
          </button>
          <button 
            onClick={() => setFilter('active')}
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          >
            Active ({pendingTasks})
          </button>
          <button 
            onClick={() => setFilter('completed')}
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          >
            Completed ({completedTasks})
          </button>
          <button 
            onClick={() => setFilter('personal')}
            className={`filter-btn ${filter === 'personal' ? 'active' : ''}`}
          >
            Personal
          </button>
          <button 
            onClick={() => setFilter('work')}
            className={`filter-btn ${filter === 'work' ? 'active' : ''}`}
          >
            Work
          </button>
        </div>

        {/* Task List */}
        <ul className="task-list">
          {filteredTasks.length === 0 ? (
            <p className="no-tasks">No tasks found. Add one above! 🚀</p>
          ) : (
            filteredTasks.map(task => (
              <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                {editingId === task.id ? (
                  // Edit Mode
                  <div className="edit-mode">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="edit-input"
                      autoFocus
                    />
                    <div className="edit-buttons">
                      <button onClick={() => saveEdit(task.id)} className="save-btn">
                        Save
                      </button>
                      <button onClick={cancelEdit} className="cancel-btn">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <label className="task-label">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                        className="task-checkbox"
                      />
                      <span 
                        className="task-text"
                        onDoubleClick={() => startEdit(task.id, task.text)}
                      >
                        {task.text}
                      </span>
                      
                      {task.dueDate && (
                        <span className="due-date">
                          📅 {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      
                      <span className={`priority-badge ${task.priority}`}>
                        {task.priority === 'high' && '❗'}
                        {task.priority === 'medium' && '⚡'}
                        {task.priority === 'low' && '⬇'}
                        {task.priority}
                      </span>
                      
                      <span 
                        className="category-badge" 
                        style={{ backgroundColor: task.category.color }}
                      >
                        {task.category.name}
                      </span>
                    </label>
                    
                    <button onClick={() => deleteTask(task.id)} className="delete-button">
                      ×
                    </button>
                  </>
                )}
              </li>
            ))
          )}
        </ul>

        {/* Export/Import Section */}
        <div className="export-import-section">
          <div className="export-buttons">
            <button onClick={exportToJSON} className="export-btn">
              📥 Export as JSON
            </button>
            <button onClick={exportToCSV} className="export-btn">
              📥 Export as CSV
            </button>
          </div>
          
          <label className="import-btn">
            📤 Import Tasks
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </main>
    </div>
  );
}

export default App;