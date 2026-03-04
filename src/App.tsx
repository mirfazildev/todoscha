import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, ListTodo, Calendar, Filter, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = 'all' | 'active' | 'completed';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('minimalist-tasks-todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    localStorage.setItem('minimalist-tasks-todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTodos([newTodo, ...todos]);
    setInputValue('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active': return todos.filter(t => !t.completed);
      case 'completed': return todos.filter(t => t.completed);
      default: return todos;
    }
  }, [todos, filter]);

  const stats = useMemo(() => ({
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
    percent: todos.length === 0 ? 0 : Math.round((todos.filter(t => t.completed).length / todos.length) * 100)
  }), [todos]);

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl">
        {/* Header Section */}
        <header className="mb-12 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <ListTodo size={20} />
              <span className="text-xs font-semibold uppercase tracking-widest">Task Manager</span>
            </div>
            <h1 className="text-4xl font-light tracking-tight text-zinc-900">
              Minimalist <span className="font-medium">Tasks</span>
            </h1>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-3xl font-light text-zinc-400">{stats.percent}%</div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Completed</div>
          </div>
        </header>

        {/* Input Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-zinc-200/50 p-2 mb-8 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
          <form onSubmit={addTodo} className="flex items-center">
            <div className="pl-4 text-zinc-400">
              <Plus size={20} />
            </div>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="What needs to be done?"
              className="flex-1 py-4 px-4 bg-transparent border-none focus:ring-0 text-zinc-800 placeholder:text-zinc-300 text-lg"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="bg-zinc-900 text-white px-6 py-3 rounded-2xl font-medium text-sm hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all mr-1"
            >
              Add
            </button>
          </form>
        </div>

        {/* Stats & Filter Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex gap-1 bg-zinc-200/50 p-1 rounded-xl">
            {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  filter === f 
                    ? 'bg-white text-zinc-900 shadow-sm' 
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-4 text-xs font-medium text-zinc-400">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              {stats.active} Active
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
              {stats.completed} Done
            </div>
          </div>
        </div>

        {/* Todo List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTodos.length > 0 ? (
              filteredTodos.map((todo) => (
                <motion.div
                  key={todo.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`group bg-white border border-zinc-200/60 rounded-2xl p-4 flex items-center gap-4 transition-all hover:border-emerald-200 hover:shadow-md hover:shadow-emerald-500/5 ${
                    todo.completed ? 'opacity-60' : ''
                  }`}
                >
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`transition-colors ${
                      todo.completed ? 'text-emerald-500' : 'text-zinc-300 hover:text-emerald-400'
                    }`}
                  >
                    {todo.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`text-zinc-800 transition-all truncate ${
                      todo.completed ? 'line-through text-zinc-400' : ''
                    }`}>
                      {todo.text}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Calendar size={10} className="text-zinc-300" />
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {new Date(todo.createdAt).toLocaleDateString(undefined, { 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-100 text-zinc-300 mb-4">
                  <Filter size={32} />
                </div>
                <h3 className="text-zinc-900 font-medium">No tasks found</h3>
                <p className="text-zinc-400 text-sm mt-1">
                  {filter === 'all' 
                    ? "You're all caught up! Add a task to get started." 
                    : `No ${filter} tasks to show.`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        <footer className="mt-12 pt-8 border-t border-zinc-200 text-center">
          <p className="text-xs text-zinc-400 font-medium uppercase tracking-widest">
            Focused on what matters
          </p>
        </footer>
      </div>
    </div>
  );
}
