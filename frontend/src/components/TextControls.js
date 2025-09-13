import React from "react";
import { ChromePicker } from "react-color";

export default function TextControls({ selected, onChange }) {
    if (!selected) {
        return <div className="p-4">Select a text object to edit.</div>;
    }

    return (
        <div className="p-4 border-l w-72 bg-white shadow-md">
            <h3 className="font-bold mb-2">Text Controls</h3>

            {/* Text content */}
            <div className="mb-3">
                <label className="block text-sm font-medium">Content</label>
                <input
                    type="text"
                    value={selected.text}
                    onChange={(e) => onChange({ ...selected, text: e.target.value })}
                    className="w-full border p-1 rounded"
                />
            </div>

            {/* Font size */}
            <div className="mb-3">
                <label className="block text-sm font-medium">Font Size</label>
                <input
                    type="number"
                    min="10"
                    max="200"
                    value={selected.fontSize}
                    onChange={(e) =>
                        onChange({ ...selected, fontSize: parseInt(e.target.value, 10) })
                    }
                    className="w-full border p-1 rounded"
                />
            </div>

            {/* Font family */}
            <div className="mb-3">
                <label className="block text-sm font-medium">Font Family</label>
                <select
                    value={selected.fontFamily || "Arial"}
                    onChange={(e) => onChange({ ...selected, fontFamily: e.target.value })}
                    className="w-full border p-1 rounded"
                >
                    <option value="Arial">Arial</option>
                    <option value="Impact">Impact</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Poppins">Poppins</option>
                    <option value="Montserrat">Montserrat</option>
                </select>
            </div>

            {/* Fill color */}
            <div className="mb-3">
                <label className="block text-sm font-medium">Fill Color</label>
                <ChromePicker
                    color={selected.fill || "#ffffff"}
                    onChangeComplete={(color) => onChange({ ...selected, fill: color.hex })}
                />
            </div>

            {/* Stroke */}
            <div className="mb-3">
                <label className="block text-sm font-medium">Stroke Color</label>
                <ChromePicker
                    color={selected.stroke || "#000000"}
                    onChangeComplete={(color) =>
                        onChange({ ...selected, stroke: color.hex })
                    }
                />
                <label className="block text-sm mt-2">Stroke Width</label>
                <input
                    type="range"
                    min="0"
                    max="10"
                    value={selected.strokeWidth || 0}
                    onChange={(e) =>
                        onChange({ ...selected, strokeWidth: parseInt(e.target.value, 10) })
                    }
                    className="w-full"
                />
            </div>

            {/* Shadow */}
            <div className="mb-3">
                <label className="block text-sm font-medium">Shadow Blur</label>
                <input
                    type="range"
                    min="0"
                    max="50"
                    value={selected.shadowBlur || 0}
                    onChange={(e) =>
                        onChange({ ...selected, shadowBlur: parseInt(e.target.value, 10) })
                    }
                    className="w-full"
                />
            </div>
        </div>
    );
}
