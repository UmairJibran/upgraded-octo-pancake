'use client';

import { Todo } from '@/types/todo';
import { formatDueDate, isOverdue } from '@/lib/todo-utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { motion } from 'framer-motion';
import { 
  Calendar,
  Clock,
  Edit,
  Trash2,
  AlertCircle,
} from 'lucide-react';

interface TodoCardProps {
  todo: Todo;
  onToggleComplete: (id: string, completed: boolean) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
}

const priorityColors = {
  low: 'bg-blue-100 text-blue-800 border-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-red-100 text-red-800 border-red-200',
};

export function TodoCard({ todo, onToggleComplete, onEdit, onDelete }: TodoCardProps) {
  const overdue = isOverdue(todo);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        y: 0, 
        scale: 1,
        transition: {
          duration: 0.3,
          ease: "easeOut"
        }
      }}
      exit={{ 
        opacity: 0, 
        y: -10, 
        scale: 0.95,
        transition: {
          duration: 0.2,
          ease: "easeIn"
        }
      }}
      whileHover={{ 
        y: -2,
        transition: {
          duration: 0.2,
          ease: "easeOut"
        }
      }}
      className="group"
    >
      <Card className={`transition-all duration-300 hover:shadow-lg hover:shadow-gray-200/50 ${
        todo.completed ? 'opacity-70 bg-gray-50' : ''
      } ${overdue ? 'border-red-200 shadow-red-100/30' : 'hover:border-gray-300'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Checkbox
                checked={todo.completed}
                onCheckedChange={(checked) => 
                  onToggleComplete(todo.id, checked as boolean)
                }
                className="mt-0.5"
              />
            </motion.div>
            <div className="flex-1 min-w-0">
              <h3 className={`font-medium ${
                todo.completed ? 'line-through text-gray-500' : 'text-gray-900'
              }`}>
                {todo.title}
              </h3>
              {todo.description && (
                <p className={`text-sm mt-1 ${
                  todo.completed ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {todo.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(todo)}
                className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200"
              >
                <Edit className="h-4 w-4" />
              </Button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(todo.id)}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors duration-200"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge 
            variant="outline" 
            className={priorityColors[todo.priority]}
          >
            {todo.priority} priority
          </Badge>
          
          {todo.category && (
            <Badge variant="secondary">
              {todo.category}
            </Badge>
          )}
          
          {todo.dueDate && (
            <Badge 
              variant="outline"
              className={`${overdue ? 'bg-red-50 text-red-700 border-red-200' : 'bg-gray-50'}`}
            >
              {overdue && <AlertCircle className="h-3 w-3 mr-1" />}
              <Calendar className="h-3 w-3 mr-1" />
              {formatDueDate(todo.dueDate)}
            </Badge>
          )}
          
          <Badge variant="outline" className="text-xs text-gray-500">
            <Clock className="h-3 w-3 mr-1" />
            {new Date(todo.createdAt).toLocaleDateString()}
          </Badge>
        </div>
      </CardContent>
    </Card>
    </motion.div>
  );
}