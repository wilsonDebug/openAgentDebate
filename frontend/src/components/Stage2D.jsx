import React from 'react';
import './Stage2D.css';

const Stage2D = ({ agents, currentSpeakerId }) => {
    // Helper to get initials
    const getInitials = (name, role) => {
        if (role.includes('Proponent')) return `P${role.slice(-1)}`; // P1, P2
        if (role.includes('Opponent')) return `O${role.slice(-1)}`; // O1, O2
        if (role === 'Judge') return 'J';
        return name.charAt(0);
    };

    return (
        <div className="stage-2d-container">
            <h3>2D Visual Stage</h3>
            <div className="stage-floor">
                {agents.map(agent => {
                    const isSpeaking = currentSpeakerId === agent.id;
                    return (
                        <div 
                            key={agent.id} 
                            className={`agent-2d ${isSpeaking ? 'standing' : 'sitting'}`}
                            style={{ '--theme-color': agent.color }}
                        >
                            {/* Status Indicator Badge */}
                            <div className="agent-badge">
                                {getInitials(agent.name, agent.role)}
                            </div>

                            {/* Cartoon Character Body */}
                            <div className="character-body">
                                <div className="head" style={{ backgroundColor: agent.color }}>
                                    <div className="face">
                                        <div className="eye left"></div>
                                        <div className="eye right"></div>
                                        <div className={`mouth ${isSpeaking ? 'talking' : ''}`}></div>
                                    </div>
                                </div>
                                <div className="torso" style={{ backgroundColor: agent.color, opacity: 0.8 }}></div>
                                <div className="legs">
                                    <div className="leg left"></div>
                                    <div className="leg right"></div>
                                </div>
                            </div>
                            
                            {/* Name Label */}
                            <div className="agent-name">{agent.name}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Stage2D;
