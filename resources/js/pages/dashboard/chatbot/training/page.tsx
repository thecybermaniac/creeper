import ChatbotLayout from '@/components/ChatbotLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { AlertCircle, CheckCircle, Clock, Database, FileText, Globe, MoreVertical, Upload, Zap } from 'lucide-react';
import { useState } from 'react';

const TrainingPage = ({ botName, botStatus }: { botName: string; botStatus: string }) => {
    const [sheetOpen, setSheetOpen] = useState({ status: false, sheet: '' });
    const trainingData = [
        {
            id: 1,
            name: 'Customer FAQ',
            type: 'document',
            size: '2.4 MB',
            status: 'processed',
            progress: 100,
            lastUpdated: '2 hours ago',
        },
        {
            id: 2,
            name: 'Product Docs',
            type: 'url',
            size: '1.8 MB',
            status: 'processing',
            progress: 65,
            lastUpdated: '5 minutes ago',
        },
        {
            id: 3,
            name: 'Support Tickets',
            type: 'database',
            size: '890 KB',
            status: 'processed',
            progress: 100,
            lastUpdated: '1 day ago',
        },
    ];

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'processed':
                return <CheckCircle className="text-success h-4 w-4" />;
            case 'processing':
                return <Clock className="h-4 w-4 animate-spin text-training" />;
            case 'error':
                return <AlertCircle className="h-4 w-4 text-destructive" />;
            default:
                return <Clock className="h-4 w-4 text-muted-foreground" />;
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'document':
                return <FileText className="h-4 w-4 text-primary" />;
            case 'database':
                return <Database className="h-4 w-4 text-primary" />;
            case 'url':
                return <Globe className="h-4 w-4 text-primary" />;
            default:
                return <FileText className="h-4 w-4 text-primary" />;
        }
    };
    return (
        <ChatbotLayout botName={botName} botStatus={botStatus}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Training</h1>
                    <p className="text-muted-foreground">Add and manage training data for your chatbot</p>
                </div>

                <Button className="shadow-glow">
                    <Zap className="h-4 w-4" />
                    Retrain Bot
                </Button>
            </div>

            {/* Training Status */}
            <Card className="mb-8 border-border bg-card">
                <CardHeader>
                    <CardTitle>Training Progress</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-foreground">Model Training</span>
                            <span className="text-sm text-muted-foreground">85% complete</span>
                        </div>
                        <Progress value={85} className="w-full" />
                        <p className="text-sm text-muted-foreground">Estimated time remaining: 5 minutes</p>
                    </div>
                </CardContent>
            </Card>

            {/* Upload Options */}
            <Card className="mb-8 border-border bg-card">
                <CardHeader>
                    <CardTitle>Add Training Data</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => setSheetOpen({ status: true, sheet: 'upload' })}>
                            <Upload className="h-6 w-6" />
                            <span>Upload Files</span>
                            <span className="text-xs text-muted-foreground">PDF, DOC, TXT</span>
                        </Button>

                        <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => setSheetOpen({ status: true, sheet: 'scrape' })}>
                            <Globe className="h-6 w-6" />
                            <span>Scrape URLs</span>
                            <span className="text-xs text-muted-foreground">Websites, Articles</span>
                        </Button>

                        <Button variant="outline" className="h-24 flex-col gap-2" onClick={() => setSheetOpen({ status: true, sheet: 'database' })}>
                            <Database className="h-6 w-6" />
                            <span>Import Data</span>
                            <span className="text-xs text-muted-foreground">CSV, JSON, API</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Training Data List */}
            <Card className="border-border bg-card">
                <CardHeader>
                    <CardTitle>Training Sources</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {trainingData.map((data) => (
                            <div key={data.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-4">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background">
                                        {getTypeIcon(data.type)}
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-foreground">{data.name}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {data.size} • {data.lastUpdated}
                                        </p>
                                        {data.status === 'processing' && (
                                            <div className="mt-2">
                                                <Progress value={data.progress} className="h-2 w-32" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        {getStatusIcon(data.status)}
                                        <span className="text-sm text-foreground capitalize">{data.status}</span>
                                    </div>
                                    <Button variant="ghost" size="sm">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Sheets */}
            <Sheet open={sheetOpen.status} onOpenChange={(open) => setSheetOpen({ status: open, sheet: sheetOpen.sheet })}>
                {sheetOpen.sheet == 'upload' && (
                    <SheetContent className="max-w-[400px] sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle>Are you absolutely sure?</SheetTitle>
                            <SheetDescription>Upload Sheet</SheetDescription>
                        </SheetHeader>
                    </SheetContent>
                )}

                {sheetOpen.sheet == 'scrape' && (
                    <SheetContent className="max-w-[400px] sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle>Are you absolutely sure?</SheetTitle>
                            <SheetDescription>Scrape URLs Sheet</SheetDescription>
                        </SheetHeader>
                    </SheetContent>
                )}

                {sheetOpen.sheet == 'database' && (
                    <SheetContent className="max-w-[400px] sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle>Are you absolutely sure?</SheetTitle>
                            <SheetDescription>Database Sheet</SheetDescription>
                        </SheetHeader>
                    </SheetContent>
                )}
            </Sheet>
        </ChatbotLayout>
    );
};

export default TrainingPage;
