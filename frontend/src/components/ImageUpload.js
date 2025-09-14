import React, { useRef, useState } from "react";
import { Upload } from "lucide-react"; // modern upload icon

export default function ImageUpload({ onUpload }) {
    const inputRef = useRef();
    const [preview, setPreview] = useState(null);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setPreview(URL.createObjectURL(file));
        onUpload(file);
    };

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-md">
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
            />

            <div
                onClick={() => inputRef.current.click()}
                className="flex flex-col items-center justify-center w-full h-60 border-2 border-dashed border-gray-400 rounded-2xl cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 p-6"
            >
                {preview ? (
                    <img
                        src={preview}
                        alt="preview"
                        className="max-h-48 object-contain rounded-lg shadow-md"
                    />
                ) : (
                    <>
                        <Upload className="w-12 h-12 text-gray-500 mb-3" />
                        <p className="text-gray-600 font-medium">
                            Click to upload or drag & drop
                        </p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG</p>
                    </>
                )}
            </div>
        </div>
    );
}
