import React, { useState, useEffect } from 'react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  TouchSensor
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './AgentChairList.css';

// 1. Chair Icon Component (SVG) - 32x32
const ChairIcon = ({ color = "#757575", size = 32 }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 32 32" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Backrest */}
    <path 
      d="M8 4C8 2.89543 8.89543 2 10 2H22C23.1046 2 24 2.89543 24 4V18H8V4Z" 
      stroke={color} 
      strokeWidth="2"
      fill={color}
      fillOpacity="0.2"
    />
    {/* Seat */}
    <rect 
      x="6" 
      y="18" 
      width="20" 
      height="4" 
      rx="1" 
      fill={color} 
    />
    {/* Legs */}
    <path d="M9 22V28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    <path d="M23 22V28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

// 2. Person Icon Component (SVG) - 24x24
const PersonIcon = ({ color = "#FF9800", size = 24 }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Head */}
    <circle cx="12" cy="7" r="4" fill={color} />
    {/* Body */}
    <path 
      d="M5 21C5 16.5 8 15 12 15C16 15 19 16.5 19 21" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round"
      fill={color}
      fillOpacity="0.4"
    />
  </svg>
);

// 3. Sortable Item Component
const SortableChairItem = (props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: props.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const { id, name, status, online, onRemove, onSelect, isSelected, isGuest } = props;

  // Determine classes based on status
  let statusClass = '';
  if (!online) statusClass = 'offline';
  else if (status === 'thinking' || status === 'speaking') statusClass = 'busy';
  else statusClass = 'online';

  if (isSelected) statusClass += ' selected';
  if (isDragging) statusClass += ' dragging';
  if (status === 'speaking') statusClass += ' speaking';

  // Determine colors based on role/id
  let personColor = "#9E9E9E"; // Default Grey
  if (id === 'judge') personColor = "#9C27B0"; // Purple
  else if (id === 'proponent') personColor = "#2196F3"; // Blue
  else if (id === 'opponent') personColor = "#F44336"; // Red
  else personColor = "#FF9800"; // Orange for guests

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`participant-item ${statusClass}`}
      {...attributes} 
      {...listeners}
      onClick={() => onSelect(id)}
      title={`${name} (${status})`}
    >
      <div className="visual-wrapper">
        <div className="person-layer">
            <PersonIcon color={personColor} size={24} />
        </div>
        <div className="chair-layer">
            <ChairIcon color={online ? "#555" : "#ccc"} size={32} />
        </div>
        
        {/* Status Indicator Dot */}
        <div className="status-dot"></div>

        {/* Delete Button for guests only */}
        {isGuest && (
            <button 
                className="delete-btn" 
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove(id);
                }}
            >
                ×
            </button>
        )}
      </div>
      <span className="participant-name">{name}</span>
      {status === 'speaking' && <div className="speaking-badge">Speaking</div>}
    </div>
  );
};

// 4. Main List Component
export default function AgentChairList({ agentsStatus, guests = [] }) {
  // Initialize with default agents
  const [items, setItems] = useState([
    { id: 'judge', name: 'Judge', role: 'Judge', isAgent: true },
    { id: 'proponent', name: 'Proponent', role: 'Proponent', isAgent: true },
    { id: 'opponent', name: 'Opponent', role: 'Opponent', isAgent: true },
  ]);

  const [selectedId, setSelectedId] = useState(null);

  // Sync guests from props to items state
  useEffect(() => {
    setItems((currentItems) => {
        // 1. Identify current guests in items
        const currentGuestIds = currentItems.filter(i => !i.isAgent).map(i => i.id);
        const newGuestIds = guests.map(g => g.id);
        
        // Check if guests changed (simple length and id check)
        const isSame = currentGuestIds.length === newGuestIds.length && 
                       currentGuestIds.every(id => newGuestIds.includes(id)) &&
                       newGuestIds.every(id => currentGuestIds.includes(id));

        if (isSame) {
            return currentItems;
        }

        // 2. Remove guests that are no longer in props
        let nextItems = currentItems.filter(item => 
            item.isAgent || newGuestIds.includes(item.id)
        );

        // 3. Add new guests that are not in items
        const guestsToAdd = guests.filter(g => !currentGuestIds.includes(g.id));
        
        // Map guest object to item format
        const newItems = guestsToAdd.map(g => ({
            id: g.id,
            name: g.name || 'Guest',
            role: 'Observer',
            isAgent: false
        }));

        return [...nextItems, ...newItems];
    });
  }, [guests]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Optional: Manually add a placeholder guest if needed for testing UI without backend
  const handleAddManual = () => {
     // This is just for visual testing as requested
     const id = `manual-${Date.now()}`;
     setItems([...items, { id, name: 'Test User', role: 'Observer', isAgent: false, manual: true }]);
  };

  const handleRemove = (id) => {
      setItems(items.filter(i => i.id !== id));
  };

  return (
    <div className="chair-list-container">
      <div className="chair-list-header">
        <h3>Participants ({items.length})</h3>
        {/* <button className="add-btn" onClick={handleAddManual}>+</button> */}
      </div>
      
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext 
          items={items.map(i => i.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="chair-grid">
            {items.map((item) => {
              let currentStatus = 'idle';
              let isOnline = true;

              if (item.isAgent) {
                 currentStatus = agentsStatus[item.id] || 'idle';
                 isOnline = true; 
              } else {
                 // For guests, we assume online if they are in the list (since list comes from connected socket)
                 // Unless it's a manual test item
                 isOnline = true;
                 currentStatus = 'idle'; 
              }

              return (
                <SortableChairItem 
                  key={item.id} 
                  id={item.id}
                  name={item.name}
                  status={currentStatus}
                  online={isOnline}
                  isSelected={selectedId === item.id}
                  onSelect={setSelectedId}
                  onRemove={handleRemove}
                  isGuest={!item.isAgent}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
