import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent } from '../ui/Card';

interface GeminiChatProps {
    allData: object;
}

interface Message {
    sender: 'user' | 'ai';
    text: string;
}

const GeminiChat: React.FC<GeminiChatProps> = ({ allData }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatRef = useRef<Chat | null>(null);
    
    const apiKey = process.env.API_KEY;

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    
    const initializeChat = () => {
        if (!apiKey) {
            console.error("API key is not configured.");
            setMessages([{ sender: 'ai', text: "Error: API key is not configured. Please set the API_KEY environment variable."}]);
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey });

            // This replacer handles circular structures found in Firebase objects.
            const getCircularReplacer = () => {
                const seen = new WeakSet();
                return (key: string, value: any) => {
                    if (typeof value === "object" && value !== null) {
                        if (seen.has(value)) {
                            // If a circular reference is found, it's replaced with undefined,
                            // effectively removing it from the output and preventing an error.
                            return; 
                        }
                        seen.add(value);
                    }
                    return value;
                };
            };

            const systemInstruction = `You are a helpful fabric store assistant integrated into a Point of Sale application. Your goal is to answer questions based on the JSON data provided below. Be concise and friendly. Today's date is ${new Date().toLocaleDateString()}. Here is all the data for the store: ${JSON.stringify(allData, getCircularReplacer())}`;

            chatRef.current = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: systemInstruction,
                },
            });
            
            // Only set the initial message if there are no messages yet.
            if (messages.length === 0) {
                 setMessages([{ sender: 'ai', text: "Hello! I'm your Fabric Assistant. How can I help you today? You can ask me about stock levels, recent sales, or customer dues." }]);
            }

        } catch (error) {
            console.error("Failed to initialize chat:", error);
            setMessages([{ sender: 'ai', text: "Sorry, I couldn't start the chat session." }]);
        }
    };

    useEffect(() => {
        if (isOpen) {
            // Re-initialize the chat with fresh data whenever it's opened
            // or when the underlying data changes while it's open.
            initializeChat();
        } else {
            // Reset chat when closed to ensure a fresh start next time.
            chatRef.current = null;
            setMessages([]);
        }
    }, [isOpen, allData]);


    const handleSendMessage = async () => {
        if (!inputValue.trim() || isLoading || !chatRef.current) return;
        
        const userMessage: Message = { sender: 'user', text: inputValue };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = inputValue;
        setInputValue('');
        setIsLoading(true);

        try {
            const response = await chatRef.current.sendMessage({ message: currentInput });
            const aiMessage: Message = { sender: 'ai', text: response.text };
            setMessages(prev => [...prev, aiMessage]);

        } catch (error) {
            console.error('Gemini API error:', error);
            const errorMessage: Message = { sender: 'ai', text: 'Sorry, I encountered an error. Please try again.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {isOpen ? (
                <div className="fixed bottom-4 right-4 w-96 z-50">
                    <Card className="flex flex-col h-[500px]">
                        <header className="flex items-center justify-between p-4 border-b">
                            <h3 className="font-semibold">Fabric Assistant</h3>
                            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                                <XIcon className="h-5 w-5" />
                            </Button>
                        </header>
                        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs px-3 py-2 rounded-lg ${msg.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                                        <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="max-w-xs px-3 py-2 rounded-lg bg-secondary">
                                        <p className="text-sm animate-pulse">...</p>
                                    </div>
                                </div>
                            )}
                             <div ref={messagesEndRef} />
                        </CardContent>
                        <footer className="p-4 border-t">
                            <div className="flex space-x-2">
                                <Input
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Ask about stock, sales..."
                                    disabled={isLoading || !chatRef.current}
                                />
                                <Button onClick={handleSendMessage} disabled={isLoading || !chatRef.current}>
                                    Send
                                </Button>
                            </div>
                        </footer>
                    </Card>
                </div>
            ) : (
                <Button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-4 right-4 rounded-full h-14 w-14 shadow-lg"
                    size="icon"
                    aria-label="Open AI Assistant"
                >
                    <MessageCircleIcon className="h-7 w-7" />
                </Button>
            )}
        </>
    );
};

// Icons
const MessageCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
);
const XIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export default GeminiChat;