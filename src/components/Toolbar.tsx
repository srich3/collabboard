import React from 'react';
import { Pen, Square, Circle, Minus, Eraser, Trash2, List, Type, Undo2, Redo2 } from 'lucide-react';

export type Tool = 'pen' | 'rectangle' | 'circle' | 'line' | 'eraser' | 'text' | 'list';

interface ToolbarProps {
  selectedTool: Tool;
  onToolChange: (tool: Tool) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
  brushSize: number;
  onBrushSizeChange: (size: number) => void;
  onClear: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const colors = [
  '#FFFFFF', '#FF6B6B', '#4ECDC4', '#45B7D1', 
  '#96CEB4', '#FFEAA7', '#DDA0DD', '#FFB84D',
  '#FF4757', '#2ED573', '#3742FA', '#F8B500'
];

export function Toolbar({
  selectedTool,
  onToolChange,
  selectedColor,
  onColorChange,
  brushSize,
  onBrushSizeChange,
  onClear,
  onUndo,
  onRedo,
  canUndo,
  canRedo
}: ToolbarProps) {
  const tools = [
    { id: 'pen' as Tool, icon: Pen, label: 'Pen' },
    { id: 'text' as Tool, icon: Type, label: 'Text' },
    { id: 'rectangle' as Tool, icon: Square, label: 'Rectangle' },
    { id: 'circle' as Tool, icon: Circle, label: 'Circle' },
    { id: 'line' as Tool, icon: Minus, label: 'Line' },
    { id: 'eraser' as Tool, icon: Eraser, label: 'Eraser' },
    { id: 'list' as Tool, icon: List, label: 'List' }
  ];

  return (
    <div className="absolute top-4 left-4 bg-black/20 backdrop-blur-sm rounded-lg p-3 space-y-4">
      {/* Tools */}
      <div className="grid grid-cols-2 gap-2">
        {tools.map(tool => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => onToolChange(tool.id)}
              className={`p-2 rounded-lg transition-all ${
                selectedTool === tool.id
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={tool.label}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </div>

      {/* Colors */}
      <div className="border-t border-white/20 pt-4">
        <div className="grid grid-cols-4 gap-1 mb-3">
          {colors.map(color => (
            <button
              key={color}
              onClick={() => onColorChange(color)}
              className={`w-8 h-8 rounded-full border-2 transition-all ${
                selectedColor === color
                  ? 'border-white scale-110 shadow-lg'
                  : 'border-white/30 hover:border-white/60'
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Brush Size */}
      <div className="border-t border-white/20 pt-4">
        <label className="block text-white text-xs mb-2">Size</label>
        <input
          type="range"
          min="1"
          max="20"
          value={brushSize}
          onChange={(e) => onBrushSizeChange(Number(e.target.value))}
          className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
        />
        <div className="text-center mt-1">
          <div 
            className="mx-auto rounded-full bg-current"
            style={{ 
              width: `${Math.max(brushSize / 2, 2)}px`, 
              height: `${Math.max(brushSize / 2, 2)}px`,
              color: selectedColor
            }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="border-t border-white/20 pt-4 space-y-2">
        <div className="flex gap-2">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="flex-1 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            title="Undo"
          >
            <Undo2 className="w-4 h-4 mx-auto" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="flex-1 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            title="Redo"
          >
            <Redo2 className="w-4 h-4 mx-auto" />
          </button>
        </div>
        <button
          onClick={onClear}
          className="w-full p-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all flex items-center justify-center gap-2"
          title="Clear Canvas"
        >
          <Trash2 className="w-4 h-4" />
          <span className="text-xs">Clear</span>
        </button>
      </div>
    </div>
  );
}