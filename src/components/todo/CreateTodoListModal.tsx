import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { todoListSchema, TodoListForm } from '../../lib/validations';
import { useTodoLists } from '../../hooks/useTodoLists';

interface CreateTodoListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateTodoListModal({ isOpen, onClose }: CreateTodoListModalProps) {
  const { createTodoList } = useTodoLists();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TodoListForm>({
    resolver: zodResolver(todoListSchema),
  });

  const onSubmit = async (data: TodoListForm) => {
    setLoading(true);
    try {
      await createTodoList(data.name, data.description || '');
      toast.success('Todo list created successfully!');
      reset();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create todo list');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New List">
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
            Create List
          </Button>
        </div>
      </form>
    </Modal>
  );
}