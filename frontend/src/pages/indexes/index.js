import React, { useState } from "react";
import ImageUpload from "../../components/ImageUpload";
import CanvasEditor from "../../components/CanvasEditor";
import "../../app/globals.css";

export default function Home() {
    const [file, setFile] = useState(null);
    const [showUpload, setShowUpload] = useState(false);

    const handleNewImage = () => {
        if (file) {
            setFile(null);
        }
        setShowUpload(true);
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            {/* Header */}
            <header className="w-full bg-gray-100 shadow-sm flex items-center h-16 px-6 py-3">
                <div className="flex items-center">
                    <span className="text-lg font-semibold text-gray-700">
                        InText Editor
                    </span>
                    <span className="ml-2 text-sm text-gray-400">v1.0</span>
                </div>
                {file ? <button
                    className="ml-auto bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                    onClick={handleNewImage}
                    aria-label="Upload new image"
                >
                    Go Back
                </button> : null}
            </header>

            <main className="flex flex-col items-center justify-center flex-grow px-6 py-4">
                {!file ? (
                    <div className="flex flex-col items-center text-center space-y-6">
                        <div className="flex flex-col md:flex-row items-center justify-center gap-x-12 gap-y-8">
                            {/* Text Section */}
                            <div className="max-w-md text-center md:text-left">
                                <h2 className="text-3xl font-bold text-gray-800 md:max-w-[300px]">
                                    Welcome to InText Editor!
                                </h2>
                                <p className="mt-2 text-gray-500 md:max-w-[300px]">
                                    <span className="text-blue-500 font-medium">Upload an image</span> and start customizing your text with ease.
                                </p>
                            </div>

                            {/* Upload Section */}
                            <div className="w-72">
                                <ImageUpload
                                    onUpload={setFile}
                                    isOpen={showUpload}
                                    onClose={() => setShowUpload(false)}
                                />
                            </div>
                        </div>

                        <p className="text-sm mt-8 text-gray-400">
                            Tip: Use PNG or JPG for best results.
                        </p>
                    </div>
                ) : (
                    <div className="w-full flex-1 flex flex-col rounded-lg bg-white shadow-md border overflow-hidden">
                        <CanvasEditor file={file} onReset={() => setFile(null)} />
                    </div>
                )}
            </main>

            <footer className="w-full border-t bg-white py-3 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} InText Editor. All rights reserved.
            </footer>
        </div>
    );
}