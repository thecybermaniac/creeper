import ChatbotLayout from '@/components/ChatbotLayout';
import CustomButton from '@/components/CustomButton';
import ImportForm from '@/components/forms/ImportForm';
import ScrapeForm from '@/components/forms/ScrapeForm';
import UploadForm from '@/components/forms/UploadForm';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { usePagination } from '@/components/utilities/Paginator';
import { formatFileSize, formatRelativeTime, getTotalSize } from '@/lib/utils';
import { TrainingSheetProps } from '@/types';
import { router } from '@inertiajs/react';
import { Database, FileText, FileX, Globe, Loader2, Trash2, Upload, Zap } from 'lucide-react';
import { useState } from 'react';

const TrainingPage = ({ botName, botStatus, slug, knowledgeBases }: { botName: string; botStatus: string; slug: string; knowledgeBases: any[] }) => {
    const [sheetOpen, setSheetOpen] = useState<TrainingSheetProps | null>(null);
    const [deletingItem, setDeletingItem] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [retrainDialogOpen, setRetrainDialogOpen] = useState(false);
    const [isRetraining, setIsRetraining] = useState(false);

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'upload':
                return <FileText className="h-4 w-4 text-primary" />;
            case 'database':
                return <Database className="h-4 w-4 text-primary" />;
            case 'scrape':
                return <Globe className="h-4 w-4 text-primary" />;
            default:
                return <FileText className="h-4 w-4 text-primary" />;
        }
    };

    const { page, maxPage, paginatedItems, nextPage, prevPage, setPage } = usePagination(knowledgeBases, 5);

    const handleDelete = (title: string) => {
        setDeletingItem(title);
    };

    const confirmDelete = () => {
        if (deletingItem) {
            setIsDeleting(true);
            router.delete(route('dashboard.chatbots.deleteTraining', { chatbot: slug }), {
                data: { title: deletingItem },
                onSuccess: () => {
                    setIsDeleting(false);
                    setDeletingItem(null);
                    router.reload();
                },
                onError: () => {
                    setIsDeleting(false);
                    // Keep dialog open to show error or let user retry
                },
            });
        }
    };

    const cancelDelete = () => {
        if (!isDeleting) {
            setDeletingItem(null);
        }
    };

    const handleRetrain = () => {
        setRetrainDialogOpen(true);
    };

    const confirmRetrain = () => {
        setIsRetraining(true);
        router.post(
            route('dashboard.chatbots.retrain', { chatbot: slug }),
            {},
            {
                onSuccess: () => {
                    setIsRetraining(false);
                    setRetrainDialogOpen(false);
                    router.reload();
                },
                onError: () => {
                    setIsRetraining(false);
                    // Handle error
                },
            },
        );
    };

    const cancelRetrain = () => {
        if (!isRetraining) {
            setRetrainDialogOpen(false);
        }
    };

    return (
        <ChatbotLayout botName={botName} botStatus={botStatus}>
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="mb-2 text-3xl font-bold text-foreground">Training</h1>
                    <p className="text-muted-foreground">Add and manage training data for your chatbot</p>
                </div>
                <div className="min-w-[200px]">
                    <CustomButton
                        onClick={handleRetrain}
                        disabled={isRetraining || paginatedItems.length < 1}
                        icon={isRetraining ? Loader2 : Zap}
                        iconPosition="left"
                    >
                        {isRetraining ? 'Retraining...' : 'Retrain Bot'}
                    </CustomButton>
                </div>
            </div>

            {/* Upload Options */}
            <Card className="mb-8 border-ring bg-background">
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
            <Card className="border-ring bg-background">
                <CardHeader>
                    <CardTitle>Training Sources</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {paginatedItems.length > 0 ? (
                            paginatedItems.map((data, index) => {
                                return (
                                    <div className="flex flex-col gap-3 rounded-lg border border-ring bg-input p-4">
                                        <div key={index} className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background">
                                                    {getTypeIcon(data.type)}
                                                </div>
                                                <div>
                                                    <h3 className="font-medium text-foreground">{data.title}</h3>
                                                    <p className="text-sm text-muted-foreground capitalize">
                                                        {data.entries[0].size ? formatFileSize(getTotalSize(data.entries)) : 'N/A'} •{' '}
                                                        {formatRelativeTime(data.created_at)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <Button variant="ghost" size="sm" onClick={() => handleDelete(data.title)}>
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="mt-3 w-full p-4 rounded-md bg-card">{data.description && <p className='text-base font-medium'>{data.description}</p>}</div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="my-2 flex flex-col items-center justify-center gap-5">
                                <FileX className="h-24 w-24 text-muted" />
                                <h1 className="text-xl font-semibold">No Training Data Added Yet.</h1>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Delete Confirmation Dialog */}
            <AlertDialog
                open={!!deletingItem}
                onOpenChange={(open) => {
                    // Only allow closing if not currently deleting
                    if (!open && !isDeleting) {
                        setDeletingItem(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action will delete all items in the group "{deletingItem}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={cancelDelete} disabled={isDeleting}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                confirmDelete();
                            }}
                            disabled={isDeleting}
                            className="flex items-center gap-2 border-2 border-destructive bg-transparent text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Retrain Confirmation Dialog */}
            <AlertDialog
                open={retrainDialogOpen}
                onOpenChange={(open) => {
                    // Only allow closing if not currently retraining
                    if (!open && !isRetraining) {
                        setRetrainDialogOpen(false);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action will delete ALL training data for your chatbot and reset it. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={cancelRetrain} disabled={isRetraining}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                confirmRetrain();
                            }}
                            disabled={isRetraining}
                            className="flex items-center gap-2 border-2 border-destructive bg-transparent text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isRetraining && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isRetraining ? 'Retraining...' : 'Retrain'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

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
            <Sheet open={sheetOpen?.status} onOpenChange={(open) => setSheetOpen({ status: open, sheet: sheetOpen?.sheet })}>
                {sheetOpen?.sheet == 'upload' && (
                    <SheetContent className="remove-scrollbar max-w-[400px] overflow-y-auto py-5 sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle className="text-2xl">Upload Documents</SheetTitle>
                            <SheetDescription>Train your chatbot by uploading PDFs, DOCs and other documents.</SheetDescription>
                        </SheetHeader>
                        <div className="px-5">
                            <UploadForm slug={slug} setIsSheetOpen={setSheetOpen} />
                        </div>
                    </SheetContent>
                )}

                {sheetOpen?.sheet == 'scrape' && (
                    <SheetContent className="remove-scrollbar max-w-[400px] overflow-y-auto py-5 sm:max-w-[700px]">
                        <SheetHeader>
                            <SheetTitle className="text-2xl">Scrape Websites</SheetTitle>
                            <SheetDescription>Train your chatbot by scraping the contents of other websites.</SheetDescription>
                        </SheetHeader>
                        <div className="px-5">
                            <ScrapeForm slug={slug} setIsSheetOpen={setSheetOpen} />
                        </div>
                    </SheetContent>
                )}

                {sheetOpen?.sheet == 'database' && (
                    <SheetContent className="remove-scrollbar max-w-[400px] overflow-y-auto py-5 sm:max-w-[700px]">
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
