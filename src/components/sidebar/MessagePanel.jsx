import React, { useState } from 'react';
import { Send } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

const MessagePanel = ({ sendMessage, isConnected }) => {
    const [message, setMessage] = useState('{"action": "ping"}');

    const handleSend = () => {
        if (!message) return;
        sendMessage(message);
    };

    return (
        <Card title="Send Message" icon={Send}>
            <div className="flex flex-col gap-2">
                <textarea 
                    className="custom-input min-h-[80px] font-mono text-xs resize-y"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder='{"type": "hello"}'
                />
                <Button 
                    variant="primary" 
                    onClick={handleSend} 
                    className="w-full"
                    disabled={!isConnected}
                >
                    <Send size={14}/> Send Payload
                </Button>
            </div>
        </Card>
    );
};

export default MessagePanel;
