import blockToImage from './block-to-image';
import createThumbnail from './thumbnail';
import {BLOCKS_DEFAULT_SCALE} from '../layout-constants';
import {arrayBufferToBase64} from '../tw-base64-utils';
import {TextEncoder} from '../tw-text-encoder';

const codePayload = ({blockObjects, topBlockId}) => {
    const payload = {
        type: 'script', // Needs to match backpack-server type name
        name: 'code', // All code currently gets the same name
        mime: 'application/json',
        body: arrayBufferToBase64(new TextEncoder().encode(JSON.stringify(blockObjects)).buffer)
    };

    return blockToImage(topBlockId)
        .then(createThumbnail)
        .then(thumbnail => {
            payload.thumbnail = thumbnail;
            return payload;
        });
};

const findTopBlock = payload => {
    const blocks = payload.extensionURLs ? payload.blocks : payload;
    return blocks.find(i => i.topLevel);
};

const placeInViewport = (payload, workspaceMetrics, isRtl) => {
    const blocks = payload.extensionURLs ? payload.blocks : payload;
    const topBlock = findTopBlock(payload);
    if (topBlock) {
        const oldX = Number(topBlock.x);
        const oldY = Number(topBlock.y);
        const {scrollX, scrollY, scale} = workspaceMetrics || {
            scrollX: 0,
            scrollY: 0,
            scale: BLOCKS_DEFAULT_SCALE
        };

        const posY = -scrollY + 30;
        let posX;
        if (isRtl) {
            posX = scrollX + 30;
        } else {
            posX = -scrollX + 30;
        }

        const newX = posX / scale;
        const newY = posY / scale;
        const dx = newX - oldX;
        const dy = newY - oldY;
        for (let i = 0; i < blocks.length; i++) {
            if (blocks[i].topLevel) {
                blocks[i].x = Number(blocks[i].x) + dx;
                blocks[i].y = Number(blocks[i].y) + dy;
            }
        }
    }

    return payload;
};

export {
    codePayload as default,
    findTopBlock,
    placeInViewport
};
