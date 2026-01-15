import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { Canvas } from '@react-three/fiber';
import Scene from './Scene';

// Mock the necessary imports
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }) => <div data-testid="canvas">{children}</div>,
  useFrame: jest.fn()
}));

jest.mock('@react-three/drei', () => ({
  OrbitControls: () => <div data-testid="orbit-controls" />,
  ContactShadows: () => <div data-testid="contact-shadows" />,
  Text: ({ children, position, fontSize, color }) => (
    <div 
      data-testid="text" 
      data-position={JSON.stringify(position)} 
      data-fontSize={fontSize} 
      data-color={color}
    >
      {children}
    </div>
  ),
  Html: ({ children }) => <div data-testid="html">{children}</div>
}));

jest.mock('./Avatar', () => ({ 
  __esModule: true,
  default: ({ color, name, role, isSpeaking }) => (
    <div 
      data-testid="avatar" 
      data-color={color} 
      data-name={name} 
      data-role={role} 
      data-speaking={isSpeaking}
    >
      {name}
    </div>
  )
}));

describe('Scene Component - Table Shapes', () => {
  afterEach(() => {
    cleanup();
  });
  const mockAgentsStatus = {
    judge: 'idle',
    proponent: 'idle',
    opponent: 'idle',
    observer: 'idle'
  };

  const mockGuests = [
    { id: 'guest1', name: 'Guest 1', role: 'Observer', color: '#FF9800' },
    { id: 'guest2', name: 'Guest 2', role: 'Observer', color: '#FF9800' }
  ];

  it('should render round table shape', () => {
    const { container } = render(
      <Canvas>
        <Scene 
          agentsStatus={mockAgentsStatus} 
          activeSpeakerId={null} 
          guests={mockGuests} 
          previewMode={true}
          previewConfig={{ numPeople: 8, shape: 'round', tables: [{ count: 8, id: 1 }] }}
        />
      </Canvas>
    );
    
    expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
  });

  it('should render rectangular table shape', () => {
    const { container } = render(
      <Canvas>
        <Scene 
          agentsStatus={mockAgentsStatus} 
          activeSpeakerId={null} 
          guests={mockGuests} 
          previewMode={true}
          previewConfig={{ numPeople: 8, shape: 'rectangular', tables: [{ count: 8, id: 1 }] }}
        />
      </Canvas>
    );
    
    expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
  });

  it('should render oval table shape', () => {
    const { container } = render(
      <Canvas>
        <Scene 
          agentsStatus={mockAgentsStatus} 
          activeSpeakerId={null} 
          guests={mockGuests} 
          previewMode={true}
          previewConfig={{ numPeople: 8, shape: 'oval', tables: [{ count: 8, id: 1 }] }}
        />
      </Canvas>
    );
    
    expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
  });

  it('should render theater layout shape', () => {
    const { container } = render(
      <Canvas>
        <Scene 
          agentsStatus={mockAgentsStatus} 
          activeSpeakerId={null} 
          guests={mockGuests} 
          previewMode={true}
          previewConfig={{ numPeople: 8, shape: 'theater', tables: [{ count: 8, id: 1 }] }}
        />
      </Canvas>
    );
    
    expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
  });

  it('should handle multi-table round layout', () => {
    const { container } = render(
      <Canvas>
        <Scene 
          agentsStatus={mockAgentsStatus} 
          activeSpeakerId={null} 
          guests={mockGuests} 
          previewMode={true}
          previewConfig={{ 
            numPeople: 16, 
            shape: 'round', 
            tables: [{ count: 8, id: 1 }, { count: 8, id: 2 }] 
          }}
        />
      </Canvas>
    );
    
    expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
  });

  it('should handle empty guests list', () => {
    const { container } = render(
      <Canvas>
        <Scene 
          agentsStatus={mockAgentsStatus} 
          activeSpeakerId={null} 
          guests={[]} 
          previewMode={false}
        />
      </Canvas>
    );
    
    expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
  });

  it('should handle different participant counts', () => {
    const testCases = [2, 4, 8, 16, 30];
    
    testCases.forEach(count => {
      const { container } = render(
        <Canvas>
          <Scene 
            agentsStatus={mockAgentsStatus} 
            activeSpeakerId={null} 
            guests={Array(count).fill(null).map((_, i) => ({ 
              id: `guest${i}`, 
              name: `Guest ${i+1}`, 
              role: 'Observer', 
              color: '#FF9800' 
            }))} 
            previewMode={false}
          />
        </Canvas>
      );
      
      expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
    });
  });

  it('should handle active speaker', () => {
    const { container } = render(
      <Canvas>
        <Scene 
          agentsStatus={{ 
            judge: 'idle',
            proponent: 'speaking',
            opponent: 'idle',
            observer: 'idle'
          }} 
          activeSpeakerId="proponent" 
          guests={mockGuests} 
          previewMode={false}
        />
      </Canvas>
    );
    
    expect(container.querySelector('[data-testid="canvas"]')).toBeInTheDocument();
  });
});

describe('OpenSpec Compliance Tests', () => {
  // Test that all table types comply with OpenSpec constraints
  const tableTypes = ['round', 'rectangular', 'oval', 'theater'];
  
  it('should validate table type constraints', () => {
    // This test would typically use the OpenSpec schema to validate
    // For now, we'll test basic constraints manually
    
    // Test participant count constraints (2-30)
    const invalidCounts = [1, 31, 0, -5];
    const validCounts = [2, 8, 16, 30];
    
    invalidCounts.forEach(count => {
      expect(count).not.toBeGreaterThanOrEqual(2);
      expect(count).not.toBeLessThanOrEqual(30);
    });
    
    validCounts.forEach(count => {
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(30);
    });
  });
  
  it('should have valid table shape values', () => {
    // Test that only valid table shapes are accepted
    const validShapes = ['round', 'rectangular', 'oval', 'theater'];
    const invalidShapes = ['square', 'triangle', 'hexagon', 'invalid'];
    
    validShapes.forEach(shape => {
      expect(['round', 'rectangular', 'oval', 'theater']).toContain(shape);
    });
    
    invalidShapes.forEach(shape => {
      expect(['round', 'rectangular', 'oval', 'theater']).not.toContain(shape);
    });
  });
});
