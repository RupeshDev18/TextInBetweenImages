import dynamic from "next/dynamic";
import useImage from "use-image";
import React, { useState, useEffect, useRef, useCallback } from "react";
import api from "../hooks/useAxios";
import TextControls from "./TextControls";
import SegmentedObject from "./SegmentedObject";
import ObjectControls from "./ObjectControls";

// Konva dynamic imports
const Stage = dynamic(() => import("react-konva").then((mod) => mod.Stage), { ssr: false });
const Layer = dynamic(() => import("react-konva").then((mod) => mod.Layer), { ssr: false });
const KonvaImage = dynamic(() => import("react-konva").then((mod) => mod.Image), { ssr: false });
const Text = dynamic(() => import("react-konva").then((mod) => mod.Text), { ssr: false });


export default function CanvasEditor({ file }) {
    const [backgroundUrl, setBackgroundUrl] = useState(null);
    const [objects, setObjects] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [backgroundImage] = useImage(backgroundUrl);

    const stageRef = useRef(null);
    const containerRef = useRef(null);
    const [bgDimensions, setBgDimensions] = useState({ width: 0, height: 0 });
    const [stageSize, setStageSize] = useState({ width: 400, height: 400 });

    // Memoize selectedObject to prevent unnecessary re-renders
    const selectedObject = React.useMemo(() =>
        objects.find((o) => o.id === selectedId),
        [objects, selectedId]
    );

    // Use useCallback to prevent function recreation on every render
    const handleUpdateObject = useCallback((updated) => {
        setObjects(prevObjects =>
            prevObjects.map((o) =>
                o.id === updated.id ? { ...o, ...updated } : o
            )
        );
    }, []);

    // Generate unique ID with better uniqueness
    const generateUniqueId = () => `text-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const insertText = useCallback((index) => {
        const uniqueId = generateUniqueId();
        const newText = {
            id: uniqueId,
            type: "text",
            text: "New Text",
            x: 100,
            y: 100,
            fontSize: 30,
            fill: "#ffffff",
            stroke: "#000000",
            strokeWidth: 2,
            shadowBlur: 5,
            fontFamily: "Arial",
        };

        setObjects(prevObjects => {
            const newObjects = [...prevObjects];
            newObjects.splice(index + 1, 0, newText);
            return newObjects;
        });

        // Auto-select the new text
        setSelectedId(uniqueId);
    }, []);

    // Handle text selection with better state management
    const handleTextSelect = useCallback((textId) => {
        setSelectedId(prevSelected => prevSelected === textId ? null : textId);
    }, []);

    // Handle text drag end with debouncing to prevent rapid updates
    const handleTextDragEnd = useCallback((textObj, e) => {
        const updatedObj = {
            ...textObj,
            x: e.target.x(),
            y: e.target.y()
        };
        handleUpdateObject(updatedObj);
    }, [handleUpdateObject]);

    // Handle stage resize
    useEffect(() => {
        const resize = () => {
            if (containerRef.current) {
                setStageSize({
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight,
                });
            }
        };
        resize();
        window.addEventListener("resize", resize);
        return () => window.removeEventListener("resize", resize);
    }, []);

    useEffect(() => {
        if (!file) return;

        const uploadAndSegment = async () => {
            const formData = new FormData();
            formData.append("file", file);

            try {
                const res = await api.post("/files/segment", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });

                const fixedObjects = (res.data.objects || []).map((obj) => ({
                    ...obj,
                    hidden: false,
                    mask_file_url: `http://localhost:5001${obj.mask_file_url}`,
                    cutout_file_url: obj.cutout_file_url
                        ? `http://localhost:5001${obj.cutout_file_url}`
                        : null,
                }));

                setBackgroundUrl(URL.createObjectURL(file));
                setObjects(fixedObjects);
                // Clear any previous selection
                setSelectedId(null);
            } catch (err) {
                console.error("Segmentation failed:", err);
            }
        };

        uploadAndSegment();

        return () => {
            if (backgroundUrl) URL.revokeObjectURL(backgroundUrl);
        };
    }, [file]);

    useEffect(() => {
        if (backgroundImage && stageSize.width && stageSize.height) {
            const imgRatio = backgroundImage.width / backgroundImage.height;
            const stageRatio = stageSize.width / stageSize.height;

            let newWidth, newHeight;

            if (imgRatio > stageRatio) {
                // image is wider → fit to width
                newWidth = stageSize.width;
                newHeight = stageSize.width / imgRatio;
            } else {
                // image is taller → fit to height
                newHeight = stageSize.height;
                newWidth = stageSize.height * imgRatio;
            }

            setBgDimensions({
                width: newWidth,
                height: newHeight,
                x: (stageSize.width - newWidth) / 2,
                y: (stageSize.height - newHeight) / 2,
            });
        }
    }, [backgroundImage, stageSize]);

    return (
        <div className="flex w-full h-[85vh] gap-4 p-4 bg-gray-100">
            {/* Left Panel */}
            <ObjectControls
                objects={objects}
                setObjects={setObjects}
                insertText={insertText}
            />

            {/* Center Stage */}
            <div className="flex-[2] flex flex-col items-center justify-center">
                <div className="w-full max-w-5xl h-full flex flex-col bg-white rounded-2xl shadow-lg overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between p-3 border-b bg-gray-50">
                        <h2 className="text-sm font-semibold text-gray-700">Canvas</h2>
                        <button className="px-3 py-1.5 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">
                            Upload Another Image
                        </button>
                    </div>

                    {/* Canvas */}
                    <div ref={containerRef} className="flex-1 flex items-center justify-center bg-gray-50">
                        <Stage
                            ref={stageRef}
                            width={stageSize.width}
                            height={stageSize.height}
                            onMouseDown={(e) => {
                                // Deselect when clicking on empty space
                                if (e.target === e.target.getStage()) {
                                    setSelectedId(null);
                                }
                            }}
                        >
                            <Layer>
                                {backgroundImage && (
                                    <KonvaImage
                                        image={backgroundImage}
                                        {...bgDimensions}
                                    />
                                )}
                            </Layer>
                            <Layer>
                                {objects.map((obj, i) =>
                                    obj.type === "text" ? (
                                        <Text
                                            key={obj.id}
                                            {...obj}
                                            draggable
                                            onClick={() => handleTextSelect(obj.id)}
                                            onTap={() => handleTextSelect(obj.id)}
                                            onDragEnd={(e) => handleTextDragEnd(obj, e)}
                                            // Add visual feedback for selection
                                            stroke={selectedId === obj.id ? "#007bff" : obj.stroke}
                                            strokeWidth={selectedId === obj.id ? (obj.strokeWidth || 2) + 1 : obj.strokeWidth}
                                        />
                                    ) : (
                                        <SegmentedObject
                                            key={obj.object_id || obj.id || i}
                                            obj={obj}
                                            bgDimensions={bgDimensions}
                                        />
                                    )
                                )}
                            </Layer>
                        </Stage>
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="w-1/5">
                <div className="h-full bg-white rounded-2xl shadow-lg overflow-hidden">
                    <TextControls
                        selected={selectedObject}
                        onChange={handleUpdateObject}
                        key={selectedObject?.id}
                    />
                </div>
            </div>
        </div>
    );
}