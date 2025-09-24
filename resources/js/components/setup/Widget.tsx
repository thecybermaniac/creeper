import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Copy } from 'lucide-react';
import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { duotoneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function JavaScriptSnippet() {
    const [copied, setCopied] = useState(false);

    const snippet = `<script>
  (function() {
    var chatbot = document.createElement("script");
    chatbot.src = "https://yourdomain.com/chatbot.js";
    chatbot.async = true;
    document.body.appendChild(chatbot);
  })();
</script>`;

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(snippet);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy: ', err);
        }
    };

    return (
        <div className="flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-4xl">
                <Card className="rounded-2xl border border-ring bg-background shadow-lg">
                    <CardContent className="space-y-4 p-6">
                        <h1 className="text-2xl font-bold text-white">Add Chatbot to Your Website</h1>
                        <p className="text-muted">
                            Copy and paste the following snippet before the closing{' '}
                            <code className="rounded bg-gray-100 px-1 text-black">&lt;/body&gt;</code> tag of your site.
                        </p>

                        <div className="relative overflow-hidden rounded-xl bg-card">
                            <SyntaxHighlighter
                                language="javascript"
                                style={duotoneDark}
                                customStyle={{ margin: 0, borderRadius: '0.75rem', padding: '1rem' }}
                                wrapLongLines
                            >
                                {snippet}
                            </SyntaxHighlighter>
                            <Button
                                onClick={copyToClipboard}
                                variant="secondary"
                                size="sm"
                                className={`absolute top-2 right-3 flex items-center gap-1 ${copied && 'text-green-400'}`}
                            >
                                <Copy size={16} /> {copied ? 'Copied!' : 'Copy'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
