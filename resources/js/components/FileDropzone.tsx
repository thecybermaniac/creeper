import { cn } from '@/lib/utils';
import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Label } from './ui/label';
import { FileText } from 'lucide-react';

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
  const {
    accept = { 'image/*': [] },
    placeholder = 'Drag & drop files here, or click to select',
    label,
  } = props;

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

  const renderFilePreview = (file: File, size = "h-18 w-18") => {
    if (file.type.startsWith("image/")) {
      return (
        <img
          src={URL.createObjectURL(file)}
          alt={file.name}
          className={`${size} rounded-lg object-contain shadow`}
        />
      );
    }
    return (
      <div
        className={`${size} flex items-center justify-center rounded-lg shadow`}
      >
        <FileText className="h-10 w-10 text-primary/50" />
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-1">
      {label && <Label className="text-md font-medium !text-foreground mb-1">{label}</Label>}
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
            <div className="grid w-full grid-cols-3 gap-4">
              {props.files.map((f, idx) => (
                <div key={idx} className="flex flex-col items-center space-y-1">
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
            {renderFilePreview(props.file, "h-16 w-16")}
            <p className="text-sm font-medium">{props.file.name}</p>
          </div>
        ) : (
          <p className="text-base text-input-text">{placeholder}</p>
        )}
      </div>
    </div>
  );
}
