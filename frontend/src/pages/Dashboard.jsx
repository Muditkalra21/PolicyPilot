import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { ShieldAlert, CheckCircle2, Server, Database, Activity } from 'lucide-react';

export default function Dashboard() {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.getStatus()
            .then(res => setStatus(res))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading system status...
        </div>
    );

    if (error) return (
        <div style={{ padding: '32px', textAlign: 'center' }}>
            <h3 style={{ color: 'var(--error)', marginBottom: '8px' }}>Backend Offline</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
                Make sure FastAPI is running: <code>python run_api.py</code>
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '8px' }}>
                Error: {error}
            </p>
        </div>
    );

    // The backend returns components.llm_router as a string ("active" / "not configured")
    // There is no top-level llm_router key — read safely from components
    const llmRouterStatus = status?.components?.llm_router ?? 'not configured';
    const llmActive = llmRouterStatus === 'active';

    return (
        <div className="fade-in">
            <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>
                System Overview
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                Real-time health of the insurance intelligence platform
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>

                {/* System Health */}
                <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 500 }}>System Health</h3>
                        <CheckCircle2 color="var(--success)" />
                    </div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--success)', marginBottom: '8px', textTransform: 'capitalize' }}>
                        {status?.system_health ?? 'unknown'}
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Total queries served: {status?.total_queries ?? 0}
                    </p>
                </div>

                {/* Knowledge Database */}
                <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 500 }}>Knowledge Database</h3>
                        <Database color="var(--accent-blue)" />
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-deep)', marginBottom: '8px' }}>
                        {status?.vector_store?.total_documents ?? 0}
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>Indexed knowledge chunks</p>
                    <div style={{ marginTop: '16px', fontSize: '0.85rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle2 size={14} /> ChromaDB Connected
                    </div>
                </div>

                {/* Active Policies */}
                <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 500 }}>Active Policies</h3>
                        <ShieldAlert color="var(--warning)" />
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-deep)', marginBottom: '8px' }}>
                        {status?.insurance?.registered_policies ?? 0}
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>Ingested insurance policies</p>
                </div>

                {/* Intelligence Services */}
                <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 500 }}>Intelligence Services</h3>
                        <Server color="var(--accent-purple)" />
                    </div>
                    <p style={{ color: 'var(--text-secondary)', margin: '8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Activity size={16} color={llmActive ? 'var(--success)' : 'var(--error)'} />
                        LLM Router — {llmRouterStatus}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Activity size={16} color="var(--success)" />
                        Security Manager — {status?.components?.security_manager ?? 'active'}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '0.8rem' }}>
                        <Activity size={14} color="var(--success)" />
                        {status?.components?.embedder ?? 'Embedder loading...'}
                    </p>
                </div>

            </div>

            {/* RAG Config pills */}
            {status?.config && (
                <div style={{ marginTop: '32px', padding: '24px', background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <h3 style={{ marginBottom: '16px' }}>RAG Configuration</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                        {Object.entries(status.config).map(([key, val]) => (
                            <span key={key} style={{ padding: '6px 14px', background: 'var(--bg-color)', border: '1px solid var(--glass-border)', borderRadius: '16px', fontSize: '0.85rem' }}>
                                <strong style={{ textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}</strong>: {String(val)}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Multilingual Support */}
            {status?.insurance?.supported_languages && (
                <div style={{ marginTop: '24px', padding: '24px', background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <h3 style={{ marginBottom: '16px' }}>Multilingual Support Active</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {status.insurance.supported_languages.map(lang => (
                            <span key={lang} style={{ padding: '6px 12px', background: 'var(--bg-color)', border: '1px solid var(--glass-border)', borderRadius: '16px', fontSize: '0.85rem', textTransform: 'capitalize' }}>
                                {lang}
                            </span>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
}
