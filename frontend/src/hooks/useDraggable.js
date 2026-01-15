import { useState, useEffect, useRef, useCallback } from 'react';

export const useDraggable = (initialPosition = { x: 0, y: 0 }, elementRef = null) => {
    const [position, setPosition] = useState(initialPosition);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef(null);
    const initialPosRef = useRef(initialPosition);
    const constraintsRef = useRef({ minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity });
    
    // RequestAnimationFrame ref
    const rafRef = useRef(null);
    const targetPosRef = useRef(initialPosition);

    const handleStart = useCallback((clientX, clientY) => {
        setIsDragging(true);
        dragStartRef.current = { x: clientX, y: clientY };
        initialPosRef.current = position;

        // Calculate constraints if elementRef is provided
        if (elementRef && elementRef.current) {
            const rect = elementRef.current.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            
            // Calculate how much we can move in each direction from CURRENT position
            // minDeltaX: distance to left edge (negative)
            const minDeltaX = -rect.left;
            // maxDeltaX: distance to right edge (positive)
            const maxDeltaX = viewportWidth - rect.right;
            
            // minDeltaY: distance to top edge (negative)
            const minDeltaY = -rect.top;
            // maxDeltaY: distance to bottom edge (positive)
            const maxDeltaY = viewportHeight - rect.bottom;
            
            constraintsRef.current = {
                minX: position.x + minDeltaX,
                maxX: position.x + maxDeltaX,
                minY: position.y + minDeltaY,
                maxY: position.y + maxDeltaY
            };
        } else {
             constraintsRef.current = { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity };
        }
    }, [position, elementRef]);

    const handleMove = useCallback((clientX, clientY) => {
        if (!isDragging) return;

        const deltaX = clientX - dragStartRef.current.x;
        const deltaY = clientY - dragStartRef.current.y;

        let newX = initialPosRef.current.x + deltaX;
        let newY = initialPosRef.current.y + deltaY;

        // Apply constraints
        const { minX, maxX, minY, maxY } = constraintsRef.current;
        newX = Math.max(minX, Math.min(newX, maxX));
        newY = Math.max(minY, Math.min(newY, maxY));

        targetPosRef.current = { x: newX, y: newY };

        if (!rafRef.current) {
            rafRef.current = requestAnimationFrame(() => {
                setPosition(targetPosRef.current);
                rafRef.current = null;
            });
        }
    }, [isDragging]);

    const handleEnd = useCallback(() => {
        setIsDragging(false);
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
    }, []);

    // Mouse events
    const onMouseDown = (e) => handleStart(e.clientX, e.clientY);
    
    // Touch events
    const onTouchStart = (e) => {
        // Prevent default to stop scrolling while dragging? 
        // Might be annoying if it blocks scrolling when not intended.
        // e.preventDefault(); 
        const touch = e.touches[0];
        handleStart(touch.clientX, touch.clientY);
    };

    useEffect(() => {
        const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
        const onMouseUp = handleEnd;
        const onTouchMove = (e) => {
            const touch = e.touches[0];
            handleMove(touch.clientX, touch.clientY);
        };
        const onTouchEnd = handleEnd;

        if (isDragging) {
            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
            window.addEventListener('touchmove', onTouchMove, { passive: false });
            window.addEventListener('touchend', onTouchEnd);
        }

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onTouchEnd);
        };
    }, [isDragging, handleMove, handleEnd]);

    return {
        position,
        isDragging,
        onMouseDown,
        onTouchStart
    };
};
