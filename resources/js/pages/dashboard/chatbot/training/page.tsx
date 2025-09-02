import ChatbotLayout from '@/components/ChatbotLayout';
import ImportForm from '@/components/forms/ImportForm';
import UploadForm from '@/components/forms/UploadForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { usePagination } from '@/components/utilities/Paginator';
import { formatFileSize, formatRelativeTime, getTotalSize } from '@/lib/utils';
import { AlertCircle, CheckCircle, Clock, Database, FileText, Globe, MoreVertical, Upload, Zap } from 'lucide-react';
import { useState } from 'react';

const TrainingPage = ({ botName, botStatus, slug, knowledgeBases }: { botName: string; botStatus: string; slug: string; knowledgeBases: any[] }) => {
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

    const { page, maxPage, paginatedItems, nextPage, prevPage, setPage } = usePagination(knowledgeBases, 5);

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
                        {paginatedItems.map((data, index) => {
                            return (
                                <div key={index} className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/20">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background">{getTypeIcon('')}</div>
                                        <div>
                                            <h3 className="font-medium text-foreground">{data.title}</h3>
                                            <p className="text-sm text-muted-foreground capitalize">
                                                {data.entries[0].size ? formatFileSize(getTotalSize(data.entries)) : 'N/A'} •{' '}
                                                {formatRelativeTime(data.created_at)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <Button variant="ghost" size="sm">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* Pagination controls */}
            {knowledgeBases.length > 5 && (
                <div className="mt-6 flex justify-start gap-2">
                    <button
                        onClick={prevPage}
                        disabled={page === 1}
                        className="cursor-pointer px-2 text-sm font-semibold disabled:cursor-default disabled:opacity-50"
                    >
                        Prev
                    </button>

                    {[...Array(maxPage)].map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setPage(i + 1)}
                            className={`rounded px-3 py-1 text-sm font-semibold ${page === i + 1 ? 'cursor-default bg-input font-bold' : 'cursor-pointer'}`}
                        >
                            {i + 1}
                        </button>
                    ))}

                    <button
                        onClick={nextPage}
                        disabled={page === maxPage}
                        className="cursor-pointer px-2 text-sm font-semibold disabled:cursor-default disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Sheets */}
            <Sheet open={sheetOpen.status} onOpenChange={(open) => setSheetOpen({ status: open, sheet: sheetOpen.sheet })}>
                {sheetOpen.sheet == 'upload' && (
                    <SheetContent className="max-w-[400px] py-5 sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle className="text-2xl">Upload Documents</SheetTitle>
                            <SheetDescription>Train your chatbot by uploading PDFs, DOCs and other documents.</SheetDescription>
                        </SheetHeader>
                        <div className="px-5">
                            <UploadForm slug={slug} setIsSheetOpen={setSheetOpen} />
                        </div>
                    </SheetContent>
                )}

                {sheetOpen.sheet == 'scrape' && (
                    <SheetContent className="max-w-[400px] py-5 sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle className="text-2xl">Upload Files</SheetTitle>
                            <SheetDescription>Train your chatbot by uploading PDFs, DOCs and other documents.</SheetDescription>
                        </SheetHeader>
                    </SheetContent>
                )}

                {sheetOpen.sheet == 'database' && (
                    <SheetContent className="max-w-[400px] py-5 sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle className="text-2xl">Import Data</SheetTitle>
                            <SheetDescription>Train your chatbot by importing database, JSON or CSV files, or fetch from an API.</SheetDescription>
                        </SheetHeader>
                        <div className="px-5">
                            <ImportForm slug={slug} setIsSheetOpen={setSheetOpen} />
                        </div>
                    </SheetContent>
                )}
            </Sheet>
        </ChatbotLayout>
    );
};

export default TrainingPage;
