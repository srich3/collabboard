export interface User {
  id: string;
  username: string;
  color: string;
  isActive: boolean;
  lastActivity: number;
  cursor?: { x: number; y: number };
}

export interface DrawingStroke {
  id: string;
  userId: string;
  points: { x: number; y: number }[];
  color: string;
  size: number;
  tool: 'pen' | 'eraser';
  timestamp: number;
}

export interface Shape {
  id: string;
  userId: string;
  type: 'rectangle' | 'circle' | 'line';
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: string;
  size: number;
  timestamp: number;
}

export interface TextElement {
  id: string;
  userId: string;
  text: string;
  x: number;
  y: number;
  color: string;
  size: number;
  timestamp: number;
  isEditing?: boolean;
}

export interface ListItem {
  id: string;
  text: string;
  completed: boolean;
  userId: string;
  timestamp: number;
}

export interface TodoList {
  id: string;
  title: string;
  items: ListItem[];
  userId: string;
  x: number;
  y: number;
  timestamp: number;
}