import React, { useState } from 'react';
import { useCollaboration } from '../contexts/CollaborationContext';
import { Canvas } from './Canvas';
import { Toolbar, Tool } from './Toolbar';
import { UserPresence } from './UserPresence';
import { TodoListComponent } from './TodoListComponent';
import { TodoList, DrawingStroke, Shape, TextElement } from '../types';

export function Blackboard() {
  const { state, dispatch } = useCollaboration();
  const [selectedTool, setSelectedTool] = useState<Tool>('pen');
  const [selectedColor, setSelectedColor] = useState('#FFFFFF');
  const [brushSize, setBrushSize] = useState(3);
  const [history, setHistory] = useState<{strokes: DrawingStroke[], shapes: Shape[], textElements: TextElement[]}[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const saveToHistory = () => {
    const newState = { strokes: state.strokes, shapes: state.shapes, textElements: state.textElements };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newState);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleAddStroke = (stroke: DrawingStroke) => {
    if (stroke.tool === 'eraser') {
      // Handle erasing by removing intersecting elements
      const eraserPoints = stroke.points;
      
      // Remove intersecting strokes
      state.strokes.forEach(existingStroke => {
        const intersects = eraserPoints.some(eraserPoint => 
          existingStroke.points.some(strokePoint => {
            const distance = Math.sqrt(
              Math.pow(eraserPoint.x - strokePoint.x, 2) + 
              Math.pow(eraserPoint.y - strokePoint.y, 2)
            );
            return distance < stroke.size;
          })
        );
        
        if (intersects) {
          dispatch({ type: 'DELETE_STROKE', payload: existingStroke.id });
        }
      });
      
      // Remove intersecting text elements
      state.textElements.forEach(textElement => {
        const intersects = eraserPoints.some(eraserPoint => {
          const textWidth = textElement.text.length * (textElement.size * 0.6);
          return eraserPoint.x >= textElement.x && 
                 eraserPoint.x <= textElement.x + textWidth &&
                 eraserPoint.y >= textElement.y - textElement.size && 
                 eraserPoint.y <= textElement.y;
        });
        
        if (intersects) {
          dispatch({ type: 'DELETE_TEXT', payload: textElement.id });
        }
      });
      
      // Remove intersecting shapes
      state.shapes.forEach(shape => {
        const intersects = eraserPoints.some(eraserPoint => {
          const minX = Math.min(shape.startX, shape.endX) - 10;
          const maxX = Math.max(shape.startX, shape.endX) + 10;
          const minY = Math.min(shape.startY, shape.endY) - 10;
          const maxY = Math.max(shape.startY, shape.endY) + 10;
          
          return eraserPoint.x >= minX && eraserPoint.x <= maxX && 
                 eraserPoint.y >= minY && eraserPoint.y <= maxY;
        });
        
        if (intersects) {
          dispatch({ type: 'DELETE_SHAPE', payload: shape.id });
        }
      });
    } else {
      saveToHistory();
      dispatch({ type: 'ADD_STROKE', payload: stroke });
    }
  };

  const handleAddShape = (shape: Shape) => {
    saveToHistory();
    dispatch({ type: 'ADD_SHAPE', payload: shape });
  };

  const handleAddText = (textElement: TextElement) => {
    saveToHistory();
    dispatch({ type: 'ADD_TEXT', payload: textElement });
  };

  const handleClear = () => {
    if (state.strokes.length > 0 || state.shapes.length > 0 || state.textElements.length > 0) {
      saveToHistory();
      dispatch({ type: 'CLEAR_CANVAS' });
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      const prevState = history[historyIndex - 1];
      // This would need to be implemented with more complex state management
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      const nextState = history[historyIndex + 1];
      // This would need to be implemented with more complex state management
    }
  };

  const handleCreateList = (e: React.MouseEvent) => {
    if (selectedTool !== 'list' || !state.currentUser) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newList: TodoList = {
      id: `list-${Date.now()}-${Math.random()}`,
      title: `List by ${state.currentUser.username}`,
      items: [],
      userId: state.currentUser.id,
      x: Math.max(0, Math.min(x - 140, window.innerWidth - 320)),
      y: Math.max(0, Math.min(y - 50, window.innerHeight - 200)),
      timestamp: Date.now()
    };

    dispatch({ type: 'ADD_LIST', payload: newList });
  };

  const handleUpdateList = (list: TodoList) => {
    dispatch({ type: 'UPDATE_LIST', payload: list });
  };

  const handleDeleteList = (listId: string) => {
    dispatch({ type: 'DELETE_LIST', payload: listId });
  };

  if (!state.currentUser) {
    return null;
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div 
        onClick={(selectedTool === 'list' || selectedTool === 'text') ? handleCreateList : undefined}
        className={(selectedTool === 'list' || selectedTool === 'text') ? 'cursor-crosshair' : ''}
      >
        <Canvas
          tool={selectedTool}
          color={selectedColor}
          brushSize={brushSize}
          onAddStroke={handleAddStroke}
          onAddShape={handleAddShape}
          onAddText={handleAddText}
        />
      </div>

      <Toolbar
        selectedTool={selectedTool}
        onToolChange={setSelectedTool}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
        brushSize={brushSize}
        onBrushSizeChange={setBrushSize}
        onClear={handleClear}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
      />

      <UserPresence 
        users={state.users} 
        currentUserId={state.currentUser.id} 
      />

      {state.lists.map(list => (
        <TodoListComponent
          key={list.id}
          list={list}
          onUpdate={handleUpdateList}
          onDelete={handleDeleteList}
        />
      ))}

      {selectedTool === 'text' && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/20 backdrop-blur-sm rounded-lg px-4 py-2">
          <p className="text-white text-sm">Click anywhere to add text, then type directly</p>
        </div>
      )}

      {selectedTool === 'list' && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/20 backdrop-blur-sm rounded-lg px-4 py-2">
          <p className="text-white text-sm">Click anywhere to create a new list</p>
        </div>
      )}
    </div>
  );
}