import * as Y from 'yjs';
import { AwarenessState, AwarenessChangeHandler } from './types';

export class Awareness {
  private awareness: Y.Awareness;
  private changeHandlers: AwarenessChangeHandler[] = [];

  constructor(doc: Y.Doc, userId: string, userName: string, userColor?: string) {
    this.awareness = new Y.Awareness(doc);
    
    // Set local state
    this.awareness.setLocalState({
      user: {
        id: userId,
        name: userName,
        color: userColor || this.generateColor(),
        avatar: this.generateAvatar(userName)
      },
      presence: 'active',
      lastSeen: Date.now()
    });

    // Set up change tracking
    this.awareness.on('change', (event: any) => {
      this.handleAwarenessChange(event);
    });
  }

  /**
   * Update user presence
   */
  updatePresence(presence: 'active' | 'idle' | 'away'): void {
    const currentState = this.awareness.getLocalState() as AwarenessState;
    this.awareness.setLocalState({
      ...currentState,
      presence,
      lastSeen: Date.now()
    });
  }

  /**
   * Update cursor position
   */
  updateCursor(cursor: AwarenessState['cursor']): void {
    const currentState = this.awareness.getLocalState() as AwarenessState;
    this.awareness.setLocalState({
      ...currentState,
      cursor,
      lastSeen: Date.now()
    });
  }

  /**
   * Get all awareness states
   */
  getStates(): Map<number, AwarenessState> {
    return this.awareness.getStates();
  }

  /**
   * Get local state
   */
  getLocalState(): AwarenessState {
    return this.awareness.getLocalState() as AwarenessState;
  }

  /**
   * Subscribe to awareness changes
   */
  onChange(handler: AwarenessChangeHandler): () => void {
    this.changeHandlers.push(handler);

    return () => {
      const index = this.changeHandlers.indexOf(handler);
      if (index !== -1) {
        this.changeHandlers.splice(index, 1);
      }
    };
  }

  /**
   * Get connected users
   */
  getConnectedUsers(): AwarenessState[] {
    const states = this.awareness.getStates();
    return Array.from(states.values());
  }

  /**
   * Check if user is online
   */
  isUserOnline(userId: string): boolean {
    const states = this.awareness.getStates();
    return Array.from(states.values()).some(state => 
      state.user.id === userId && state.presence !== 'away'
    );
  }

  /**
   * Get user by ID
   */
  getUserById(userId: string): AwarenessState | null {
    const states = this.awareness.getStates();
    for (const state of states.values()) {
      if (state.user.id === userId) {
        return state;
      }
    }
    return null;
  }

  /**
   * Destroy awareness instance
   */
  destroy(): void {
    this.awareness.destroy();
  }

  private handleAwarenessChange(event: any): void {
    const states = this.awareness.getStates();
    
    this.changeHandlers.forEach(handler => {
      try {
        handler(states);
      } catch (error) {
        console.error('Error in awareness change handler:', error);
      }
    });
  }

  private generateColor(): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  private generateAvatar(name: string): string {
    // Simple avatar generation based on name
    const initials = name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
    
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=32`;
  }
}
