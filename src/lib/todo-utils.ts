import { Todo, Priority } from '@/types/todo';

export function generateTodoId(): string {
  return `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function createTodo(data: {
  title: string;
  description?: string;
  priority?: Priority;
  category?: string;
  dueDate?: Date;
}): Todo {
  const now = new Date();
  return {
    id: generateTodoId(),
    title: data.title,
    description: data.description,
    completed: false,
    priority: data.priority || 'medium',
    category: data.category,
    dueDate: data.dueDate,
    createdAt: now,
    updatedAt: now,
  };
}

export function sortTodosByPriority(todos: Todo[]): Todo[] {
  const priorityOrder = { high: 3, medium: 2, low: 1 };
  return todos.sort((a, b) => {
    if (a.completed && !b.completed) return 1;
    if (!a.completed && b.completed) return -1;
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
}

export function filterTodos(todos: Todo[], filter: {
  status?: 'all' | 'completed' | 'pending';
  priority?: Priority;
  category?: string;
  search?: string;
}): Todo[] {
  let filtered = [...todos];

  if (filter.status && filter.status !== 'all') {
    filtered = filtered.filter(todo => 
      filter.status === 'completed' ? todo.completed : !todo.completed
    );
  }

  if (filter.priority) {
    filtered = filtered.filter(todo => todo.priority === filter.priority);
  }

  if (filter.category) {
    filtered = filtered.filter(todo => todo.category === filter.category);
  }

  if (filter.search) {
    const searchLower = filter.search.toLowerCase();
    filtered = filtered.filter(todo => 
      todo.title.toLowerCase().includes(searchLower) ||
      todo.description?.toLowerCase().includes(searchLower)
    );
  }

  return filtered;
}

export function isOverdue(todo: Todo): boolean {
  if (!todo.dueDate || todo.completed) return false;
  
  const dueDate = typeof todo.dueDate === 'string' ? new Date(todo.dueDate) : todo.dueDate;
  
  // Check if the date is valid
  if (isNaN(dueDate.getTime())) return false;
  
  return dueDate < new Date();
}

export function formatDueDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // Check if the date is valid
  if (isNaN(dateObj.getTime())) {
    return 'Invalid date';
  }
  
  const now = new Date();
  const diffTime = dateObj.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays === -1) return 'Due yesterday';
  if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)} days`;
  if (diffDays <= 7) return `Due in ${diffDays} days`;
  
  return dateObj.toLocaleDateString();
}