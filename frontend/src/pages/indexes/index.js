import React, { useState } from "react";
import ImageUpload from "../../components/ImageUpload";
import CanvasEditor from "../../components/CanvasEditor";
import "../../app/globals.css";

export default function Home() {
    const [file, setFile] = useState(null);

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            {/* Header */}
            <header className="w-full bg-gray-100 shadow-sm flex items-center h-16 px-6 py-3">
                <span className="text-lg font-semibold text-gray-700">
                    Stylized Text Editor
                </span>
            </header>

            <main className="flex flex-col items-center justify-center flex-grow px-6">
                {!file && (
                    <div className="flex flex-col items-center text-center space-y-6">
                        {/* Text + Upload side by side */}
                        <div className="flex flex-col md:flex-row items-center justify-center gap-x-12 gap-y-8">
                            {/* Text Section */}
                            <div className="max-w-md text-left md:text-center">
                                <h2 className="text-3xl font-bold text-gray-800 w-[300px]">
                                    Welcome to Stylized Text Editor
                                </h2>
                                <p className="mt-2 text-gray-500 w-[300px]">
                                    <span className="text-blue-500 font-medium">Upload an image</span> and start customizing your text with ease.
                                </p>

                            </div>

                            {/* Upload Section */}
                            <div className="w-72">
                                <ImageUpload onUpload={setFile} />
                            </div>
                        </div>

                        {/* Tip Below */}
                        <p className="text-sm mt-8 text-gray-400">
                            Tip: Use PNG or JPG for best results.
                        </p>
                    </div>
                )}

                {file && (
                    <div className="w-full flex-1 flex flex-col rounded-lg bg-white shadow-md border overflow-hidden">
                        <CanvasEditor file={file} />
                    </div>
                )}
            </main>



            {/* Footer */}
            <footer className="w-full border-t bg-white py-3 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} Stylized Text Editor. All rights reserved.
            </footer>
        </div>
    );
}
