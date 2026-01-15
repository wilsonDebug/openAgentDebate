import React, { useState, useEffect } from 'react';

const PRESETS = {
    judge: {
        pitch: 0.8,
        rate: 0.9,
        lang: 'zh-CN',
        gender: 'male', // heuristic
        volume: 1.0
    },
    proponent: {
        pitch: 1.0,
        rate: 1.1,
        lang: 'zh-CN',
        gender: 'male',
        volume: 1.0
    },
    opponent: {
        pitch: 1.0,
        rate: 1.05,
        lang: 'zh-CN',
        gender: 'male',
        volume: 1.0
    }
};

const VOICE_MODES = {
    custom: { label: "Custom (自定义)", pitch: 1.0, rate: 1.0 },
    uncle: { label: "👴 Middle-aged Uncle (中年大叔)", pitch: 0.7, rate: 0.9, gender: 'male' },
    girl: { label: "👧 Young Girl (年轻小妹)", pitch: 1.4, rate: 1.2, gender: 'female' },
    sister: { label: "👩 Middle-aged Sister (中年大姐)", pitch: 1.1, rate: 1.0, gender: 'female' }
};

export default function VoiceConfigPanel({ isOpen, onClose, currentConfig, onSave, availableVoices, onPreview }) {
    const [config, setConfig] = useState(currentConfig || PRESETS);
    const [previewingRole, setPreviewingRole] = useState(null);

    useEffect(() => {
        if (currentConfig) {
            setConfig(currentConfig);
        }
    }, [currentConfig]);

    if (!isOpen) return null;

    const handleChange = (role, field, value) => {
        setConfig(prev => ({
            ...prev,
            [role]: {
                ...prev[role],
                [field]: value
            }
        }));
    };

    const handleReset = () => {
        if (window.confirm('Restore default presets?')) {
            setConfig(PRESETS);
        }
    };

    const handleSave = () => {
        onSave(config);
        onClose();
    };

    const handleExport = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "voice_config.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const handleImport = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                setConfig(imported);
            } catch (err) {
                alert('Invalid JSON file');
            }
        };
        reader.readAsText(file);
    };

    const applyVoiceMode = (role, modeKey) => {
        const mode = VOICE_MODES[modeKey];
        if (!mode) return;

        // Try to find a matching voice
        let bestVoiceURI = '';
        if (mode.gender) {
            // Heuristic search
            const genderKeywords = mode.gender === 'male' 
                ? ['Male', 'Man', 'David', 'Kangkang', 'Yunyang'] 
                : ['Female', 'Woman', 'Xiaoxiao', 'Huihui', 'Yaoyao'];
            const match = availableVoices.find(v => 
                (v.lang.includes('zh') || v.lang.includes('CN')) && 
                genderKeywords.some(k => v.name.includes(k))
            );
            if (match) bestVoiceURI = match.voiceURI;
        }

        setConfig(prev => ({
            ...prev,
            [role]: {
                ...prev[role],
                pitch: mode.pitch,
                rate: mode.rate,
                voiceURI: bestVoiceURI || prev[role].voiceURI // Keep existing if no better match found
            }
        }));
    };

    const renderRoleColumn = (role, title, color) => {
        const roleConfig = config[role] || PRESETS[role];
        
        // Filter voices (simplified)
        const roleVoices = availableVoices.filter(v => v.lang.includes('zh') || v.lang.includes('CN') || v.lang.includes('en'));

        return (
            <div style={{ flex: 1, padding: '15px', border: `2px solid ${color}`, borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <h3 style={{ color: color, marginTop: 0, borderBottom: `1px solid ${color}`, paddingBottom: '10px' }}>{title}</h3>
                
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px' }}>Voice Mode / 音色模式</label>
                    <select 
                        onChange={(e) => applyVoiceMode(role, e.target.value)}
                        style={{ width: '100%', padding: '5px', backgroundColor: '#333', color: 'white', border: '1px solid #555' }}
                        defaultValue="custom"
                    >
                        {Object.entries(VOICE_MODES).map(([key, mode]) => (
                            <option key={key} value={key}>{mode.label}</option>
                        ))}
                    </select>
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px' }}>Voice / 音色</label>
                    <select 
                        value={roleConfig.voiceURI || ''} 
                        onChange={(e) => handleChange(role, 'voiceURI', e.target.value)}
                        style={{ width: '100%', padding: '5px', backgroundColor: '#333', color: 'white', border: '1px solid #555' }}
                    >
                        <option value="">Default (System)</option>
                        {roleVoices.map(v => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                                {v.name} ({v.lang})
                            </option>
                        ))}
                    </select>
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px' }}>Pitch / 音调: {roleConfig.pitch}</label>
                    <input 
                        type="range" min="0.5" max="2.0" step="0.1" 
                        value={roleConfig.pitch} 
                        onChange={(e) => handleChange(role, 'pitch', parseFloat(e.target.value))}
                        style={{ width: '100%', accentColor: color }}
                    />
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px' }}>Rate / 语速: {roleConfig.rate}x</label>
                    <input 
                        type="range" min="0.5" max="2.0" step="0.1" 
                        value={roleConfig.rate} 
                        onChange={(e) => handleChange(role, 'rate', parseFloat(e.target.value))}
                        style={{ width: '100%', accentColor: color }}
                    />
                </div>

                <button 
                    onClick={() => {
                        setPreviewingRole(role);
                        onPreview(roleConfig, role, () => setPreviewingRole(null));
                    }}
                    style={{
                        width: '100%', padding: '8px', backgroundColor: color, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px'
                    }}
                >
                    {previewingRole === role ? '🔊 Playing...' : '▶ Preview'}
                </button>
                
                {previewingRole === role && (
                     <div style={{ marginTop: '10px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}>
                         {[...Array(5)].map((_, i) => (
                             <div key={i} style={{
                                 width: '3px',
                                 height: '10px',
                                 backgroundColor: color,
                                 animation: `wave 0.5s infinite ease-in-out ${i * 0.1}s`
                             }} />
                         ))}
                     </div>
                )}
            </div>
        );
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 3000,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div style={{
                backgroundColor: '#222', color: '#eee', padding: '20px', borderRadius: '12px',
                width: '90%', maxWidth: '1000px', maxHeight: '90%', overflowY: 'auto',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0 }}>🎛️ Role Voice Configuration / 角色语音配置</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={handleReset} style={{ padding: '8px 15px', backgroundColor: '#555', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                            ↺ Defaults
                        </button>
                        <label style={{ padding: '8px 15px', backgroundColor: '#2196F3', color: 'white', borderRadius: '4px', cursor: 'pointer', display: 'inline-block' }}>
                            📂 Import
                            <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
                        </label>
                        <button onClick={handleExport} style={{ padding: '8px 15px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                            💾 Export
                        </button>
                        <button onClick={onClose} style={{ padding: '8px 15px', backgroundColor: 'transparent', color: '#999', border: '1px solid #555', borderRadius: '4px', cursor: 'pointer' }}>
                            ✕ Close
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '20px', flexDirection: 'row', flexWrap: 'wrap' }}>
                    {renderRoleColumn('judge', '⚖️ Judge (裁判)', '#9C27B0')}
                    {renderRoleColumn('proponent', '🔵 Proponent (正方)', '#2196F3')}
                    {renderRoleColumn('opponent', '🔴 Opponent (反方)', '#F44336')}
                </div>

                <div style={{ marginTop: '20px', textAlign: 'right', borderTop: '1px solid #444', paddingTop: '15px' }}>
                    <button onClick={handleSave} style={{ padding: '10px 30px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
                        Apply & Save Configuration
                    </button>
                </div>
                
                <style>{`
                    @keyframes wave {
                        0%, 100% { height: 5px; }
                        50% { height: 15px; }
                    }
                `}</style>
            </div>
        </div>
    );
}
