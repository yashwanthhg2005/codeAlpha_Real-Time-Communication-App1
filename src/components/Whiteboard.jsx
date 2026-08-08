import React, { useRef, useState, useEffect } from 'react';
import { useMeeting } from '../context/MeetingContext';
import {
  Pencil,
  Highlighter,
  Eraser,
  Minus,
  Square,
  Circle,
  Type,
  RotateCcw,
  RotateCw,
  Trash2,
  Download,
  Check,
  Undo
} from 'lucide-react';
import Button from './Button';

const Whiteboard = () => {
  const {
    updateWhiteboard,
    clearWhiteboard,
    whiteboardHistory,
    setWhiteboardSyncCallback,
    isDemoMode
  } = useMeeting();

  const canvasRef = useRef(null);
  const contextRef = useRef(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pencil'); // 'pencil' | 'highlighter' | 'eraser' | 'line' | 'rect' | 'circle' | 'text'
  const [color, setColor] = useState('#6366f1');
  const [size, setSize] = useState(3);
  const [inputText, setInputText] = useState('');
  const [textPos, setTextPos] = useState({ x: 0, y: 0 });
  const [showTextInput, setShowTextInput] = useState(false);

  // Undo/Redo stacks
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // Coordinate references
  const startPos = useRef({ x: 0, y: 0 });
  const currentAction = useRef(null);

  // Set up predefined color palette
  const colors = [
    '#ffffff', // White (Eraser/Draw)
    '#f3f4f6', // Light gray
    '#ef4444', // Red
    '#f59e0b', // Amber
    '#10b981', // Emerald
    '#06b6d4', // Cyan
    '#6366f1', // Indigo
    '#a855f7', // Purple
    '#ec4899', // Pink
  ];

  // Initialize canvas context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set display size based on parent container
    const rect = canvas.parentNode.getBoundingClientRect();
    canvas.width = rect.width * 2; // high DPI scale
    canvas.height = Math.max(rect.height, 450) * 2;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${Math.max(rect.height, 450)}px`;

    const context = canvas.getContext('2d');
    context.scale(2, 2);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    contextRef.current = context;

    redrawCanvas();
  }, []);

  // Handle remote drawing updates
  useEffect(() => {
    setWhiteboardSyncCallback((action) => {
      if (action.type === 'clear') {
        setHistory([]);
        setRedoStack([]);
        clearLocalCanvas();
        return;
      }
      
      setHistory((prev) => {
        const next = [...prev, action];
        setTimeout(() => redrawCanvas(next), 0);
        return next;
      });
    });

    return () => {
      setWhiteboardSyncCallback(null);
    };
  }, []);

  // Sync state history from meeting context (if joined late)
  useEffect(() => {
    if (whiteboardHistory.length > 0 && history.length === 0) {
      setHistory(whiteboardHistory);
      setTimeout(() => redrawCanvas(whiteboardHistory), 50);
    }
  }, [whiteboardHistory]);

  const clearLocalCanvas = () => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Re-draw all history actions onto the canvas
  const redrawCanvas = (actionsList = history) => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) return;

    clearLocalCanvas();

    actionsList.forEach((act) => {
      context.beginPath();
      context.strokeStyle = act.color;
      context.lineWidth = act.size;
      context.globalAlpha = act.tool === 'highlighter' ? 0.4 : 1.0;

      if (act.tool === 'pencil' || act.tool === 'highlighter' || act.tool === 'eraser') {
        const pts = act.points;
        if (!pts || pts.length === 0) return;
        context.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          context.lineTo(pts[i].x, pts[i].y);
        }
        context.stroke();
      } else if (act.tool === 'line') {
        context.moveTo(act.startX, act.startY);
        context.lineTo(act.endX, act.endY);
        context.stroke();
      } else if (act.tool === 'rect') {
        const w = act.endX - act.startX;
        const h = act.endY - act.startY;
        context.strokeRect(act.startX, act.startY, w, h);
      } else if (act.tool === 'circle') {
        const rx = Math.abs(act.endX - act.startX);
        const ry = Math.abs(act.endY - act.startY);
        const radius = Math.sqrt(rx * rx + ry * ry);
        context.arc(act.startX, act.startY, radius, 0, 2 * Math.PI);
        context.stroke();
      } else if (act.tool === 'text') {
        context.fillStyle = act.color;
        context.font = `${act.size * 5 + 12}px sans-serif`;
        context.fillText(act.text, act.startX, act.startY);
      }
    });

    // Reset alpha
    context.globalAlpha = 1.0;
  };

  // Calculate mouse position relative to canvas
  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Support touch events
    if (e.touches && e.touches[0]) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e) => {
    const { x, y } = getCoordinates(e);
    startPos.current = { x, y };

    if (tool === 'text') {
      setTextPos({ x, y });
      setShowTextInput(true);
      return;
    }

    setIsDrawing(true);

    const initialAction = {
      tool,
      color: tool === 'eraser' ? '#0a0e1a' : color, // Erase with background color
      size,
      points: [{ x, y }],
      startX: x,
      startY: y,
      endX: x,
      endY: y,
    };

    currentAction.current = initialAction;
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || !currentAction.current) return;
    const { x, y } = getCoordinates(e);
    const context = contextRef.current;
    if (!context) return;

    if (tool === 'pencil' || tool === 'highlighter' || tool === 'eraser') {
      // Append coordinates
      currentAction.current.points.push({ x, y });
      
      // Temporary draw line segment for responsive display
      context.beginPath();
      context.strokeStyle = currentAction.current.color;
      context.lineWidth = currentAction.current.size;
      context.globalAlpha = tool === 'highlighter' ? 0.4 : 1.0;
      
      const pts = currentAction.current.points;
      const len = pts.length;
      if (len > 1) {
        context.moveTo(pts[len - 2].x, pts[len - 2].y);
        context.lineTo(pts[len - 1].x, pts[len - 1].y);
        context.stroke();
      }
      context.globalAlpha = 1.0;
    } else {
      // For shapes, update end position and redraw history + current shape preview
      currentAction.current.endX = x;
      currentAction.current.endY = y;
      
      redrawCanvas([...history, currentAction.current]);
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentAction.current) {
      const nextHistory = [...history, currentAction.current];
      setHistory(nextHistory);
      setRedoStack([]); // Clear redo
      updateWhiteboard(currentAction.current);
      currentAction.current = null;
    }
  };

  // Text tools submit handler
  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) {
      setShowTextInput(false);
      return;
    }

    const textAction = {
      tool: 'text',
      color,
      size,
      startX: textPos.x,
      startY: textPos.y,
      text: inputText,
    };

    const nextHistory = [...history, textAction];
    setHistory(nextHistory);
    updateWhiteboard(textAction);
    
    setInputText('');
    setShowTextInput(false);
    
    setTimeout(() => redrawCanvas(nextHistory), 0);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const newHistory = [...history];
    const undone = newHistory.pop();
    setHistory(newHistory);
    setRedoStack((prev) => [undone, ...prev]);
    redrawCanvas(newHistory);
    
    // Simulate updating peer canvases
    // For complete synchronization, socket would broadcast full list
    if (isDemoMode) {
      // In demo mode we just redraw local
    }
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const newRedo = [...redoStack];
    const redone = newRedo.shift();
    setRedoStack(newRedo);
    
    const newHistory = [...history, redone];
    setHistory(newHistory);
    updateWhiteboard(redone);
    
    setTimeout(() => redrawCanvas(newHistory), 0);
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the whiteboard?')) {
      setHistory([]);
      setRedoStack([]);
      clearLocalCanvas();
      clearWhiteboard();
    }
  };

  // Convert board canvas to a PNG image file download
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create a temporary canvas with white background to draw on
    const downloadCanvas = document.createElement('canvas');
    downloadCanvas.width = canvas.width;
    downloadCanvas.height = canvas.height;
    const downloadContext = downloadCanvas.getContext('2d');

    // Fill background solid
    downloadContext.fillStyle = '#0a0e1a';
    downloadContext.fillRect(0, 0, downloadCanvas.width, downloadCanvas.height);

    // Draw active board
    downloadContext.drawImage(canvas, 0, 0);

    const link = document.createElement('a');
    link.download = `ConnectSphere_Whiteboard_${Date.now()}.png`;
    link.href = downloadCanvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: 'var(--bg-primary)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      border: '1px solid var(--border-color)',
      position: 'relative'
    }}>
      {/* Board Controls toolbar */}
      <div className="glass-panel" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 1rem',
        borderTop: 'none',
        borderLeft: 'none',
        borderRight: 'none',
        overflowX: 'auto',
        gap: '1rem',
        flexShrink: 0
      }} className="whiteboard-toolbar">
        
        {/* Tool selectors */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {[
            { id: 'pencil', icon: Pencil, label: 'Pencil' },
            { id: 'highlighter', icon: Highlighter, label: 'Highlighter' },
            { id: 'eraser', icon: Eraser, label: 'Eraser' },
            { id: 'line', icon: Minus, label: 'Line' },
            { id: 'rect', icon: Square, label: 'Rectangle' },
            { id: 'circle', icon: Circle, label: 'Circle' },
            { id: 'text', icon: Type, label: 'Text' },
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = tool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => { setTool(t.id); setShowTextInput(false); }}
                className="btn-icon"
                style={{
                  backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                  color: isSelected ? '#ffffff' : 'var(--text-primary)',
                  padding: '0.5rem',
                  display: 'flex',
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)'
                }}
                title={t.label}
              >
                <Icon size={16} />
              </button>
            );
          })}
        </div>

        {/* Color Palette selectors */}
        {tool !== 'eraser' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            {colors.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{
                  backgroundColor: c,
                  width: '20px',
                  height: '20px',
                  borderRadius: 'var(--radius-full)',
                  border: color === c ? '2px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.2)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0
                }}
              >
                {color === c && (
                  <Check size={10} style={{ color: c === '#ffffff' || c === '#f3f4f6' ? '#000' : '#fff' }} />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Size Slider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Size</span>
          <input
            type="range"
            min="1"
            max="25"
            value={size}
            onChange={(e) => setSize(parseInt(e.target.value))}
            style={{
              width: '80px',
              accentColor: 'var(--accent-primary)',
              cursor: 'pointer'
            }}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '15px' }}>{size}</span>
        </div>

        {/* Undo/Redo & Utility operations */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="btn-icon"
            style={{ padding: '0.5rem', display: 'flex', cursor: 'pointer' }}
            title="Undo"
          >
            <RotateCcw size={16} />
          </button>
          
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="btn-icon"
            style={{ padding: '0.5rem', display: 'flex', cursor: 'pointer' }}
            title="Redo"
          >
            <RotateCw size={16} />
          </button>
          
          <button
            onClick={handleClear}
            className="btn-icon"
            style={{ padding: '0.5rem', display: 'flex', cursor: 'pointer' }}
            title="Clear Board"
          >
            <Trash2 size={16} style={{ color: 'var(--danger)' }} />
          </button>
          
          <button
            onClick={handleDownload}
            className="btn-icon"
            style={{ padding: '0.5rem', display: 'flex', cursor: 'pointer' }}
            title="Download PNG"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* Canvas Drawing Surface */}
      <div style={{
        flex: 1,
        backgroundColor: '#0a0e1a', // Keep standard dark space for sketchboard
        cursor: tool === 'eraser' ? 'cell' : 'crosshair',
        overflow: 'hidden',
        position: 'relative',
        minHeight: '400px'
      }}>
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
          style={{ display: 'block', backgroundColor: 'transparent' }}
        />

        {/* Text Input floating prompt overlay */}
        {showTextInput && (
          <form
            onSubmit={handleTextSubmit}
            style={{
              position: 'absolute',
              top: `${textPos.y}px`,
              left: `${textPos.x}px`,
              display: 'flex',
              gap: '0.25rem',
              zIndex: 10,
              backgroundColor: 'var(--bg-secondary)',
              padding: '0.35rem',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid var(--border-color)'
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text..."
              autoFocus
              className="form-input"
              style={{
                padding: '0.35rem 0.5rem',
                fontSize: '0.85rem',
                width: '150px'
              }}
            />
            <Button
              type="submit"
              variant="primary"
              style={{ padding: '0.35rem', display: 'flex' }}
            >
              <Check size={14} />
            </Button>
          </form>
        )}
      </div>
      
      <style>{`
        .whiteboard-toolbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default Whiteboard;
