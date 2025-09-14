import dynamic from "next/dynamic";
import useImage from "use-image";
const KonvaImage = dynamic(() => import("react-konva").then((mod) => mod.Image), { ssr: false });

function SegmentedObject({ obj, bgDimensions }) {
    const [maskImg] = useImage(obj.cutout_file_url || obj.mask_file_url);
    if (obj.hidden) return null;
    return <KonvaImage
        image={maskImg}
        x={bgDimensions.x}
        y={bgDimensions.y}
        width={bgDimensions.width}
        height={bgDimensions.height}
        draggable
    />;
}
export default SegmentedObject;