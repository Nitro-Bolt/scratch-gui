import defaultsDeep from 'lodash.defaultsdeep';

import * as accentPurple from './accent/purple';
import * as accentBlue from './accent/blue';
import * as accentRed from './accent/red';
import * as accentOrange from './accent/orange';
import * as accentRainbow from './accent/rainbow';
import * as accentCustom from './accent/custom';

import * as guiLight from './gui/light';
import * as guiDark from './gui/dark';

import * as blocksThree from './blocks/three';
import * as blocksHighContrast from './blocks/high-contrast';
import * as blocksDark from './blocks/dark';

const ACCENT_PURPLE = 'purple';
const ACCENT_BLUE = 'blue';
const ACCENT_RED = 'red';
const ACCENT_ORANGE = 'orange';
const ACCENT_RAINBOW = 'rainbow';
const ACCENT_CUSTOM = 'custom';
const ACCENT_MAP = {
    [ACCENT_PURPLE]: accentPurple,
    [ACCENT_BLUE]: accentBlue,
    [ACCENT_RED]: accentRed,
    [ACCENT_ORANGE]: accentOrange,
    [ACCENT_RAINBOW]: accentRainbow,
    [ACCENT_CUSTOM]: accentCustom
};
const ACCENT_DEFAULT = ACCENT_ORANGE;

const GUI_LIGHT = 'light';
const GUI_DARK = 'dark';
const GUI_MAP = {
    [GUI_LIGHT]: guiLight,
    [GUI_DARK]: guiDark
};
const GUI_DEFAULT = GUI_LIGHT;

const BLOCKS_THREE = 'three';
const BLOCKS_DARK = 'dark';
const BLOCKS_HIGH_CONTRAST = 'high-contrast';
const BLOCKS_CUSTOM = 'custom';
const BLOCKS_DEFAULT = BLOCKS_THREE;

const BLOCK_THEME_DEFAULT = 'Default';
const BLOCK_THEME_DARK = 'Dark';
const BLOCK_THEME_HIGH_CONTRAST = 'HighContrast';

const defaultBlockColors = blocksThree.blockColors;
const BLOCKS_MAP = {
    [BLOCKS_THREE]: {
        blocksMediaFolder: 'blocks-media/default',
        blockSvgTheme: BLOCK_THEME_DEFAULT,
        colors: blocksThree.blockColors,
        extensions: blocksThree.extensions,
        customExtensionColors: {},
        useForStage: true
    },
    [BLOCKS_HIGH_CONTRAST]: {
        blocksMediaFolder: 'blocks-media/high-contrast',
        blockSvgTheme: BLOCK_THEME_HIGH_CONTRAST,
        colors: defaultsDeep({}, blocksHighContrast.blockColors, defaultBlockColors),
        extensions: blocksHighContrast.extensions,
        customExtensionColors: blocksHighContrast.customExtensionColors,
        useForStage: false
    },
    [BLOCKS_DARK]: {
        blocksMediaFolder: 'blocks-media/default',
        blockSvgTheme: BLOCK_THEME_DARK,
        colors: defaultsDeep({}, blocksDark.blockColors, defaultBlockColors),
        extensions: blocksDark.extensions,
        customExtensionColors: blocksDark.customExtensionColors,
        useForStage: false
    },
    [BLOCKS_CUSTOM]: {
        blocksMediaFolder: 'blocks-media/default',
        blockSvgTheme: BLOCK_THEME_DEFAULT,
        colors: blocksThree.blockColors,
        extensions: {},
        customExtensionColors: {},
        useForStage: true
    }
};

let customBlockColors = {};
let customBlockColorsVersion = 0;
const setCustomBlockColors = colors => {
    customBlockColors = colors || {};
    customBlockColorsVersion++;
};

let themeObjectsCreated = 0;

