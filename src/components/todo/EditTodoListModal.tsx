import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { todoListSchema, TodoListForm } from '../../lib/validations';
import { useTodoLists } from '../../hooks/useTodoLists';
import { Database } from '../../lib/supabase';

type TodoList = Database['public']['Tables']['todo_lists']['Row'];

interface EditTodoListModalProps {
  isOpen: boolean;
  onClose: () => void;
  todoList: TodoList | null;
}

export function EditTodoListModal({ isOpen, onClose, todoList }: EditTodoListModalProps) {
  const { updateTodoList } = useTodoLists();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TodoListForm>({
    resolver: zodResolver(todoListSchema),
  });

  useEffect(() => {
    if (todoList) {
      reset({
        name: todoList.name,
        description: todoList.description,
      });
    }
  }, [todoList, reset]);

  const onSubmit = async (data: TodoListForm) => {
    if (!todoList) return;

    setLoading(true);
    try {
      await updateTodoList(todoList.id, {
        name: data.name,
        description: data.description || '',
      });
      toast.success('Todo list updated successfully!');
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update todo list');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Edit List">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="List Name"
          {...register('name')}
          error={errors.name?.message}
          placeholder="Enter list name"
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

        <div className="flex space-x-3 pt-4">
          <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            Update List
          </Button>
        </div>
      </form>
    </Modal>
  );
}