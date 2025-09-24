import { Todo } from '@/types/todo';

// In-memory storage for development
// In production, this should be replaced with a real database
class TodoStorage {
  private todos: Todo[] = [];

  async findAll(): Promise<Todo[]> {
    return [...this.todos];
  }

  async findById(id: string): Promise<Todo | null> {
    return this.todos.find(todo => todo.id === id) || null;
  }

  async create(todo: Todo): Promise<Todo> {
    this.todos.push(todo);
    return todo;
  }

  async update(id: string, updates: Partial<Todo>): Promise<Todo | null> {
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index === -1) return null;
    
    this.todos[index] = { 
      ...this.todos[index], 
      ...updates, 
      updatedAt: new Date() 
    };
    return this.todos[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index === -1) return false;
    
    this.todos.splice(index, 1);
    return true;
  }

  async deleteCompleted(): Promise<number> {
    const initialLength = this.todos.length;
    this.todos = this.todos.filter(todo => !todo.completed);
    return initialLength - this.todos.length;
  }

  async getCategories(): Promise<string[]> {
    const categories = new Set<string>();
    this.todos.forEach(todo => {
      if (todo.category) {
        categories.add(todo.category);
      }
    });
    return Array.from(categories).sort();
  }

  async getStats(): Promise<{
    total: number;
    completed: number;
    pending: number;
    overdue: number;
  }> {
    const now = new Date();
    let completed = 0;
    let overdue = 0;
    
    this.todos.forEach(todo => {
      if (todo.completed) {
        completed++;
      } else if (todo.dueDate && new Date(todo.dueDate) < now) {
        overdue++;
      }
    });

    return {
      total: this.todos.length,
      completed,
      pending: this.todos.length - completed,
      overdue,
    };
  }

  // Seed some sample data for development
  async seedSampleData(): Promise<void> {
    if (this.todos.length > 0) return; // Don't seed if data already exists

    const sampleTodos: Todo[] = [
      {
        id: 'todo_1',
        title: 'Complete project setup',
        description: 'Set up Next.js project with TailwindCSS and shadcn/ui',
        completed: true,
        priority: 'high',
        category: 'Development',
        createdAt: new Date('2025-09-20'),
        updatedAt: new Date('2025-09-21'),
      },
      {
        id: 'todo_2',
        title: 'Design database schema',
        description: 'Create TypeScript interfaces and data models',
        completed: false,
        priority: 'medium',
        category: 'Development',
        dueDate: new Date('2025-09-25'),
        createdAt: new Date('2025-09-21'),
        updatedAt: new Date('2025-09-21'),
      },
      {
        id: 'todo_3',
        title: 'Write API documentation',
        description: 'Document all API endpoints and response formats',
        completed: false,
        priority: 'low',
        category: 'Documentation',
        dueDate: new Date('2025-09-30'),
        createdAt: new Date('2025-09-22'),
        updatedAt: new Date('2025-09-22'),
      },
    ];

    this.todos.push(...sampleTodos);
  }
}

// Singleton instance for the in-memory storage
export const todoStorage = new TodoStorage();

// Initialize with sample data
todoStorage.seedSampleData();