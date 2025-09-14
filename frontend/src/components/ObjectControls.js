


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
        <div className="p-4 space-y-3 overflow-y-auto h-full bg-gray-50 border-r w-1/5 bg-white rounded-2xl shadow-md">
            <h3 className="font-semibold mb-2">Objects</h3>
            {objects.map((obj, i) => (
                <div
                    key={obj.object_id || obj.id || `text-${i}`}
                    className="flex items-center justify-between text-sm bg-white p-2 rounded shadow"
                >
                    <span>{obj.type === "text" ? `Text` : `Obj ${obj.object_id}`}</span>
                    <div className="space-x-1">
                        <button onClick={() => moveObject(i, -1)}>↑</button>
                        <button onClick={() => moveObject(i, 1)}>↓</button>
                        <button onClick={() => bringToTop(i)}>Top</button>
                        <button onClick={() => sendToBottom(i)}>Bottom</button>
                        {obj.type !== "text" && (
                            <button onClick={() => insertText(i)}>+Text</button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ObjectControls;