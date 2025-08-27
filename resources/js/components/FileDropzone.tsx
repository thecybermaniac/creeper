import { cn } from '@/lib/utils';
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

    return (
        <div className="flex flex-col gap-1">
            {label && <Label className="text-md font-medium !text-foreground">{label}</Label>}
            <div
                {...getRootProps()}
                className={cn(
                    'flex h-40 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-input p-6 transition',
                    isDragActive ? 'bg-input/50' : 'border-ring hover:bg-input/50',
                )}
            >
                <input {...getInputProps()} />

                {props.multiple ? (
                    props.files.length > 0 ? (
                        <div className="grid w-full grid-cols-3 gap-4">
                            {props.files.map((f, idx) => (
                                <div key={idx} className="flex flex-col items-center space-y-1">
                                    <img src={URL.createObjectURL(f)} alt={f.name} className="h-20 w-20 rounded-lg object-cover shadow" />
                                    <p className="w-20 truncate text-center text-xs">{f.name}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-base text-input-text">{placeholder}</p>
                    )
                ) : props.file ? (
                    <div className="flex flex-col items-center space-y-2">
                        <img src={URL.createObjectURL(props.file)} alt={props.file.name} className="h-24 w-24 rounded-lg object-cover shadow" />
                        <p className="text-sm font-medium">{props.file.name}</p>
                    </div>
                ) : (
                    <p className="text-base text-input-text">{placeholder}</p>
                )}
            </div>
        </div>
    );
}
