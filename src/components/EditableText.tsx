import React, { useState, useRef, useEffect } from 'react';
import { TextElement } from '../types';
import { X } from 'lucide-react';

interface EditableTextProps {
  textElement: TextElement;
  onUpdate: (textElement: TextElement) => void;
  onDelete: (id: string) => void;
}

export function EditableText({ textElement, onUpdate, onDelete }: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(textElement.isEditing || false);
  const [text, setText] = useState(textElement.text);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (text.trim() === '') {
      onDelete(textElement.id);
      return;
    }
    
    onUpdate({
      ...textElement,
      text: text.trim(),
      isEditing: false
    });
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setText(textElement.text);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className="absolute bg-transparent border-2 border-blue-400 text-white outline-none px-1"
        style={{
          left: textElement.x,
          top: textElement.y - textElement.size,
          fontSize: textElement.size,
          color: textElement.color,
          fontFamily: 'Arial',
          minWidth: '100px'
        }}
      />
    );
  }

  return (
    <div
      className="absolute group cursor-move select-none"
      style={{
        left: textElement.x,
        top: textElement.y - textElement.size,
        fontSize: textElement.size,
        color: textElement.color,
        fontFamily: 'Arial'
      }}
      onClick={() => setIsEditing(true)}
    >
      {textElement.text}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(textElement.id);
        }}
        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}