import React, { useState } from 'react';
import { TodoList, ListItem } from '../types';
import { Plus, Check, X, GripVertical, Trash2 } from 'lucide-react';
import { useCollaboration } from '../contexts/CollaborationContext';

interface TodoListComponentProps {
  list: TodoList;
  onUpdate: (list: TodoList) => void;
  onDelete: (listId: string) => void;
}

export function TodoListComponent({ list, onUpdate, onDelete }: TodoListComponentProps) {
  const { state } = useCollaboration();
  const [newItemText, setNewItemText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.drag-handle')) {
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - list.x,
        y: e.clientY - list.y
      });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      onUpdate({
        ...list,
        x: Math.max(0, Math.min(newX, window.innerWidth - 320)),
        y: Math.max(0, Math.min(newY, window.innerHeight - 200))
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);
  const addItem = () => {
    if (!newItemText.trim() || !state.currentUser) return;

    const newItem: ListItem = {
      id: `item-${Date.now()}-${Math.random()}`,
      text: newItemText.trim(),
      completed: false,
      userId: state.currentUser.id,
      timestamp: Date.now()
    };

    const updatedList = {
      ...list,
      items: [...list.items, newItem]
    };

    onUpdate(updatedList);
    setNewItemText('');
  };

  const toggleItem = (itemId: string) => {
    const updatedList = {
      ...list,
      items: list.items.map(item =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      )
    };
    onUpdate(updatedList);
  };

  const removeItem = (itemId: string) => {
    const updatedList = {
      ...list,
      items: list.items.filter(item => item.id !== itemId)
    };
    onUpdate(updatedList);
  };

  const userColor = state.users.find(u => u.id === list.userId)?.color || '#4ECDC4';

  return (
    <div 
      className={`absolute bg-black/20 backdrop-blur-sm rounded-lg p-4 min-w-[280px] max-w-[320px] border-l-4 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{ 
        left: list.x, 
        top: list.y,
        borderLeftColor: userColor
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold text-sm flex items-center gap-2 drag-handle">
          <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />
          {list.title}
        </h3>
        <div className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: userColor }}
          />
          <button
            onClick={() => onDelete(list.id)}
            className="text-gray-400 hover:text-red-400 transition-all"
            title="Delete list"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2 mb-3 max-h-60 overflow-y-auto">
        {list.items.map(item => (
          <div key={item.id} className="flex items-center gap-2 group">
            <button
              onClick={() => toggleItem(item.id)}
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                item.completed
                  ? 'bg-green-500 border-green-500'
                  : 'border-gray-400 hover:border-white'
              }`}
            >
              {item.completed && <Check className="w-3 h-3 text-white" />}
            </button>
            <span 
              className={`flex-1 text-sm transition-all ${
                item.completed
                  ? 'text-gray-400 line-through'
                  : 'text-white'
              }`}
            >
              {item.text}
            </span>
            <button
              onClick={() => removeItem(item.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addItem()}
          placeholder="Add item..."
          className="flex-1 px-2 py-1 text-sm bg-white/10 border border-white/20 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          maxLength={100}
        />
        <button
          onClick={addItem}
          disabled={!newItemText.trim()}
          className="p-1 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}