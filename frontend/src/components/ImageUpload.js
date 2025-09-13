import React, { useRef } from "react";

export default function ImageUpload({ onUpload }) {
    const inputRef = useRef();

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        onUpload(file);
    };

    return (
        <div className="upload-container">
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileChange}
            />
            <button onClick={() => inputRef.current.click()} className="btn">
                Upload Image
            </button>
        </div>
    );
}
