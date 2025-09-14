import React from "react";
import { ChromePicker } from "react-color";

export default function TextControls({ selected, onChange }) {
    if (!selected) {
        return (
            <div className="h-full flex items-center justify-center bg-gray-900">
                <div className="text-center p-6">
                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                        <svg
                            className="w-8 h-8 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                        </svg>
                    </div>
                    <p className="text-gray-300">Select a text object to edit</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-gray-900 text-white">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-800 bg-gray-800">
                <h3 className="text-sm font-semibold text-gray-200">Text Editor</h3>
            </div>

            {/* Controls */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* Text content */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Content</label>
                    <input
                        type="text"
                        value={selected.text}
                        onChange={(e) => onChange({ ...selected, text: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your text here"
                    />
                </div>

                {/* Font size */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Font Size</label>
                    <input
                        type="range"
                        min="10"
                        max="200"
                        value={selected.fontSize}
                        onChange={(e) =>
                            onChange({ ...selected, fontSize: parseInt(e.target.value, 10) })
                        }
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>10</span>
                        <span className="text-white font-medium">{selected.fontSize}px</span>
                        <span>200</span>
                    </div>
                </div>

                {/* Font family */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Font Family</label>
                    <select
                        value={selected.fontFamily || "Inter"}
                        onChange={(e) => onChange({ ...selected, fontFamily: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="Inter">Inter</option>
                        <option value="Roboto">Roboto</option>
                        <option value="Poppins">Poppins</option>
                        <option value="Montserrat">Montserrat</option>
                        <option value="Playfair Display">Playfair Display</option>
                        <option value="Source Sans Pro">Source Sans Pro</option>
                    </select>
                </div>

                {/* Fill color */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">Fill Color</label>
                    <div className="bg-gray-800 p-3 rounded-lg">
                        <ChromePicker
                            color={selected.fill || "#ffffff"}
                            onChangeComplete={(color) =>
                                onChange({ ...selected, fill: color.hex })
                            }
                            className="!bg-transparent !border-0 !shadow-none"
                        />
                    </div>
                </div>

                {/* Stroke */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Stroke</label>
                    <div className="bg-gray-800 p-3 rounded-lg space-y-4">
                        <div>
                            <label className="block text-xs text-gray-400 mb-2">Color</label>
                            <ChromePicker
                                color={selected.stroke || "#000000"}
                                onChangeComplete={(color) =>
                                    onChange({ ...selected, stroke: color.hex })
                                }
                                className="!bg-transparent !border-0 !shadow-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-2">Width</label>
                            <input
                                type="range"
                                min="0"
                                max="10"
                                value={selected.strokeWidth || 0}
                                onChange={(e) =>
                                    onChange({ ...selected, strokeWidth: parseInt(e.target.value, 10) })
                                }
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-xs text-gray-400 mt-1">
                                <span>0</span>
                                <span className="text-white font-medium">{selected.strokeWidth || 0}px</span>
                                <span>10</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Shadow */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Shadow Blur</label>
                    <input
                        type="range"
                        min="0"
                        max="50"
                        value={selected.shadowBlur || 0}
                        onChange={(e) =>
                            onChange({ ...selected, shadowBlur: parseInt(e.target.value, 10) })
                        }
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>0</span>
                        <span className="text-white font-medium">{selected.shadowBlur || 0}px</span>
                        <span>50</span>
                    </div>
                </div>
            </div>

            {/* Preview */}
            <div className="border-t border-gray-800 p-4 bg-gray-800">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Preview</h4>
                <div className="bg-gray-900 p-4 rounded text-center">
                    <span
                        style={{
                            fontSize: `${selected.fontSize}px`,
                            fontFamily: selected.fontFamily,
                            color: selected.fill,
                            textShadow: `0 0 ${selected.shadowBlur || 0}px rgba(255,255,255,0.5)`,
                            WebkitTextStroke: selected.strokeWidth
                                ? `${selected.strokeWidth}px ${selected.stroke}`
                                : "none",
                        }}
                    >
                        {selected.text || "Preview"}
                    </span>
                </div>
            </div>
        </div>
    );
}
