import React, { useRef, useEffect, useState } from 'react';
import { useCollaboration } from '../contexts/CollaborationContext';
import { DrawingStroke, Shape, TextElement } from '../types';
import { Tool } from './Toolbar';
import { EditableText } from './EditableText';

interface CanvasProps {
  tool: Tool;
  color: string;
  brushSize: number;
  onAddStroke: (stroke: DrawingStroke) => void;
  onAddShape: (shape: Shape) => void;
  onAddText: (text: TextElement) => void;
}

export function Canvas({ tool, color, brushSize, onAddStroke, onAddShape, onAddText }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { state, dispatch } = useCollaboration();
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<{ x: number; y: number }[]>([]);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [currentMousePos, setCurrentMousePos] = useState<{ x: number; y: number } | null>(null);
  const [draggedElement, setDraggedElement] = useState<{type: 'shape' | 'text' | 'stroke', id: string, offset: {x: number, y: number}} | null>(null);

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const getElementAtPoint = (point: { x: number; y: number }) => {
    // Check text elements
    for (let i = state.textElements.length - 1; i >= 0; i--) {
      const text = state.textElements[i];
      const textWidth = text.text.length * (text.size * 0.6);
      if (point.x >= text.x && point.x <= text.x + textWidth &&
          point.y >= text.y - text.size && point.y <= text.y) {
        return { type: 'text' as const, element: text };
      }
    }

    // Check shapes
    for (let i = state.shapes.length - 1; i >= 0; i--) {
      const shape = state.shapes[i];
      const minX = Math.min(shape.startX, shape.endX) - 10;
      const maxX = Math.max(shape.startX, shape.endX) + 10;
      const minY = Math.min(shape.startY, shape.endY) - 10;
      const maxY = Math.max(shape.startY, shape.endY) + 10;
      
      if (point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY) {
        return { type: 'shape' as const, element: shape };
      }
    }

    return null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!state.currentUser) return;

    const point = getCanvasCoordinates(e);
    
    // Check if clicking on an existing element for dragging
    const elementAtPoint = getElementAtPoint(point);
    if (elementAtPoint && tool === 'pen') {
      const element = elementAtPoint.element;
      let offset = { x: 0, y: 0 };
      
      if (elementAtPoint.type === 'text') {
        offset = { x: point.x - element.x, y: point.y - element.y };
      } else if (elementAtPoint.type === 'shape') {
        offset = { x: point.x - element.startX, y: point.y - element.startY };
      }
      
      setDraggedElement({ type: elementAtPoint.type, id: element.id, offset });
      return;
    }
    
    if (tool === 'text') {
      const textElement: TextElement = {
        id: `text-${Date.now()}-${Math.random()}`,
        userId: state.currentUser.id,
        text: '',
        x: point.x,
        y: point.y,
        color,
        size: Math.max(brushSize * 4, 16),
        timestamp: Date.now(),
        isEditing: true
      };
      onAddText(textElement);
      return;
    }
    
    if (tool === 'pen' || tool === 'eraser') {
      setIsDrawing(true);
      setCurrentStroke([point]);
    } else if (['rectangle', 'circle', 'line'].includes(tool)) {
      setStartPoint(point);
      setIsDrawing(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const point = getCanvasCoordinates(e);
    setCurrentMousePos(point);
    
    // Update cursor position for current user
    if (state.currentUser) {
      dispatch({
        type: 'UPDATE_USER_CURSOR',
        payload: { userId: state.currentUser.id, x: point.x, y: point.y }
      });
    }

    // Handle dragging elements
    if (draggedElement) {
      if (draggedElement.type === 'text') {
        const textElement = state.textElements.find(t => t.id === draggedElement.id);
        if (textElement) {
          const updatedText = {
            ...textElement,
            x: point.x - draggedElement.offset.x,
            y: point.y - draggedElement.offset.y
          };
          dispatch({ type: 'UPDATE_TEXT', payload: updatedText });
        }
      } else if (draggedElement.type === 'shape') {
        const shape = state.shapes.find(s => s.id === draggedElement.id);
        if (shape) {
          const deltaX = point.x - draggedElement.offset.x - shape.startX;
          const deltaY = point.y - draggedElement.offset.y - shape.startY;
          const updatedShape = {
            ...shape,
            startX: shape.startX + deltaX,
            startY: shape.startY + deltaY,
            endX: shape.endX + deltaX,
            endY: shape.endY + deltaY
          };
          dispatch({ type: 'UPDATE_SHAPE', payload: updatedShape });
        }
      }
      return;
    }
    if (!isDrawing || !state.currentUser) return;

    if (tool === 'pen' || tool === 'eraser') {
      setCurrentStroke(prev => [...prev, point]);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (draggedElement) {
      setDraggedElement(null);
      return;
    }
    
    if (!isDrawing || !state.currentUser) return;

    const point = getCanvasCoordinates(e);

    if (tool === 'pen' || tool === 'eraser') {
      if (currentStroke.length > 0) {
        const stroke: DrawingStroke = {
          id: `stroke-${Date.now()}-${Math.random()}`,
          userId: state.currentUser.id,
          points: [...currentStroke, point],
          color: tool === 'eraser' ? 'transparent' : color,
          size: tool === 'eraser' ? brushSize * 2 : brushSize,
          tool: tool as 'pen' | 'eraser',
          timestamp: Date.now()
        };
        onAddStroke(stroke);
      }
      setCurrentStroke([]);
    } else if (startPoint && ['rectangle', 'circle', 'line'].includes(tool)) {
      const shape: Shape = {
        id: `shape-${Date.now()}-${Math.random()}`,
        userId: state.currentUser.id,
        type: tool as 'rectangle' | 'circle' | 'line',
        startX: startPoint.x,
        startY: startPoint.y,
        endX: point.x,
        endY: point.y,
        color,
        size: brushSize,
        timestamp: Date.now()
      };
      onAddShape(shape);
      setStartPoint(null);
    }

    setIsDrawing(false);
  };

  // Drawing functions
  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: DrawingStroke) => {
    if (stroke.points.length < 2) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = stroke.color;
    
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    
    ctx.stroke();
  };

  const drawShape = (ctx: CanvasRenderingContext2D, shape: Shape) => {
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = shape.size;

    ctx.beginPath();
    
    switch (shape.type) {
      case 'rectangle':
        ctx.rect(
          shape.startX,
          shape.startY,
          shape.endX - shape.startX,
          shape.endY - shape.startY
        );
        break;
      case 'circle':
        const radius = Math.sqrt(
          Math.pow(shape.endX - shape.startX, 2) + 
          Math.pow(shape.endY - shape.startY, 2)
        );
        ctx.arc(shape.startX, shape.startY, radius, 0, 2 * Math.PI);
        break;
      case 'line':
        ctx.moveTo(shape.startX, shape.startY);
        ctx.lineTo(shape.endX, shape.endY);
        break;
    }
    
    ctx.stroke();
  };

  const drawText = (ctx: CanvasRenderingContext2D, textElement: TextElement) => {
    ctx.fillStyle = textElement.color;
    ctx.font = `${textElement.size}px Arial`;
    ctx.fillText(textElement.text, textElement.x, textElement.y);
  };

  const drawCurrentStroke = (ctx: CanvasRenderingContext2D) => {
    if (currentStroke.length < 2) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = color;
    
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(currentStroke[0].x, currentStroke[0].y);
    
    for (let i = 1; i < currentStroke.length; i++) {
      ctx.lineTo(currentStroke[i].x, currentStroke[i].y);
    }
    
    ctx.stroke();
  };

  const drawPreviewShape = (ctx: CanvasRenderingContext2D) => {
    if (!startPoint || !isDrawing || !currentMousePos) return;

    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    
    switch (tool) {
      case 'rectangle':
        ctx.rect(
          startPoint.x,
          startPoint.y,
          currentMousePos.x - startPoint.x,
          currentMousePos.y - startPoint.y
        );
        break;
      case 'circle':
        const radius = Math.sqrt(
          Math.pow(currentMousePos.x - startPoint.x, 2) + 
          Math.pow(currentMousePos.y - startPoint.y, 2)
        );
        ctx.arc(startPoint.x, startPoint.y, radius, 0, 2 * Math.PI);
        break;
      case 'line':
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(currentMousePos.x, currentMousePos.y);
        break;
    }
    
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const drawUserCursors = (ctx: CanvasRenderingContext2D) => {
    state.users
      .filter(user => user.id !== state.currentUser?.id && user.cursor)
      .forEach(user => {
        if (!user.cursor) return;

        // Draw cursor
        ctx.fillStyle = user.color;
        ctx.beginPath();
        ctx.arc(user.cursor.x, user.cursor.y, 8, 0, 2 * Math.PI);
        ctx.fill();

        // Draw username
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.fillText(user.username, user.cursor.x + 12, user.cursor.y - 8);
      });
  };

  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw all strokes
    state.strokes.forEach(stroke => drawStroke(ctx, stroke));

    // Draw all shapes
    state.shapes.forEach(shape => drawShape(ctx, shape));

    // Draw all text elements
    state.textElements.forEach(textElement => drawText(ctx, textElement));

    // Draw current stroke being drawn
    if (isDrawing && (tool === 'pen' || tool === 'eraser')) {
      drawCurrentStroke(ctx);
    }

    // Draw preview shape
    if (isDrawing && startPoint && ['rectangle', 'circle', 'line'].includes(tool)) {
      drawPreviewShape(ctx);
    }

    // Draw user cursors
    drawUserCursors(ctx);
  }, [state.strokes, state.shapes, state.textElements, state.users, currentStroke, startPoint, currentMousePos, isDrawing, tool, color, brushSize]);

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        width={window.innerWidth}
        height={window.innerHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className={tool === 'text' ? 'cursor-text' : 'cursor-crosshair'}
        style={{
          background: 'radial-gradient(circle at 50% 50%, #374151 0%, #1F2937 100%)'
        }}
      />
      
      {state.textElements.map(textElement => (
        <EditableText
          key={textElement.id}
          textElement={textElement}
          onUpdate={(updated) => dispatch({ type: 'UPDATE_TEXT', payload: updated })}
          onDelete={(id) => dispatch({ type: 'DELETE_TEXT', payload: id })}
        />
      ))}
    </div>
  );
}