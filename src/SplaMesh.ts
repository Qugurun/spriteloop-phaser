import type { SplaFramePart, SplaPart, SplaPartMesh } from './types';

const DEG_TO_RAD = Math.PI / 180;

/** Number of floats per vertex in a Phaser `Mesh2D` vertex array: x, y, u, v. */
const VERTEX_STRIDE = 4;

/** Number of entries per triangle in a Phaser `Mesh2D` index array: a, b, c, page. */
const INDEX_STRIDE = 4;

export function meshTriangleCount(mesh: SplaPartMesh): number
{
    return (mesh.indices.length / 3) | 0;
}

/**
 * Creates the flat `x, y, u, v` vertex array used by Phaser's `Mesh2D`.
 * Positions are zeroed; call `writeMeshVertices` to fill them in.
 */
export function createMeshVertexArray(mesh: SplaPartMesh): number[]
{
    const data = new Array<number>(mesh.vertices.length * VERTEX_STRIDE).fill(0);

    for (let i = 0; i < mesh.vertices.length; i++)
    {
        data[i * VERTEX_STRIDE + 2] = mesh.vertices[i].u;
        data[i * VERTEX_STRIDE + 3] = mesh.vertices[i].v;
    }

    return data;
}

/**
 * Builds the `a, b, c, page` index array for Phaser's `Mesh2D`, with triangles
 * arranged in the given draw order (first entry is drawn first, i.e. furthest back).
 * Without an order, triangles keep their authored order.
 */
export function buildMeshIndices(mesh: SplaPartMesh, triangleOrder?: number[]): number[]
{
    const triangleCount = meshTriangleCount(mesh);
    const order = triangleOrder && triangleOrder.length === triangleCount ? triangleOrder : null;
    const out = new Array<number>(triangleCount * INDEX_STRIDE);

    for (let i = 0; i < triangleCount; i++)
    {
        const triangle = order ? order[i] : i;
        const src = triangle * 3;
        const dst = i * INDEX_STRIDE;

        out[dst] = mesh.indices[src];
        out[dst + 1] = mesh.indices[src + 1];
        out[dst + 2] = mesh.indices[src + 2];
        out[dst + 3] = 0;
    }

    return out;
}

/**
 * Writes the positions of a part's mesh into `target` (a Mesh2D vertex array).
 *
 * Frame vertices are in part-image pixels. They are transformed exactly like an Image of
 * the same part would be: offset by the pivot, scaled, rotated, translated to the part
 * position, then skewed in parent space around that position (matching `enableSkew`).
 * The result is in container-local space, so the Mesh2D itself stays at identity.
 */
export function writeMeshVertices(
    target: number[],
    part: SplaPart,
    framePart: SplaFramePart,
    positionX: number,
    positionY: number,
    extraRotationDegrees = 0
): void
{
    const mesh = part.mesh!;
    const source = framePart.vertices;
    const radians = (framePart.rotation + extraRotationDegrees) * DEG_TO_RAD;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const shearX = Math.tan(framePart.skewX * DEG_TO_RAD);
    const shearY = Math.tan(framePart.skewY * DEG_TO_RAD);
    const hasSource = source !== undefined && source.length === mesh.vertices.length * 2;

    for (let i = 0; i < mesh.vertices.length; i++)
    {
        const localX = (hasSource ? source![i * 2] : mesh.vertices[i].x) - part.pivot.x;
        const localY = (hasSource ? source![i * 2 + 1] : mesh.vertices[i].y) - part.pivot.y;
        const scaledX = localX * framePart.scaleX;
        const scaledY = localY * framePart.scaleY;
        const rotatedX = scaledX * cos - scaledY * sin;
        const rotatedY = scaledX * sin + scaledY * cos;

        target[i * VERTEX_STRIDE] = positionX + rotatedX + shearX * rotatedY;
        target[i * VERTEX_STRIDE + 1] = positionY + rotatedY + shearY * rotatedX;
    }
}
