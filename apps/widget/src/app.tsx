import { useState } from 'preact/hooks';
import './index.css';

export function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div class="cleo-widget-container">
      {isOpen && (
        <div class="cleo-widget-modal">
          <div class="cleo-widget-header">
            <h4>Chat with Cleo</h4>
            <button onClick={() => setIsOpen(false)}>✕</button>
          </div>
          <div class="cleo-widget-body">
            <p>Welcome! How can I help you today?</p>
          </div>
          <div class="cleo-widget-footer">
            <input type="text" placeholder="Type a message..." />
            <button>Send</button>
          </div>
        </div>
      )}
      <button 
        class="cleo-widget-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        💬
      </button>
    </div>
  );
}
