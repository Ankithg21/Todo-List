import { useState, useEffect } from 'react';
import { supabase, Database } from '../lib/supabase';
import { useAuth } from './useAuth';

type TodoList = Database['public']['Tables']['todo_lists']['Row'];

export function useTodoLists() {
  const { user } = useAuth();
  const [todoLists, setTodoLists] = useState<TodoList[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchTodoLists();
    } else {
      setTodoLists([]);
      setLoading(false);
    }
  }, [user]);

  const fetchTodoLists = async () => {
    try {
      const { data, error } = await supabase
        .from('todo_lists')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTodoLists(data || []);
    } catch (error) {
      console.error('Error fetching todo lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTodoList = async (name: string, description: string = '') => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('todo_lists')
        .insert({
          user_id: user.id,
          name,
          description,
        })
        .select()
        .single();

      if (error) throw error;
      setTodoLists(prev => [data, ...prev]);
      return data;
    } catch (error) {
      console.error('Error creating todo list:', error);
      throw error;
    }
  };

  const updateTodoList = async (id: string, updates: Partial<Pick<TodoList, 'name' | 'description'>>) => {
    try {
      const { data, error } = await supabase
        .from('todo_lists')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setTodoLists(prev => prev.map(list => list.id === id ? data : list));
      return data;
    } catch (error) {
      console.error('Error updating todo list:', error);
      throw error;
    }
  };

  const deleteTodoList = async (id: string) => {
    try {
      const { error } = await supabase
        .from('todo_lists')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTodoLists(prev => prev.filter(list => list.id !== id));
    } catch (error) {
      console.error('Error deleting todo list:', error);
      throw error;
    }
  };

  return {
    todoLists,
    loading,
    createTodoList,
    updateTodoList,
    deleteTodoList,
    refetch: fetchTodoLists,
  };
}