class Theme {
    constructor (accent, gui, blocks) {
        // do not modify these directly
        /** @readonly */
        this.id = ++themeObjectsCreated;
        /** @readonly */
        this.accent = Object.prototype.hasOwnProperty.call(ACCENT_MAP, accent) ||
            (accent && Object.hasOwn(accent, 'primaryColor')) ? accent : ACCENT_DEFAULT;
        /** @readonly */
        this.gui = Object.prototype.hasOwnProperty.call(GUI_MAP, gui) ? gui : GUI_DEFAULT;
        /** @readonly */
        this.blocks = Object.prototype.hasOwnProperty.call(BLOCKS_MAP, blocks) ? blocks : BLOCKS_DEFAULT;

        this._guiColors = null;
        this._blockColors = null;
        this._blockColorsVersion = -1;
    }

    static light = new Theme(ACCENT_DEFAULT, GUI_LIGHT, BLOCKS_DEFAULT);
    static dark = new Theme(ACCENT_DEFAULT, GUI_DARK, BLOCKS_DEFAULT);
    static highContrast = new Theme(ACCENT_DEFAULT, GUI_DEFAULT, BLOCKS_HIGH_CONTRAST);

    set (what, to) {
        if (what === 'accent') {
            return new Theme(to, this.gui, this.blocks);
        } else if (what === 'gui') {
            return new Theme(this.accent, to, this.blocks);
        } else if (what === 'blocks') {
            return new Theme(this.accent, this.gui, to);
        }
        throw new Error(`Unknown theme property: ${what}`);
    }

    getBlocksMediaFolder () {
        return BLOCKS_MAP[this.blocks].blocksMediaFolder;
    }

    getBlockSvgTheme () {
        return BLOCKS_MAP[this.blocks].blockSvgTheme;
    }

    getGuiColors () {
        if (!this._guiColors) this._guiColors = defaultsDeep(
            {},
            Object.hasOwn(this.accent, 'primaryColor') ?
                ACCENT_MAP[ACCENT_CUSTOM].getGuiColors(
                    this.accent.primaryColor,
                    this.accent.secondaryColor,
                    this.accent.tertiaryColor,
                    this.accent.gradient
                ) :
                ACCENT_MAP[this.accent].guiColors,
            GUI_MAP[this.gui].guiColors,
            guiLight.guiColors
        );
        return this._guiColors;
    }

    getBlockColors () {
        if (this._blockColorsVersion === customBlockColorsVersion) return this._blockColors;
        this._blockColors = defaultsDeep(
            {},
            customBlockColors,
            Object.hasOwn(this.accent, 'primaryColor') ?
                ACCENT_MAP[ACCENT_CUSTOM].getBlockColors(
                    this.accent.primaryColor,
                    this.accent.secondaryColor
                ) :
                ACCENT_MAP[this.accent].blockColors,
            GUI_MAP[this.gui].blockColors,
            BLOCKS_MAP[this.blocks].colors
        );
        this._blockColorsVersion = customBlockColorsVersion;
        return this._blockColors;
    }

    getExtensions () {
        return BLOCKS_MAP[this.blocks].extensions;
    }

    isDark () {
        return this.getGuiColors()['color-scheme'] === 'dark';
    }

    getStageBlockColors () {
        if (BLOCKS_MAP[this.blocks].useForStage) {
            return this.getBlockColors();
        }
        return Theme.light.getBlockColors();
    }

    getCustomExtensionColors () {
        return BLOCKS_MAP[this.blocks].customExtensionColors;
    }
}

export {
    Theme,
    defaultBlockColors,
    setCustomBlockColors,

    ACCENT_ORANGE,
    ACCENT_RED,
    ACCENT_PURPLE,
    ACCENT_BLUE,
    ACCENT_RAINBOW,
    ACCENT_CUSTOM,
    ACCENT_MAP,

    GUI_LIGHT,
    GUI_DARK,
    GUI_MAP,

    BLOCKS_THREE,
    BLOCKS_DARK,
    BLOCKS_HIGH_CONTRAST,
    BLOCKS_CUSTOM,
    BLOCKS_MAP
};
