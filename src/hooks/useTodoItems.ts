import { useState, useEffect } from 'react';
import { supabase, Database } from '../lib/supabase';

type TodoItem = Database['public']['Tables']['todo_items']['Row'];

export function useTodoItems(listId: string | null) {
  const [todoItems, setTodoItems] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (listId) {
      fetchTodoItems();
    } else {
      setTodoItems([]);
      setLoading(false);
    }
  }, [listId]);

  const fetchTodoItems = async () => {
    if (!listId) return;

    try {
      const { data, error } = await supabase
        .from('todo_items')
        .select('*')
        .eq('list_id', listId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTodoItems(data || []);
    } catch (error) {
      console.error('Error fetching todo items:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTodoItem = async (item: Omit<TodoItem, 'id' | 'created_at' | 'updated_at'>) => {
    if (!listId) return;

    try {
      const { data, error } = await supabase
        .from('todo_items')
        .insert({ ...item, list_id: listId })
        .select()
        .single();

      if (error) throw error;
      setTodoItems(prev => [data, ...prev]);
      return data;
    } catch (error) {
      console.error('Error creating todo item:', error);
      throw error;
    }
  };

  const updateTodoItem = async (id: string, updates: Partial<Omit<TodoItem, 'id' | 'list_id' | 'created_at' | 'updated_at'>>) => {
    try {
      const { data, error } = await supabase
        .from('todo_items')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setTodoItems(prev => prev.map(item => item.id === id ? data : item));
      return data;
    } catch (error) {
      console.error('Error updating todo item:', error);
      throw error;
    }
  };

  const deleteTodoItem = async (id: string) => {
    try {
      const { error } = await supabase
        .from('todo_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTodoItems(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting todo item:', error);
      throw error;
    }
  };

  const toggleTodoItem = async (id: string, completed: boolean) => {
    return updateTodoItem(id, { completed });
  };

  return {
    todoItems,
    loading,
    createTodoItem,
    updateTodoItem,
    deleteTodoItem,
    toggleTodoItem,
    refetch: fetchTodoItems,
  };
}