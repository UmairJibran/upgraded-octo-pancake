import { Todo } from '@/types/todo';
import { promises as fs } from 'fs';
import path from 'path';

// File-based storage using JSON file
// For development and small-scale usage
class TodoStorage {
  private dataFile: string;
  private todos: Todo[] = [];
  private initialized = false;

  constructor() {
    // Store the JSON file in the project root/data directory
    this.dataFile = path.join(process.cwd(), 'data', 'todos.json');
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initialized) return;
    
    try {
      // Ensure data directory exists
      await fs.mkdir(path.dirname(this.dataFile), { recursive: true });
      
      // Try to read existing data
      const data = await fs.readFile(this.dataFile, 'utf-8');
      const rawTodos = JSON.parse(data) as Array<Omit<Todo, 'createdAt' | 'updatedAt' | 'dueDate'> & {
        createdAt: string;
        updatedAt: string;
        dueDate?: string;
      }>;
      
      this.todos = rawTodos.map((todo) => ({
        ...todo,
        createdAt: new Date(todo.createdAt),
        updatedAt: new Date(todo.updatedAt),
        dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
      }));
    } catch {
      // File doesn't exist or is invalid, start with empty array
      this.todos = [];
      await this.seedSampleData();
    }
    
    this.initialized = true;
  }

  private async saveToFile(): Promise<void> {
    await fs.writeFile(this.dataFile, JSON.stringify(this.todos, null, 2));
  }

  async findAll(): Promise<Todo[]> {
    await this.ensureInitialized();
    return [...this.todos];
  }

  async findById(id: string): Promise<Todo | null> {
    await this.ensureInitialized();
    return this.todos.find(todo => todo.id === id) || null;
  }

  async create(todo: Todo): Promise<Todo> {
    await this.ensureInitialized();
    this.todos.push(todo);
    await this.saveToFile();
    return todo;
  }

  async update(id: string, updates: Partial<Todo>): Promise<Todo | null> {
    await this.ensureInitialized();
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index === -1) return null;
    
    this.todos[index] = { 
      ...this.todos[index], 
      ...updates, 
      updatedAt: new Date() 
    };
    await this.saveToFile();
    return this.todos[index];
  }

  async delete(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index === -1) return false;
    
    this.todos.splice(index, 1);
    await this.saveToFile();
    return true;
  }

  async deleteCompleted(): Promise<number> {
    await this.ensureInitialized();
    const initialLength = this.todos.length;
    this.todos = this.todos.filter(todo => !todo.completed);
    await this.saveToFile();
    return initialLength - this.todos.length;
  }

  async getCategories(): Promise<string[]> {
    await this.ensureInitialized();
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
    await this.ensureInitialized();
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
  private async seedSampleData(): Promise<void> {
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
    await this.saveToFile();
  }
}

// Singleton instance for file-based storage
export const todoStorage = new TodoStorage();