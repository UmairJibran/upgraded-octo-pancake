'use client';

import { useState, useEffect, useCallback } from 'react';
import { Todo, TodoFilter, CreateTodoRequest } from '@/types/todo';
import { TodoList } from '@/components/TodoList';
import { TodoForm } from '@/components/TodoForm';
import { FilterBar } from '@/components/FilterBar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, AlertTriangle, Trash2, CheckCheck, X } from 'lucide-react';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filteredTodos, setFilteredTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<TodoFilter>({ status: 'all' });
  const [loading, setLoading] = useState(true);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/todos');
      if (response.ok) {
        const data = await response.json();
        setTodos(data.data?.todos || []);
        setError(null);
      } else {
        setError('Failed to load todos. Please refresh the page.');
      }
    } catch (error) {
      console.error('Failed to fetch todos:', error);
      setError('Failed to load todos. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = useCallback(() => {
    const todosArray = Array.isArray(todos) ? todos : [];
    let filtered = [...todosArray];

    // Status filter
    if (filter.status === 'completed') {
      filtered = filtered.filter(todo => todo.completed);
    } else if (filter.status === 'pending') {
      filtered = filtered.filter(todo => !todo.completed);
    }

    // Priority filter
    if (filter.priority) {
      filtered = filtered.filter(todo => todo.priority === filter.priority);
    }

    // Category filter
    if (filter.category) {
      filtered = filtered.filter(todo => 
        todo.category?.toLowerCase().includes(filter.category!.toLowerCase())
      );
    }

    // Search filter
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(searchTerm) ||
        todo.description?.toLowerCase().includes(searchTerm)
      );
    }

    setFilteredTodos(filtered);
  }, [todos, filter]);

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  // Apply filters whenever todos or filter changes
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleCreateTodo = async (todoData: CreateTodoRequest) => {
    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(todoData),
      });

      if (response.ok) {
        const data = await response.json();
        setTodos(prev => [data.data, ...prev]);
      }
    } catch (error) {
      console.error('Failed to create todo:', error);
    }
  };

  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });

      if (response.ok) {
        setTodos(prev => 
          prev.map(todo => 
            todo.id === id 
              ? { ...todo, completed, updatedAt: new Date() }
              : todo
          )
        );
      }
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setShowEditDialog(true);
  };

  const handleUpdateTodo = async (todoData: CreateTodoRequest) => {
    if (!editingTodo) return;

    try {
      const response = await fetch(`/api/todos/${editingTodo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(todoData),
      });

      if (response.ok) {
        const data = await response.json();
        setTodos(prev => 
          prev.map(todo => 
            todo.id === editingTodo.id ? data.data : todo
          )
        );
        setEditingTodo(null);
        setShowEditDialog(false);
      }
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    if (!confirm('Are you sure you want to delete this todo?')) return;

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTodos(prev => prev.filter(todo => todo.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete todo:', error);
      setError('Failed to delete todo. Please try again.');
    }
  };

  // Bulk Operations
  const handleMarkAllComplete = async () => {
    const todosArray = Array.isArray(todos) ? todos : [];
    const pendingTodos = todosArray.filter(todo => !todo.completed);
    if (pendingTodos.length === 0) return;

    if (!confirm(`Mark all ${pendingTodos.length} pending todos as complete?`)) return;

    try {
      setBulkLoading(true);
      setError(null);

      const response = await fetch('/api/todos/bulk/completed', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          todoIds: pendingTodos.map(todo => todo.id),
          completed: true 
        }),
      });

      if (response.ok) {
        setTodos(prev => 
          prev.map(todo => 
            pendingTodos.some(pending => pending.id === todo.id)
              ? { ...todo, completed: true, updatedAt: new Date() }
              : todo
          )
        );
      } else {
        setError('Failed to mark todos as complete. Please try again.');
      }
    } catch (error) {
      console.error('Failed to mark all complete:', error);
      setError('Failed to mark todos as complete. Please try again.');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleDeleteCompleted = async () => {
    const todosArray = Array.isArray(todos) ? todos : [];
    const completedTodosList = todosArray.filter(todo => todo.completed);
    if (completedTodosList.length === 0) return;

    if (!confirm(`Delete all ${completedTodosList.length} completed todos? This cannot be undone.`)) return;

    try {
      setBulkLoading(true);
      setError(null);

      const deletePromises = completedTodosList.map(todo =>
        fetch(`/api/todos/${todo.id}`, { method: 'DELETE' })
      );

      const results = await Promise.allSettled(deletePromises);
      const successCount = results.filter(result => result.status === 'fulfilled').length;

      if (successCount > 0) {
        setTodos(prev => prev.filter(todo => !todo.completed));
        
        if (successCount < completedTodosList.length) {
          setError(`Deleted ${successCount} of ${completedTodosList.length} completed todos. Some may have failed.`);
        }
      } else {
        setError('Failed to delete completed todos. Please try again.');
      }
    } catch (error) {
      console.error('Failed to delete completed todos:', error);
      setError('Failed to delete completed todos. Please try again.');
    } finally {
      setBulkLoading(false);
    }
  };

  // Stats calculation
  const todosArray = Array.isArray(todos) ? todos : [];
  const totalTodos = todosArray.length;
  const completedTodos = todosArray.filter(todo => todo.completed).length;
  const pendingTodos = totalTodos - completedTodos;
  const overdueTodos = todosArray.filter(todo => {
    if (!todo.dueDate || todo.completed) return false;
    return new Date(todo.dueDate) < new Date();
  }).length;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">Todo App</h1>
          <p className="text-gray-600">Manage your tasks with Next.js serverless functions</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTodos}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{pendingTodos}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{completedTodos}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                Overdue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{overdueTodos}</div>
            </CardContent>
          </Card>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-800">
              <X className="h-4 w-4" />
              <span>{error}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Header with Actions */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-2xl font-semibold text-gray-900">Your Todos</h2>
            <div className="flex flex-wrap gap-2">
              <TodoForm onSubmit={handleCreateTodo} />
              
              {/* Bulk Operations */}
              {pendingTodos > 0 && (
                <Button
                  variant="outline"
                  onClick={handleMarkAllComplete}
                  disabled={bulkLoading}
                  className="gap-2"
                >
                  <CheckCheck className="h-4 w-4" />
                  Mark All Complete ({pendingTodos})
                </Button>
              )}
              
              {completedTodos > 0 && (
                <Button
                  variant="outline"
                  onClick={handleDeleteCompleted}
                  disabled={bulkLoading}
                  className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Completed ({completedTodos})
                </Button>
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          {totalTodos > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Progress</span>
                <span>{completedTodos} of {totalTodos} completed</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className={`bg-green-600 h-2 rounded-full transition-all duration-300`}
                  style={{ 
                    width: totalTodos > 0 ? `${Math.round((completedTodos / totalTodos) * 100)}%` : '0%' 
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Filter Bar */}
        <FilterBar 
          currentFilter={filter} 
          onFilterChange={setFilter} 
        />

        {/* Todo List */}
        <TodoList
          todos={filteredTodos}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEditTodo}
          onDelete={handleDeleteTodo}
          loading={loading}
        />

        {/* Edit Dialog */}
        {editingTodo && (
          <TodoForm
            title="Edit Todo"
            onSubmit={handleUpdateTodo}
            isOpen={showEditDialog}
            onOpenChange={setShowEditDialog}
            initialData={{
              title: editingTodo.title,
              description: editingTodo.description,
              priority: editingTodo.priority,
              category: editingTodo.category,
              dueDate: editingTodo.dueDate ? new Date(editingTodo.dueDate).toISOString().slice(0, 16) : '',
            }}
          />
        )}
      </div>
    </div>
  );
}