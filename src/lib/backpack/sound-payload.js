import soundThumbnail from '!!base64-loader!./sound-thumbnail.png';
import {arrayBufferToBase64} from '../tw-base64-utils';

const soundMimeTypes = {
    ogg: 'audio/ogg',
    wav: 'audio/x-wav',
    mp3: 'audio/mp3'
};

const soundPayload = async sound => {
    if (!Object.hasOwn(soundMimeTypes, sound.dataFormat)) {
        throw new Error(`Cannot serialize for format: ${sound.dataFormat}`);
    }
    return {
        type: 'sound',
        name: sound.name,
        thumbnail: soundThumbnail,
        mime: soundMimeTypes[sound.dataFormat],
        body: arrayBufferToBase64(sound.asset.data)
    };
};

export {
    soundPayload as default,
    soundThumbnail
};
