import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { todoItemSchema, TodoItemForm } from '../../lib/validations';
import { useTodoItems } from '../../hooks/useTodoItems';
import { Database } from '../../lib/supabase';

type TodoItem = Database['public']['Tables']['todo_items']['Row'];

interface EditTodoItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  todoItem: TodoItem | null;
  listId: string;
}

export function EditTodoItemModal({ isOpen, onClose, todoItem, listId }: EditTodoItemModalProps) {
  const { updateTodoItem } = useTodoItems(listId);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TodoItemForm>({
    resolver: zodResolver(todoItemSchema),
  });

  useEffect(() => {
    if (todoItem) {
      reset({
        title: todoItem.title,
        description: todoItem.description,
        priority: todoItem.priority,
        dueDate: todoItem.due_date 
          ? new Date(todoItem.due_date).toISOString().slice(0, 16)
          : undefined,
      });
    }
  }, [todoItem, reset]);

  const onSubmit = async (data: TodoItemForm) => {
    if (!todoItem) return;

    setLoading(true);
    try {
      await updateTodoItem(todoItem.id, {
        title: data.title,
        description: data.description || '',
        priority: data.priority,
        due_date: data.dueDate ? new Date(data.dueDate).toISOString() : null,
      });
      toast.success('Task updated successfully!');
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Edit Task">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Task Title"
          {...register('title')}
          error={errors.title?.message}
          placeholder="Enter task title"
          autoFocus
        />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">
            Description (Optional)
          </label>
          <textarea
            {...register('description')}
            placeholder="Enter description"
            rows={3}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.description && (
            <p className="text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700">Priority</label>
          <select
            {...register('priority')}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <Input
          label="Due Date (Optional)"
          type="datetime-local"
          {...register('dueDate')}
          error={errors.dueDate?.message}
        />

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            Update Task
          </Button>
        </div>
      </form>
    </Modal>
  );
}