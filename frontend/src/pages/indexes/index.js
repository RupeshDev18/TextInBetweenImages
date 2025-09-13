import React, { useState } from "react";
import ImageUpload from "../../components/ImageUpload";
import CanvasEditor from "../../components/CanvasEditor";

export default function Home() {
    const [file, setFile] = useState(null);

    return (
        <div>
            <h1 className="text-center text-2xl font-bold my-4">Stylized Text Editor</h1>
            <ImageUpload onUpload={setFile} />
            {file && <CanvasEditor file={file} />}
        </div>
    );
}
