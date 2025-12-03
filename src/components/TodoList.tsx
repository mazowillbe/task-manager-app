import React, { useState } from 'react';
import { supabase } from '../../src/supabaseClient';

interface Todo {
  id: string;
  user_id: string;
  task: string;
  is_complete: boolean;
  inserted_at: string;
}

interface TodoListProps {
  todos: Todo[];
  fetchTodos: () => void;
}

const TodoList: React.FC<TodoListProps> = ({ todos, fetchTodos }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState('');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleToggleComplete = async (id: string, is_complete: boolean) => {
    setLoadingId(id);
    setError(null);
    const { error } = await supabase
      .from('todos')
      .update({ is_complete: !is_complete })
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      fetchTodos();
    }
    setLoadingId(null);
  };

  const handleDelete = async (id: string) => {
    setLoadingId(id);
    setError(null);
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      fetchTodos();
    }
    setLoadingId(null);
  };

  const handleEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingTask(todo.task);
  };

  const handleSaveEdit = async (id: string) => {
    if (editingTask.trim() === '') return;

    setLoadingId(id);
    setError(null);

    const { error } = await supabase
      .from('todos')
      .update({ task: editingTask })
      .eq('id', id);

    if (error) {
      setError(error.message);
    } else {
      setEditingId(null);
      setEditingTask('');
      fetchTodos();
    }
    setLoadingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTask('');
  };

  return (
    <div className="space-y-3">
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
      {todos.length === 0 ? (
        <p className="text-center text-gray-500">No todos yet. Add one above!</p>
      ) : (
        todos.map((todo) => (
          <div
            key={todo.id}
            className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-md shadow-sm"
          >
            {editingId === todo.id ? (
              <input
                type="text"
                value={editingTask}
                onChange={(e) => setEditingTask(e.target.value)}
                className="flex-grow p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition ease-in-out duration-150"
              />
            ) : (
              <span
                className={`flex-grow text-gray-800 ${todo.is_complete ? 'line-through text-gray-500' : ''}`}
              >
                {todo.task}
              </span>
            )}

            <div className="flex items-center space-x-2 ml-4">
              {editingId === todo.id ? (
                <>
                  <button
                    onClick={() => handleSaveEdit(todo.id)}
                    className="px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition ease-in-out duration-150"
                    disabled={loadingId === todo.id}
                  >
                    {loadingId === todo.id ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-3 py-1 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 transition ease-in-out duration-150"
                    disabled={loadingId === todo.id}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <input
                    type="checkbox"
                    checked={todo.is_complete}
                    onChange={() => handleToggleComplete(todo.id, todo.is_complete)}
                    className="form-checkbox h-5 w-5 text-blue-600 rounded focus:ring-blue-500 transition ease-in-out duration-150"
                    disabled={loadingId === todo.id}
                  />
                  <button
                    onClick={() => handleEdit(todo)}
                    className="px-3 py-1 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50 transition ease-in-out duration-150"
                    disabled={loadingId === todo.id}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(todo.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transition ease-in-out duration-150"
                    disabled={loadingId === todo.id}
                  >
                    {loadingId === todo.id ? 'Deleting...' : 'Delete'}
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default TodoList;
