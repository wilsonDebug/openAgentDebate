/**
 * Avatar Animation Configuration
 * Managed by OpenSpec
 */
export const avatarConfig = {
    animation: {
        // Base standing height when speaking
        standHeight: 0.8,
        
        // Jumping Animation
        jump: {
            interval: 0.4,   // Seconds between jumps (2.5Hz)
            duration: 0.2,   // Duration of the jump in seconds
            height: 0.15,     // Height of the jump (~15-20cm/pixels relative)
            enabled: true
        },
        
        // Transition Smoothing
        lerpSpeed: 5.0
    },
    
    visuals: {
        glowIntensity: 1.0,
        dimmedOpacity: 0.7
    }
};
