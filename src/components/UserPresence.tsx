import React from 'react';
import { User } from '../types';
import { Circle } from 'lucide-react';

interface UserPresenceProps {
  users: User[];
  currentUserId: string;
}

export function UserPresence({ users, currentUserId }: UserPresenceProps) {
  const otherUsers = users.filter(u => u.id !== currentUserId);

  return (
    <div className="absolute top-4 right-4 bg-black/20 backdrop-blur-sm rounded-lg p-3">
      <div className="flex items-center gap-2 mb-2">
        <Circle className="w-4 h-4 text-green-400 fill-green-400" />
        <span className="text-white text-sm font-medium">
          {users.length} online
        </span>
      </div>
      
      <div className="space-y-1">
        {users.map(user => (
          <div key={user.id} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full border-2 border-white/50"
              style={{ backgroundColor: user.color }}
            />
            <span className={`text-xs ${user.id === currentUserId ? 'text-blue-300 font-medium' : 'text-white/80'}`}>
              {user.username} {user.id === currentUserId && '(you)'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}