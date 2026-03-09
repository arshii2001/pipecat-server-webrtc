'use client';

import { useMemo, useState } from 'react';
import { ThemeProvider } from '@pipecat-ai/voice-ui-kit';
import type { PipecatBaseChildProps } from '@pipecat-ai/voice-ui-kit';
import {
    ErrorCard,
    FullScreenContainer,
    PipecatAppBase,
    SpinLoader,
} from '@pipecat-ai/voice-ui-kit';

import { App } from '../components/App';
import {
    AVAILABLE_TRANSPORTS,
    DEFAULT_TRANSPORT,
    TRANSPORT_CONFIG,
} from '../../config';
import type { TransportType } from '../../config';

type Message = {
    role: 'user' | 'assistant';
    content: string;
};

export default function HistoryPage() {
    const [transportType, setTransportType] = useState<TransportType>(DEFAULT_TRANSPORT);
    const [grade, setGrade] = useState<string>('3');
    const [topicIndex, setTopicIndex] = useState<number>(1);
    const [history, setHistory] = useState<Message[]>([
        { role: 'user', content: 'Hi, I want to learn about counting.' },
        { role: 'assistant', content: 'Hello! Counting is a fundamental skill. Let\'s start.' }
    ]);

    const addMessage = () => {
        setHistory([...history, { role: 'user', content: '' }]);
    };

    const removeMessage = (index: number) => {
        setHistory(history.filter((_, i) => i !== index));
    };

    const updateMessage = (index: number, content: string) => {
        const newHistory = [...history];
        newHistory[index].content = content;
        setHistory(newHistory);
    };

    const toggleRole = (index: number) => {
        const newHistory = [...history];
        newHistory[index].role = newHistory[index].role === 'user' ? 'assistant' : 'user';
        setHistory(newHistory);
    };

    const connectParams = useMemo(() => {
        const base = TRANSPORT_CONFIG[transportType];
        return {
            ...base,
            requestData: {
                ...base.requestData,
                grade,
                index: topicIndex,
                history: history.filter(m => m.content.trim() !== ''),
            },
        };
    }, [transportType, grade, topicIndex, history]);

    return (
        <ThemeProvider defaultTheme="terminal" disableStorage>
            <div className="flex flex-col lg:flex-row h-screen bg-background text-foreground overflow-hidden">
                {/* Sidebar: History Editor */}
                <div className="w-full lg:w-1/3 p-6 border-r border-border overflow-y-auto flex flex-col gap-6 bg-accent/10">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-xl font-bold tracking-tight">History Lab</h1>
                        <p className="text-sm text-muted-foreground">
                            Define the conversation history before connecting to the bot.
                        </p>
                    </div>

                    <div className="flex flex-col gap-4">
                        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Dummy History</h2>
                        <div className="flex flex-col gap-3">
                            {history.map((msg, idx) => (
                                <div key={idx} className="flex flex-col gap-2 p-3 rounded-lg border border-border bg-background shadow-sm transition-all hover:border-primary/50">
                                    <div className="flex items-center justify-between">
                                        <button
                                            onClick={() => toggleRole(idx)}
                                            className={`text-[10px] font-bold uppercase py-0.5 px-2 rounded-full tracking-tighter ${msg.role === 'user' ? 'bg-blue-500/10 text-blue-400' : 'bg-green-500/10 text-green-400'
                                                }`}
                                        >
                                            {msg.role}
                                        </button>
                                        <button
                                            onClick={() => removeMessage(idx)}
                                            className="text-muted-foreground hover:text-destructive transition-colors text-xs"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                    <textarea
                                        value={msg.content}
                                        onChange={(e) => updateMessage(idx, e.target.value)}
                                        placeholder="Type message content..."
                                        className="bg-transparent border-none p-0 focus:ring-0 text-sm resize-none scrollbar-hide min-h-[40px]"
                                    />
                                </div>
                            ))}
                            <button
                                onClick={addMessage}
                                className="w-full py-2 border border-dashed border-border rounded-lg text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-all flex items-center justify-center gap-2"
                            >
                                + Add Message
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Content: Bot Interface */}
                <div className="flex-1 flex flex-col overflow-hidden relative">
                    <PipecatAppBase
                        connectParams={connectParams}
                        transportType={transportType}
                    >
                        {({
                            client,
                            handleConnect,
                            handleDisconnect,
                            error,
                        }: PipecatBaseChildProps) =>
                            !client ? (
                                <SpinLoader />
                            ) : error ? (
                                <ErrorCard>{error}</ErrorCard>
                            ) : (
                                <div className="h-full flex flex-col">
                                    <App
                                        client={client}
                                        handleConnect={handleConnect}
                                        handleDisconnect={handleDisconnect}
                                        transportType={transportType}
                                        onTransportChange={setTransportType}
                                        availableTransports={AVAILABLE_TRANSPORTS}
                                        grade={grade}
                                        topicIndex={topicIndex}
                                        onGradeChange={setGrade}
                                        onTopicIndexChange={setTopicIndex}
                                    />
                                </div>
                            )
                        }
                    </PipecatAppBase>
                </div>
            </div>
        </ThemeProvider>
    );
}
