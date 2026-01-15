import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Html } from '@react-three/drei';
import * as THREE from 'three'; // Import THREE for math utils
import './Avatar.css'; // Import CSS for Nameplate
import { avatarConfig } from '../config/avatarConfig'; // Import Config

export default function Avatar({ position = [0, 0, 0], color, name, isSpeaking, role, isDimmed, isSelected, onClick, animationEnabled = true }) {
  const groupRef = useRef();
  
  // Refs for smooth animation state
  const currentY = useRef(0);
  const currentScale = useRef(1);
  const lastJumpTimeRef = useRef(0); // Track last jump time for logging

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    // Config from OpenSpec
    const { standHeight, jump, lerpSpeed } = avatarConfig.animation;
    
    let bounce = 0;
    
    // Use prop override or config default, ensuring priority
    const isJumpEnabled = (animationEnabled !== undefined) ? animationEnabled : jump.enabled;

    if (isSpeaking && isJumpEnabled) {
        // Calculate cycle time (0 -> interval)
        const time = state.clock.elapsedTime;
        const cycleTime = time % jump.interval;
        
        // Debug Log (Throttled)
        if (cycleTime < 0.1 && (time - lastJumpTimeRef.current > 1.0)) {
            console.log(`[Avatar Animation] Jumping triggered for ${name} at ${time.toFixed(2)}s`);
            lastJumpTimeRef.current = time;
        }

        if (cycleTime < jump.duration) {
             // We are in the jumping phase
             // Map cycleTime (0 -> duration) to (0 -> PI) for a single sine arc
             const jumpProgress = (cycleTime / jump.duration) * Math.PI;
             // Ensure it's positive (0 -> 1 -> 0)
             bounce = Math.sin(jumpProgress) * jump.height;
        }
    }
    
    // Target Y
    // If speaking, base is standHeight + potential bounce
    // If not speaking, base is 0 (sitting)
    const targetY = isSpeaking ? (standHeight + bounce) : 0;
    
    // Nameplate Bounce handled by CSS now
    
    // Breathing Animation (Pulse)
    const pulse = isSpeaking ? (1.3 + Math.sin(state.clock.elapsedTime * 5) * 0.05) : 1.0;
    const targetScale = pulse;
    
    // Smooth Transition (Lerp)
    const factor = 1 - Math.exp(-lerpSpeed * delta);
    
    currentY.current = THREE.MathUtils.lerp(currentY.current, targetY, factor);
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, factor);
    
    // Apply transforms
    groupRef.current.position.y = currentY.current;
    
    // Scale the avatar body group (child index 1, assuming child 0 is chair)
    if (groupRef.current.children[1]) {
        groupRef.current.children[1].scale.setScalar(currentScale.current);
    }
  });

  const speakingColor = isSpeaking ? '#FFFF00' : color; // Head turns Yellow
  const bodyEmissive = isSpeaking ? speakingColor : '#000000';
  const bodyEmissiveIntensity = isSpeaking ? 0.6 : 0;
  
  // Highlight Requirements: Yellow Head, White Glow
  const headColor = isSpeaking ? '#FFFF00' : color;
  const headEmissive = isSpeaking ? '#FFFFFF' : '#000000'; // White glow
  const headEmissiveIntensity = isSpeaking ? 1.0 : 0; // Strong glow
  
  // Judge Identification (OpenSpec)
  const isJudge = role === 'Judge';

  // Nameplate Refs (Removed old refs for text)
  const speakStartRef = useRef(0);
  
  // Dynamic Lighting & Ellipsis Refs
  const lightRef = useRef();
  const bodyMeshRef = useRef();
  const dot1Ref = useRef();
  const dot2Ref = useRef();
  const dot3Ref = useRef();

  // Animation Loop for Nameplate, Lighting, and Ellipsis
  useFrame((state) => {
      // 1. Nameplate Logic (CSS handled, just track time for other effects if needed)
      
      // 2. Dynamic Lighting & Color Transition (OpenSpec)
      if (isSpeaking && lightRef.current && bodyMeshRef.current) {
          const t = state.clock.elapsedTime;
          
          // Orbiting Light Position (Direction Simulation)
          lightRef.current.position.x = Math.sin(t * 2) * 2;
          lightRef.current.position.z = Math.cos(t * 2) * 2;
          
          // Color Shift (Warm <-> Cool)
          // Base: #FFFF00 (Warm) <-> #00FFFF (Cool)
          // Emissive Intensity Pulse
          const intensity = 0.5 + Math.sin(t * 3) * 0.3;
          bodyMeshRef.current.material.emissiveIntensity = intensity;
          
          // Subtle Hue Shift on Emissive Color
          const hue = (t * 0.1) % 1; 
          bodyMeshRef.current.material.emissive.setHSL(hue, 1, 0.5);
      }
      
      // 3. Flowing Ellipsis Animation (OpenSpec)
      if (isSpeaking && dot1Ref.current && dot2Ref.current && dot3Ref.current) {
          const t = state.clock.elapsedTime;
          // Wave pattern: sin(t), sin(t-0.5), sin(t-1)
          const scale1 = 1 + Math.sin(t * 5) * 0.5;
          const scale2 = 1 + Math.sin(t * 5 - 1) * 0.5;
          const scale3 = 1 + Math.sin(t * 5 - 2) * 0.5;
          
          dot1Ref.current.scale.setScalar(scale1 * 0.15); // Base size 0.15
          dot2Ref.current.scale.setScalar(scale2 * 0.15);
          dot3Ref.current.scale.setScalar(scale3 * 0.15);
          
          dot1Ref.current.material.opacity = 0.5 + Math.sin(t * 5) * 0.5;
          dot2Ref.current.material.opacity = 0.5 + Math.sin(t * 5 - 1) * 0.5;
          dot3Ref.current.material.opacity = 0.5 + Math.sin(t * 5 - 2) * 0.5;
      }
  });

  // Dimming Logic (OpenSpec)
  const opacity = isDimmed ? 0.7 : (isSpeaking ? 1.0 : 0.9);
  const transparent = true;

  const arrowRef = useRef();

  useFrame((state) => {
      // Arrow Animation
      if ((isSpeaking || isSelected) && arrowRef.current) {
          const t = state.clock.elapsedTime;
          // Floating/Bobbing animation
          const bob = Math.sin(t * 3) * 0.1; // +/- 0.1 unit
          arrowRef.current.position.y = 2.2 + bob;
          arrowRef.current.rotation.y = t * 1.5; // Slow spin for visibility
      }
  });

  return (
    <group ref={groupRef} position={position} onClick={onClick}>
      {(isSpeaking || isSelected) && (
        <>
            {/* Downward Arrow Indicator */}
            <group ref={arrowRef} position={[0, 2.2, 0]}>
                <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
                    <coneGeometry args={[0.15, 0.4, 4]} /> {/* 4 segments = Pyramid/Arrowhead */}
                    <meshStandardMaterial color={isSpeaking ? "#FF4500" : "#FFFF00"} emissive={isSpeaking ? "#FF0000" : "#FFFF00"} emissiveIntensity={0.5} />
                </mesh>
            </group>

            {/* Enhanced Glow Effect + Dynamic Light */}
            <pointLight ref={lightRef} position={[0, 3, 2]} intensity={2} distance={8} color="#FFFF00" />
            <pointLight position={[0, 1.5, 0.5]} intensity={1.5} distance={5} color="#FFFFFF" />
            
            {/* Outline Effect (BackSide Mesh) */}
            <mesh position={[0, 1.25, 0]} scale={[1.2, 1.2, 1.2]}>
                <sphereGeometry args={[0.35, 32, 32]} />
                <meshBasicMaterial color="#FFFFFF" transparent opacity={0.3} side={THREE.BackSide} />
            </mesh>
        </>
      )}

      <group position={[0, 0, 0]}>
        <mesh position={[-0.35, 0.4, 0.35]}>
            <boxGeometry args={[0.1, 0.8, 0.1]} />
            <meshStandardMaterial color="#555" />
        </mesh>
        <mesh position={[0.35, 0.4, 0.35]}>
            <boxGeometry args={[0.1, 0.8, 0.1]} />
            <meshStandardMaterial color="#555" />
        </mesh>
        <mesh position={[-0.35, 0.4, -0.35]}>
            <boxGeometry args={[0.1, 0.8, 0.1]} />
            <meshStandardMaterial color="#555" />
        </mesh>
        <mesh position={[0.35, 0.4, -0.35]}>
            <boxGeometry args={[0.1, 0.8, 0.1]} />
            <meshStandardMaterial color="#555" />
        </mesh>

        <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[1, 0.1, 1]} />
            <meshStandardMaterial color="#444" />
        </mesh>

        <mesh position={[0, 1.35, -0.45]}>
            <boxGeometry args={[1, 1, 0.1]} />
            <meshStandardMaterial color="#444" />
        </mesh>
      </group>

      <group position={[0, 0.9, 0]}>
         <mesh position={[0, 0.5, 0]} ref={bodyMeshRef}>
            <cylinderGeometry args={[0.3, 0.4, 1.0, 32]} />
            <meshStandardMaterial 
                color={speakingColor} 
                transparent 
                opacity={opacity} 
                emissive={bodyEmissive}
                emissiveIntensity={bodyEmissiveIntensity}
            />
         </mesh>
         
         <mesh position={[0, 1.25, 0]}>
            <sphereGeometry args={[0.28, 32, 32]} />
            <meshStandardMaterial 
                color={headColor} 
                emissive={headEmissive}
                emissiveIntensity={headEmissiveIntensity}
            />
         </mesh>

         {/* Judge Hat (Cap) */}
         {isJudge && (
             <group position={[0, 1.55, 0]}>
                 {/* Top Board */}
                 <mesh rotation={[0, 0, 0]}>
                     <boxGeometry args={[0.6, 0.05, 0.6]} />
                     <meshStandardMaterial color="#222" />
                 </mesh>
                 {/* Cap Body */}
                 <mesh position={[0, -0.15, 0]}>
                     <cylinderGeometry args={[0.29, 0.29, 0.25, 32]} />
                     <meshStandardMaterial color="#222" />
                 </mesh>
             </group>
         )}

         {/* Judge Gavel (Floating in front) */}
         {isJudge && (
             <group position={[0, 0.8, 0.6]} rotation={[0.5, 0, 0]}>
                 {/* Handle */}
                 <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                     <cylinderGeometry args={[0.04, 0.04, 0.4, 16]} />
                     <meshStandardMaterial color="#8D6E63" />
                 </mesh>
                 {/* Head */}
                 <mesh position={[0.2, 0, 0]}>
                     <boxGeometry args={[0.15, 0.25, 0.15]} />
                     <meshStandardMaterial color="#4E342E" />
                 </mesh>
             </group>
         )}

         {/* Blue Cube Indicator for Active Speech (OpenSpec) */}
         {isSpeaking && (
            <mesh position={[0, 1.8, 0]}>
                <boxGeometry args={[0.2, 0.2, 0.2]} />
                <meshStandardMaterial 
                    color="#1E90FF" 
                    transparent 
                    opacity={0.8} 
                    emissive="#1E90FF"
                    emissiveIntensity={0.5}
                />
            </mesh>
         )}
         
         {isSpeaking && (
            <mesh position={[0, 1.6, 0]}>
                <ringGeometry args={[0.35, 0.4, 32]} />
                <meshBasicMaterial color="#FFD700" side={2} />
            </mesh>
         )}
      </group>
      
      {/* HTML Nameplate for CSS Animations (OpenSpec) */}
      <Html position={[0, 2.8, 0]} center>
          <div className={`avatar-nameplate ${isSpeaking ? 'speaking' : ''} ${isJudge ? 'judge' : ''}`}>
              {name} {isSpeaking && '🔊'}
          </div>
      </Html>

      {/* <Text ... removed 3D text in favor of HTML > */}
      
      <Text
        position={[0, 2.5, 0]} 
        fontSize={0.15}
        color={isSpeaking ? '#FF6600' : '#444'}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#fff"
      >
        {role}
      </Text>

      {isSpeaking && (
        <group position={[0, 3.3, 0]}>
            {/* Flowing Ellipsis (OpenSpec) */}
            <mesh ref={dot1Ref} position={[-0.3, 0, 0]}>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshBasicMaterial color="#FFD700" transparent />
            </mesh>
            <mesh ref={dot2Ref} position={[0, 0, 0]}>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshBasicMaterial color="#FFD700" transparent />
            </mesh>
            <mesh ref={dot3Ref} position={[0.3, 0, 0]}>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshBasicMaterial color="#FFD700" transparent />
            </mesh>
        </group>
      )}
    </group>
  );
}
