import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User, DrawingStroke, Shape, TodoList, TextElement } from '../types';

interface CollaborationState {
  currentUser: User | null;
  users: User[];
  strokes: DrawingStroke[];
  shapes: Shape[];
  textElements: TextElement[];
  lists: TodoList[];
  isConnected: boolean;
}

type CollaborationAction =
  | { type: 'SET_CURRENT_USER'; payload: User }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'REMOVE_USER'; payload: string }
  | { type: 'UPDATE_USER_CURSOR'; payload: { userId: string; x: number; y: number } }
  | { type: 'ADD_STROKE'; payload: DrawingStroke }
  | { type: 'ADD_SHAPE'; payload: Shape }
  | { type: 'ADD_TEXT'; payload: TextElement }
  | { type: 'ADD_LIST'; payload: TodoList }
  | { type: 'UPDATE_LIST'; payload: TodoList }
  | { type: 'UPDATE_TEXT'; payload: TextElement }
  | { type: 'DELETE_TEXT'; payload: string }
  | { type: 'UPDATE_SHAPE'; payload: Shape }
  | { type: 'DELETE_SHAPE'; payload: string }
  | { type: 'DELETE_STROKE'; payload: string }
  | { type: 'DELETE_LIST'; payload: string }
  | { type: 'CLEAR_CANVAS'; payload: void }

const initialState: CollaborationState = {
  currentUser: null,
  users: [],
  strokes: [],
  shapes: [],
  textElements: [],
  lists: [],
  isConnected: false
};

function collaborationReducer(state: CollaborationState, action: CollaborationAction): CollaborationState {
  switch (action.type) {
    case 'SET_CURRENT_USER':
      return {
        ...state,
        currentUser: action.payload,
        users: [...state.users.filter(u => u.id !== action.payload.id), action.payload],
        isConnected: true
      };
    
    case 'ADD_USER':
      return {
        ...state,
        users: [...state.users.filter(u => u.id !== action.payload.id), action.payload]
      };
    
    case 'REMOVE_USER':
      return {
        ...state,
        users: state.users.filter(u => u.id !== action.payload)
      };
    
    case 'UPDATE_USER_CURSOR':
      return {
        ...state,
        users: state.users.map(u => 
          u.id === action.payload.userId 
            ? { ...u, cursor: { x: action.payload.x, y: action.payload.y }, lastActivity: Date.now() }
            : u
        )
      };
    
    case 'ADD_STROKE':
      return {
        ...state,
        strokes: [...state.strokes, action.payload]
      };
    
    case 'ADD_SHAPE':
      return {
        ...state,
        shapes: [...state.shapes, action.payload]
      };
    
    case 'ADD_TEXT':
      return {
        ...state,
        textElements: [...state.textElements, action.payload]
      };
    
    case 'UPDATE_TEXT':
      return {
        ...state,
        textElements: state.textElements.map(t => t.id === action.payload.id ? action.payload : t)
      };
    
    case 'DELETE_TEXT':
      return {
        ...state,
        textElements: state.textElements.filter(t => t.id !== action.payload)
      };
    
    case 'UPDATE_SHAPE':
      return {
        ...state,
        shapes: state.shapes.map(s => s.id === action.payload.id ? action.payload : s)
      };
    
    case 'DELETE_SHAPE':
      return {
        ...state,
        shapes: state.shapes.filter(s => s.id !== action.payload)
      };
    
    case 'DELETE_STROKE':
      return {
        ...state,
        strokes: state.strokes.filter(s => s.id !== action.payload)
      };
    
    case 'ADD_LIST':
      return {
        ...state,
        lists: [...state.lists, action.payload]
      };
    
    case 'UPDATE_LIST':
      return {
        ...state,
        lists: state.lists.map(l => l.id === action.payload.id ? action.payload : l)
      };
    
    case 'DELETE_LIST':
      return {
        ...state,
        lists: state.lists.filter(l => l.id !== action.payload)
      };
    
    case 'CLEAR_CANVAS':
      return {
        ...state,
        strokes: [],
        shapes: [],
        textElements: []
      };
    
    default:
      return state;
  }
}

const CollaborationContext = createContext<{
  state: CollaborationState;
  dispatch: React.Dispatch<CollaborationAction>;
}>({ state: initialState, dispatch: () => {} });

export function CollaborationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(collaborationReducer, initialState);

  // Simulate other users joining and activity
  useEffect(() => {
    // Real users will be added through actual connections
  }, [state.currentUser]);

  // Simulate cursor movements
  useEffect(() => {
    // Real cursor movements will come from actual user interactions
  }, [state.users, state.currentUser]);

  return (
    <CollaborationContext.Provider value={{ state, dispatch }}>
      {children}
    </CollaborationContext.Provider>
  );
}

export const useCollaboration = () => {
  const context = useContext(CollaborationContext);
  if (!context) {
    throw new Error('useCollaboration must be used within CollaborationProvider');
  }
  return context;
};