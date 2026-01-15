import React, { Suspense, useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import Avatar from './Avatar';

// Camera Rig for Auto-Focus (OpenSpec)
const CameraRig = ({ activeSpeakerId, participants }) => {
    const { camera, controls } = useThree();
    const lastSpeakerRef = useRef(null);
    
    // Find speaker position
    const speaker = participants.find(p => p.id === activeSpeakerId);
    
    useFrame((state, delta) => {
        if (speaker) {
            // Debug Log for Switching (Verification Step 3)
            if (lastSpeakerRef.current !== activeSpeakerId) {
                console.log(`[CameraRig] Switching focus to: ${speaker.name} (${activeSpeakerId})`);
                lastSpeakerRef.current = activeSpeakerId;
            }

            // Re-calculate angle based on index
            const index = participants.findIndex(p => p.id === activeSpeakerId);
            const total = participants.length;
            // Angle formula from layoutData: (i / count) * Math.PI * 2 - Math.PI / 2;
            const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
            
            // Target Azimuth: Opposite to the speaker's position to face them
            const targetAzimuth = -angle - Math.PI / 2 + Math.PI; 
            
            // Zoom Logic (OpenSpec): Move camera closer (reduce radius) when focusing
            const targetRadius = 3.0; // Closeup distance
            const targetHeight = 1.5; // Face level
            
            const controls = state.controls;
            if (controls) {
                // Smoothly interpolate current azimuth to target
                let currentAzimuth = controls.getAzimuthalAngle();
                let targetAz = targetAzimuth % (2 * Math.PI);
                
                // Normalize to -PI to PI range
                if (targetAz > Math.PI) targetAz -= 2 * Math.PI;
                if (targetAz < -Math.PI) targetAz += 2 * Math.PI;
                
                // Shortest path logic
                const diff = targetAz - currentAzimuth;
                const normalizedDiff = Math.atan2(Math.sin(diff), Math.cos(diff));
                const targetAdjusted = currentAzimuth + normalizedDiff;
                
                // Damping: Frame-rate independent smoothing
                const smoothFactor = 1 - Math.exp(-4.0 * delta); 
                
                const nextAngle = THREE.MathUtils.lerp(currentAzimuth, targetAdjusted, smoothFactor);
                
                // Apply Azimuth
                controls.setAzimuthalAngle(nextAngle);
                
                // Apply Zoom (Distance) & Height
                // OrbitControls handles distance via min/max or current position relative to target.
                // We can lerp the camera position directly, but OrbitControls might fight it.
                // Better to lerp `controls.object.position` and `controls.target`.
                
                // Current camera spherical coords
                const spherical = new THREE.Spherical();
                spherical.setFromVector3(controls.object.position.clone().sub(controls.target));
                
                // Lerp Radius (Zoom)
                spherical.radius = THREE.MathUtils.lerp(spherical.radius, targetRadius, smoothFactor);
                
                // Lerp Polar Angle (Height) - Adjusting polar angle affects height relative to target
                // Target Y=1.5 means we want to look at head height.
                // Let's adjust target Y first.
                controls.target.y = THREE.MathUtils.lerp(controls.target.y, targetHeight, smoothFactor);
                
                // Apply spherical updates back to camera position
                controls.object.position.setFromSpherical(spherical).add(controls.target);
                
                controls.update();
            }
        }
    });
    
    return null;
};

export default function Scene({ agentsStatus, activeSpeakerId, guests = [], customAgents = [], previewMode = false, previewConfig = null, finalConfig = null, animationEnabled = true }) {
  // State for selected agent (Highligting)
  const [selectedAgentId, setSelectedAgentId] = React.useState(null);

  // Background Click to Deselect
  const handleBackgroundClick = (e) => {
      // Only deselect if clicking on empty space (not on an avatar)
      // The Avatar component handles stopPropagation if clicked
      setSelectedAgentId(null);
  };

  // Calculate participants list
  const participants = useMemo(() => {
    if (previewMode && previewConfig) {
        // Generate mock participants for preview
        const mock = [];
        for (let i = 0; i < previewConfig.numPeople; i++) {
            mock.push({
                id: `mock-${i}`,
                name: `User ${i+1}`,
                role: 'Preview',
                color: i < 3 ? '#9C27B0' : '#FF9800' // Simulate mix
            });
        }
        return mock;
    }

    // Normal Mode
    const fixedAgents = [
      { id: 'proponent1', name: 'Alex', role: 'Proponent', color: '#F44336' }, // Red
      { id: 'proponent2', name: 'Emma', role: 'Proponent', color: '#D32F2F' }, // Darker Red
      { id: 'opponent1', name: 'Sam', role: 'Opponent', color: '#2196F3' },   // Blue
      { id: 'opponent2', name: 'Lily', role: 'Opponent', color: '#1976D2' },  // Darker Blue
      { id: 'judge', name: 'Justice', role: 'Judge', color: '#9C27B0' }
    ];

    const allAgents = [...fixedAgents, ...customAgents.map(a => ({
      id: a.id,
      name: a.name,
      role: a.role,
      color: a.type === 'proponent' ? '#F44336' : 
             a.type === 'opponent' ? '#2196F3' : 
             a.type === 'judge' ? '#9C27B0' : '#FF9800'
    }))];

    const guestParticipants = guests.map(g => ({
      id: g.id,
      name: g.name || 'Guest',
      role: 'Observer',
      color: '#FF9800'
    }));

    return [...allAgents, ...guestParticipants];
  }, [guests, customAgents, previewMode, previewConfig]);

  // Determine Shape and Sizing
  const shape = finalConfig?.shape || (previewMode && previewConfig?.shape ? previewConfig.shape : 'round');
  
  // Constants
  const minRadius = 1; 
  const spacingPerPerson = 2.5; 
  // User Requirement: 110cm per person (60cm seat + 50cm gap)
  const PER_PERSON_ARC_ROUND = 1.1; // 1.1 units (meters)
  
  const total = participants.length;

  // Layout Calculation
  let layoutData = useMemo(() => {
    if (shape === 'round') {
        // Check for multiple tables in preview config
        if (previewMode && previewConfig?.tables) {
            // Multi-table mode
            const tables = previewConfig.tables.map((t, i) => {
                // Per table calculation
                const circumference = t.count * PER_PERSON_ARC_ROUND;
                const diameter = circumference / Math.PI;
                const radius = diameter / 2;
                
                // Position tables
                const xOffset = (i - (previewConfig.tables.length - 1) / 2) * (radius * 2 + 2.0);
                
                return {
                    id: t.id,
                    count: t.count,
                    radius: Math.max(0.8, radius), // Ensure visible minimum
                    position: [xOffset, 0, 0]
                };
            });
            return { type: 'multi-round', tables };
        }

        // Single Round Table (Fallback or Normal Mode)
        const circumference = total * PER_PERSON_ARC_ROUND;
        const calculatedRadius = circumference / (2 * Math.PI);
        const radius = Math.max(2, calculatedRadius);
        return { type: 'round', radius, width: radius*2, depth: radius*2 };

    } else if (shape === 'rectangular') {
        const length = (Math.ceil(total / 2) * 0.8) + 1.2; 
        const width = total > 10 ? 1.6 : 1.4;
        return { type: 'rectangular', length, width, depth: width }; 
    } else if (shape === 'oval') {
        const length = (Math.ceil(total / 2) * 0.8) + 1.2;
        const width = total > 10 ? 1.6 : 1.4;
        return { type: 'oval', length, width, depth: width };
    } else if (shape === 'theater') {
        return { type: 'theater', width: 10, depth: 10 };
    }
    return { type: 'round', radius: 4 };
  }, [total, shape, previewMode, previewConfig]);

  // Helper to get position for index i
  const getPosition = (i, count, layout) => {
    if (layout.type === 'theater') {
        // Theater Mode: Agents on Stage, Guests in Rows
        const isAgent = participants[i].role === 'Judge' || participants[i].role === 'Proponent' || participants[i].role === 'Opponent';
        
        if (isAgent) {
            // Stage Positions
            const offset = (i - 1) * 2.0; // Simple line on stage
            return { pos: [offset, 0.5, -3], rot: [0, 0, 0] }; // Elevated slightly, back of room is +Z
        } else {
            // Audience Positions
            // Filter out agents to get guest index
            const agentCount = participants.filter(p => p.role === 'Judge' || p.role === 'Proponent' || p.role === 'Opponent').length;
            const guestIndex = i - agentCount; // Assuming agents are first in list (usually true)
            // If guests are mixed in preview mode (mock), this logic needs to be robust.
            // In preview mode, all might be 'Preview' role.
            
            const effectiveIndex = i; // Use raw index for preview mode simplicity if no agents
            
            const SEATS_PER_ROW = 8;
            const ROW_SPACING = 1.2;
            const SEAT_SPACING = 1.0;
            const AISLE_GAP = 1.0; // 100cm aisle
            
            const row = Math.floor(effectiveIndex / SEATS_PER_ROW);
            const col = effectiveIndex % SEATS_PER_ROW;
            
            // Calculate X with Aisle split
            // 4 seats Left, Aisle, 4 seats Right
            const halfRow = SEATS_PER_ROW / 2;
            let x = (col - (SEATS_PER_ROW - 1) / 2) * SEAT_SPACING;
            
            if (col >= halfRow) x += AISLE_GAP / 2;
            else x -= AISLE_GAP / 2;
            
            const z = row * ROW_SPACING;
            
            // Stagger odd rows
            if (row % 2 !== 0) {
                x += SEAT_SPACING / 2;
            }
            
            return { pos: [x, 0, z + 2], rot: [0, Math.PI, 0] }; // Facing -Z (Stage)
        }
    }
    else if (layout.type === 'multi-round') {
        // Find which table this person belongs to
        // We need to know the index relative to the table.
        // Since we don't have global index to table map easily here without pre-calc,
        // let's assume sequential assignment based on previewConfig.tables
        
        let currentTableIndex = 0;
        let peopleCounted = 0;
        
        for (let tIdx = 0; tIdx < layout.tables.length; tIdx++) {
            if (i < peopleCounted + layout.tables[tIdx].count) {
                currentTableIndex = tIdx;
                break;
            }
            peopleCounted += layout.tables[tIdx].count;
        }
        
        const table = layout.tables[currentTableIndex];
        const indexInTable = i - peopleCounted;
        
        const angle = (indexInTable / table.count) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * table.radius + table.position[0];
        const z = Math.sin(angle) * table.radius + table.position[2];
        
        return { pos: [x, 0, z], rot: [0, -angle - Math.PI/2, 0] };
    }
    else if (layout.type === 'round') {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * layout.radius;
        const z = Math.sin(angle) * layout.radius;
        return { pos: [x, 0, z], rot: [0, -angle - Math.PI/2, 0] };
    } 
    else if (layout.type === 'rectangular' || layout.type === 'oval') {
        // ... (existing rectangular/oval logic)
        const sideCount = Math.ceil(count / 2);
        const isSecondSide = i >= sideCount;
        const indexOnSide = isSecondSide ? i - sideCount : i;
        
        const startX = -(layout.length / 2) + 0.5;
        const spacing = (layout.length - 1.0) / Math.max(1, sideCount - 1);
        
        const x = startX + (indexOnSide * spacing);
        const z = isSecondSide ? layout.width/2 + 1 : -layout.width/2 - 1;
        const rotY = isSecondSide ? Math.PI : 0;
        
        return { pos: [x, 0, z], rot: [0, rotY, 0] };
    }
    return { pos: [0,0,0], rot: [0,0,0] };
  };

  // Camera Position
  const cameraPos = useMemo(() => {
      if (layoutData.type === 'theater') {
          return [0, 10, 15];
      }
      else if (layoutData.type === 'multi-round') {
          const numTables = layoutData.tables.length;
          return [0, 8 + numTables, 12 + numTables * 2]; // Zoom out for more tables
      }
      else if (layoutData.type === 'round') {
           return [0, Math.max(8, layoutData.radius * 1.5), Math.max(12, layoutData.radius * 2.2)];
      } else {
           return [0, Math.max(8, layoutData.length * 1.2), Math.max(12, layoutData.length * 1.2)];
      }
  }, [layoutData]);

  return (
    <Canvas camera={{ position: cameraPos, fov: 45 }}>
      <Suspense fallback={null}>
        <color attach="background" args={['#e0e0e0']} />
        
        <hemisphereLight intensity={0.6} groundColor="#f0f0f0" />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1.5} 
          castShadow 
          shadow-mapSize={[1024, 1024]} 
        />
        <ambientLight intensity={0.4} />

        {/* Table Mesh */}
        {layoutData.type === 'multi-round' && layoutData.tables.map((table) => (
            <group key={table.id} position={table.position}>
                 {/* Table Label */}
                 <Text 
                    position={[0, 1.5, 0]} 
                    fontSize={0.3} 
                    color="black"
                    anchorX="center"
                    anchorY="middle"
                 >
                    Table {table.id}
                 </Text>
                 <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                    <cylinderGeometry args={[table.radius * 0.8, table.radius * 0.8, 0.2, 64]} />
                    <meshStandardMaterial color="#8B4513" roughness={0.6} />
                 </mesh>
                 <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[table.radius * 0.78, 64]} />
                    <meshStandardMaterial color="#A0522D" />
                 </mesh>
            </group>
        ))}

        {layoutData.type === 'round' && (
            <group>
                <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <cylinderGeometry args={[layoutData.radius * 0.8, layoutData.radius * 0.8, 0.2, 64]} />
                <meshStandardMaterial color="#8B4513" roughness={0.6} />
                </mesh>
                <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[layoutData.radius * 0.78, 64]} />
                <meshStandardMaterial color="#A0522D" />
                </mesh>
            </group>
        )}
        
        {(layoutData.type === 'rectangular') && (
            <group>
                 <mesh position={[0, -0.1, 0]} receiveShadow>
                    <boxGeometry args={[layoutData.length, 0.2, layoutData.width]} />
                    <meshStandardMaterial color="#8B4513" roughness={0.6} />
                 </mesh>
                 <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[layoutData.length * 0.95, layoutData.width * 0.9]} />
                    <meshStandardMaterial color="#A0522D" />
                 </mesh>
            </group>
        )}

        {(layoutData.type === 'oval') && (
            <group>
                 {/* 完整椭圆实现：桌面 + 桌腿 */}
                 {/* 桌腿：中间长方体 + 两端圆柱体 */}
                 <mesh position={[0, -0.1, 0]} receiveShadow>
                    <boxGeometry args={[layoutData.length - layoutData.width, 0.2, layoutData.width]} />
                    <meshStandardMaterial color="#8B4513" roughness={0.6} />
                 </mesh>
                 <mesh position={[-(layoutData.length - layoutData.width)/2, -0.1, 0]} rotation={[0,0,0]} receiveShadow>
                     <cylinderGeometry args={[layoutData.width/2, layoutData.width/2, 0.2, 32]} />
                     <meshStandardMaterial color="#8B4513" roughness={0.6} />
                 </mesh>
                 <mesh position={[(layoutData.length - layoutData.width)/2, -0.1, 0]} rotation={[0,0,0]} receiveShadow>
                     <cylinderGeometry args={[layoutData.width/2, layoutData.width/2, 0.2, 32]} />
                     <meshStandardMaterial color="#8B4513" roughness={0.6} />
                 </mesh>
                 
                 {/* 桌面：使用缩放的圆柱体模拟椭圆 */}
                 <mesh 
                    position={[0, 0.01, 0]} 
                    rotation={[-Math.PI / 2, 0, 0]}
                    scale={[(layoutData.length / layoutData.width), 1, 1]}
                 >
                     {/* 椭圆桌面：将圆柱体沿X轴缩放 */}
                     <cylinderGeometry args={[layoutData.width/2, layoutData.width/2, 0.05, 64]} />
                     <meshStandardMaterial color="#A0522D" />
                 </mesh>
            </group>
        )}

        {(layoutData.type === 'theater') && (
            <group>
                {/* Stage */}
                <mesh position={[0, -0.2, -3]} receiveShadow>
                    <boxGeometry args={[8.0, 0.4, 4.0]} />
                    <meshStandardMaterial color="#424242" roughness={0.8} />
                </mesh>
                
                {/* Stage Floor */}
                <mesh position={[0, 0.01, -3]} receiveShadow>
                    <boxGeometry args={[7.8, 0.02, 3.8]} />
                    <meshStandardMaterial color="#616161" roughness={0.6} />
                </mesh>
                
                {/* Stage Label */}
                <Text 
                    position={[0, 1.0, -3]} 
                    fontSize={0.4} 
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    STAGE
                </Text>
                
                {/* Audience Area Marking */}
                <mesh position={[0, -0.09, 3]} receiveShadow>
                    <boxGeometry args={[12.0, 0.1, 8.0]} />
                    <meshStandardMaterial color="#E0E0E0" roughness={0.9} />
                </mesh>
                
                {/* Audience Label */}
                <Text 
                    position={[0, 0.5, 3]} 
                    fontSize={0.4} 
                    color="black"
                    anchorX="center"
                    anchorY="middle"
                >
                    AUDIENCE
                </Text>
            </group>
        )}

        {/* Dynamic Participants Layout */}
        {participants.map((p, index) => {
          const { pos, rot } = getPosition(index, total, layoutData);
          // Highlight if this agent is the active audio speaker, OR if backend says speaking (fallback)
          const isAudioSpeaking = activeSpeakerId && activeSpeakerId === p.id;
          const isBackendSpeaking = agentsStatus ? (agentsStatus[p.id] === 'speaking') : false;
          
          const isSpeaking = isAudioSpeaking || isBackendSpeaking;
          const isSomeoneSpeaking = !!activeSpeakerId || (agentsStatus && Object.values(agentsStatus).includes('speaking'));
          const isDimmed = isSomeoneSpeaking && !isSpeaking;
          
          const isSelected = selectedAgentId === p.id;

          return (
            <group key={p.id} position={pos} rotation={rot}>
               <Avatar 
                 color={p.color} 
                 name={p.name} 
                 role={p.role}
                 isSpeaking={isSpeaking}
                 isDimmed={isDimmed}
                 isSelected={isSelected}
                 animationEnabled={animationEnabled}
                 onClick={(e) => {
                     e.stopPropagation(); // Prevent background click
                     setSelectedAgentId(p.id);
                     console.log(`Selected Agent: ${p.name} (${p.id})`);
                 }}
               />
            </group>
          );
        })}

        <ContactShadows opacity={0.4} scale={20} blur={2} far={4} resolution={256} color="#000000" />
        <OrbitControls minPolarAngle={0} maxPolarAngle={Math.PI / 2.1} makeDefault />
        
        {/* Auto Focus Camera Rig (OpenSpec) */}
        <CameraRig activeSpeakerId={activeSpeakerId} participants={participants} selectedAgentId={selectedAgentId} />
        
        {/* Invisible Plane for Background Click Detection */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} onClick={handleBackgroundClick}>
            <planeGeometry args={[100, 100]} />
            <meshBasicMaterial visible={false} />
        </mesh>
      </Suspense>
    </Canvas>
  );
}
