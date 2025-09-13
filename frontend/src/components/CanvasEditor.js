// components/CanvasEditor.js
import dynamic from "next/dynamic";
import useImage from "use-image";
import React, { useState, useEffect } from "react";
import api from "../hooks/useAxios";

// Konva dynamic imports
const Stage = dynamic(() => import("react-konva").then((mod) => mod.Stage), { ssr: false });
const Layer = dynamic(() => import("react-konva").then((mod) => mod.Layer), { ssr: false });
const KonvaImage = dynamic(() => import("react-konva").then((mod) => mod.Image), { ssr: false });
const Text = dynamic(() => import("react-konva").then((mod) => mod.Text), { ssr: false });

// Sub-component for each segmented object
function SegmentedObject({ obj }) {
    const [maskImg] = useImage(obj.cutout_file_url || obj.mask_file_url);
    if (obj.hidden) return null;
    return <KonvaImage image={maskImg} draggable />;
}

// Side panel controls
function ObjectControls({ objects, setObjects, insertText }) {
    const moveObject = (index, direction) => {
        if (index + direction < 0 || index + direction >= objects.length) return;
        const newObjects = [...objects];
        const [removed] = newObjects.splice(index, 1);
        newObjects.splice(index + direction, 0, removed);
        setObjects(newObjects);
    };

    const bringToTop = (index) => {
        const newObjects = [...objects];
        const [removed] = newObjects.splice(index, 1);
        newObjects.push(removed);
        setObjects(newObjects);
    };

    const sendToBottom = (index) => {
        const newObjects = [...objects];
        const [removed] = newObjects.splice(index, 1);
        newObjects.unshift(removed);
        setObjects(newObjects);
    };

    return (
        <div className="side-panel">
            <h3>Objects</h3>
            {objects.map((obj, i) => (
                <div key={obj.object_id || obj.id || `text-${i}`} style={{ marginBottom: "8px" }}>
                    <span>{obj.type === "text" ? `Text` : `Obj ${obj.object_id}`}</span>
                    <button onClick={() => moveObject(i, -1)}>↑</button>
                    <button onClick={() => moveObject(i, 1)}>↓</button>
                    <button onClick={() => bringToTop(i)}>Top</button>
                    <button onClick={() => sendToBottom(i)}>Bottom</button>
                    {obj.type !== "text" && (
                        <button onClick={() => insertText(i)}>Insert Text Below</button>
                    )}
                </div>
            ))}
        </div>
    );
}

export default function CanvasEditor({ file }) {
    const [backgroundUrl, setBackgroundUrl] = useState(null);
    const [objects, setObjects] = useState([]);
    const [textProps, setTextProps] = useState({
        text: "Hello World",
        x: 50,
        y: 50,
        fontSize: 40,
    });

    const [backgroundImage] = useImage(backgroundUrl);

    // Insert text relative to an object
    const insertText = (index) => {
        const newObjects = [...objects];
        const newText = {
            id: `text-${Date.now()}`, // stable unique key
            type: "text",
            text: "New Text",
            x: 100,
            y: 100,
            fontSize: 30,
        };
        newObjects.splice(index + 1, 0, newText);
        setObjects(newObjects);
    };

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
            } catch (err) {
                console.error("Segmentation failed:", err);
            }
        };

        uploadAndSegment();

        return () => {
            if (backgroundUrl) URL.revokeObjectURL(backgroundUrl);
        };
    }, [file]);

    return (
        <div style={{ display: "flex" }}>
            {/* Side Panel */}
            <ObjectControls objects={objects} setObjects={setObjects} insertText={insertText} />

            {/* Canvas */}
            <div style={{ flex: 1 }}>
                <Stage width={800} height={600}>
                    {/* Background */}
                    <Layer>
                        {backgroundImage && <KonvaImage image={backgroundImage} />}
                    </Layer>

                    {/* Draggable Text Example */}
                    <Layer>
                        <Text
                            {...textProps}
                            draggable
                            fill="white"
                            stroke="black"
                            strokeWidth={2}
                            shadowBlur={5}
                            onDragEnd={(e) =>
                                setTextProps({
                                    ...textProps,
                                    x: e.target.x(),
                                    y: e.target.y(),
                                })
                            }
                        />
                    </Layer>

                    {/* Segmented Objects */}
                    <Layer>
                        {objects.map((obj, i) =>
                            obj.type === "text" ? (
                                <Text
                                    key={obj.id}
                                    {...obj}
                                    draggable
                                    onDragEnd={(e) => {
                                        const updated = [...objects];
                                        updated[i] = { ...obj, x: e.target.x(), y: e.target.y() };
                                        setObjects(updated);
                                    }}
                                />
                            ) : (
                                <SegmentedObject key={obj.object_id} obj={obj} />
                            )
                        )}
                    </Layer>
                </Stage>
            </div>
        </div>
    );
}
