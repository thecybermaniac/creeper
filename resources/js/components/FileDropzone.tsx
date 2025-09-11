import { cn } from '@/lib/utils';
import { FileText, X } from 'lucide-react'; // Import X icon
import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Label } from './ui/label';

type SingleFileDropzoneProps = {
    multiple?: false;
    file: File | null;
    onFileChange: (file: File | null) => void;
    label?: string;
    placeholder?: string;
    accept?: Record<string, string[]>;
};

type MultiFileDropzoneProps = {
    multiple: true;
    files: File[];
    onFilesChange: (files: File[]) => void;
    label?: string;
    placeholder?: string;
    accept?: Record<string, string[]>;
};

type FileDropzoneProps = SingleFileDropzoneProps | MultiFileDropzoneProps;

export default function FileDropzone(props: FileDropzoneProps) {
    const { accept = { 'image/*': [] }, placeholder = 'Drag & drop files here, or click to select', label } = props;

    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (props.multiple) {
                props.onFilesChange([...props.files, ...acceptedFiles]);
            } else {
                props.onFileChange(acceptedFiles[0] || null);
            }
        },
        [props],
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept,
        multiple: props.multiple ?? false,
        onDrop,
    });

    // Add remove handler for multiple files
    const handleRemoveFile = (index: number) => {
        if (props.multiple) {
            const newFiles = props.files.filter((_, i) => i !== index);
            props.onFilesChange(newFiles);
        }
    };

    const renderFilePreview = (file: File, size = 'h-18 w-18') => {
        if (file.type.startsWith('image/')) {
            return <img src={URL.createObjectURL(file)} alt={file.name} className={`${size} rounded-lg object-contain shadow`} />;
        }
        return (
            <div className={`${size} flex items-center justify-center rounded-lg shadow`}>
                <FileText className="h-10 w-10 text-primary/50" />
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-1">
            {label && <Label className="text-md mb-1 font-medium !text-foreground">{label}</Label>}
            <div
                {...getRootProps()}
                className={cn(
                    'flex h-30 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-input p-6 transition',
                    isDragActive ? 'bg-input/50' : 'border-ring hover:bg-input/50',
                )}
            >
                <input {...getInputProps()} />

                {props.multiple ? (
                    props.files.length > 0 ? (
                        <div className="flex w-full flex-wrap justify-center gap-8">
                            {props.files.map((f, idx) => (
                                <div key={idx} className="relative flex flex-col items-center space-y-1">
                                    {/* Remove button */}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemoveFile(idx);
                                        }}
                                        className="absolute top-0 right-0 rounded-full bg-destructive p-1 hover:bg-destructive/90"
                                    >
                                        <X className="h-3 w-3 text-white" />
                                    </button>
                                    {renderFilePreview(f)}
                                    <p className="w-20 truncate text-center text-xs">{f.name}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-base text-input-text">{placeholder}</p>
                    )
                ) : props.file ? (
                    <div className="flex flex-col items-center space-y-2">
                        {renderFilePreview(props.file, 'h-16 w-16')}
                        <p className="text-sm font-medium">{props.file.name}</p>
                    </div>
                ) : (
                    <p className="text-base text-input-text">{placeholder}</p>
                )}
            </div>
        </div>
    );
}
