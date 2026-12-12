/* eslint-disable react/jsx-indent */
/* eslint-disable react/jsx-no-bind */
/* eslint-disable max-len */
import {defineMessages, FormattedMessage, intlShape, injectIntl} from 'react-intl';
import PropTypes from 'prop-types';
import React, {useState, useRef, useEffect} from 'react';
import Modal from '../../containers/modal.jsx';
import styles from './editor-settings-modal.css';
import Box from '../box/box.jsx';
import classNames from 'classnames';
import bindAll from 'lodash.bindall';
import AddonSettingsComponent from '../../addons/settings/settings.jsx';
import DocumentationLink from '../tw-documentation-link/documentation-link.jsx';
import FancyCheckbox from '../tw-fancy-checkbox/checkbox.jsx';
import Input from '../forms/input.jsx';
import BufferedInputHOC from '../forms/buffered-input-hoc.jsx';
import {onExportSettings} from '../../playground/addon-settings.jsx';
import {closeEditorSettingsModal, openCustomAccentModal} from '../../reducers/modals.js';
import {setPreference, setPreferences} from '../../reducers/preferences.js';
import {connect} from 'react-redux';
import helpIcon from './help-icon.svg';
import {APP_NAME} from '../../lib/brand.js';
import {setUsername, setUsernameInvalid} from '../../reducers/tw.js';
import isScratchDesktop, { notScratchDesktop } from '../../lib/isScratchDesktop.js';
import {generateRandomUsername} from '../../lib/tw-username.js';
import KeyInput from './key-input.jsx';
import {defaultKeybinds} from '../../lib/nb-keybinds.js';
import {setTheme} from '../../reducers/theme.js';
import {persistTheme, detectTheme} from '../../lib/themes/themePersistance.js';
import {GUI_DARK, GUI_LIGHT, Theme, BLOCKS_CUSTOM} from '../../lib/themes/index.js';
import {
    BLOCK_COLOR_CATEGORIES,
    applyBlockColors,
    loadBlockColors,
    saveBlockColors
} from '../../lib/block-color-persistence.js';
import {setHiddenCategories} from '../../reducers/hidden-categories';
import dropdownCaret from '../dropdown-caret.svg';
import FancyColorPicker from '../nb-fancy-color-picker/color-picker.jsx';
import DeleteButton from '../delete-button/delete-button.jsx';
import {BLOCK_SHAPE_PRESETS, getBlockShape} from '../../lib/nb-custom-block-shape';

const messages = defineMessages({
    title: {
        defaultMessage: 'Editor Settings',
        description: 'Title of editor settings modal',
        id: 'nb.editorSettings.title'
    },
    help: {
        defaultMessage: 'Click for help',
        description: 'Hover text of help icon in settings',
        id: 'nb.editorSettings.help'
    },
    general: {
        id: 'nb.editorSettings.generalSection',
        defaultMessage: 'General'
    },
    security: {
        id: 'nb.editorSettings.securitySection',
        defaultMessage: 'Security'
    },
    addons: {
        id: 'nb.editorSettings.addonsSection',
        defaultMessage: 'Addons'
    },
    display: {
        id: 'nb.editorSettings.displaySection',
        defaultMessage: 'Display'
    },
    code: {
        id: 'nb.editorSettings.codeSection',
        defaultMessage: 'Code'
    },
    sound: {
        id: 'nb.editorSettings.soundSection',
        defaultMessage: 'Sound'
    },
    paint: {
        id: 'nb.editorSettings.paintSection',
        defaultMessage: 'Paint'
    },
    versionControl: {
        id: 'nb.editorSettings.versionControlSection',
        defaultMessage: 'Version Control'
    },
    canvasSizeMultiplier: {
        id: 'nb.editorSettings.canvasSizeMultiplier',
        defaultMessage: 'Canvas size multiplier:'
    },
    canvasSizeMultiplierHelp: {
        id: 'nb.editorSettings.canvasSizeMultiplierHelp',
        defaultMessage: 'How large the canvas is in the paint editor relative to the stage.'
    },
    pixelUploadSize: {
        id: 'nb.editorSettings.pixelUploadSize',
        defaultMessage: 'Bitmap file upload doubling'
    },
    pixelUploadSizeHelp: {
        id: 'nb.editorSettings.pixelUploadSizeHelp',
        defaultMessage: 'Toggle whether Bitmap file uploads in the paint editor are doubled or not, and change how it displays their sizes.'
    },
    keymap: {
        id: 'nb.editorSettings.keymapSection',
        defaultMessage: 'Keymap'
    },
    visibleTabs: {
        id: 'nb.editorSettings.visibleTabs',
        defaultMessage: 'Visible tabs'
    },
    visibleTabsHelp: {
        id: 'nb.editorSettings.visibleTabsHelp',
        defaultMessage: 'Choose which tabs to show in the editor. Hidden tabs can still be accessed via keyboard shortcuts.'
    },
    resetTabsVisibility: {
        id: 'nb.editorSettings.resetTabsVisibility',
        defaultMessage: 'Reset to defaults'
    },
    customBlockShape: {
        id: 'nb.editorSettings.customBlockShape',
        defaultMessage: 'Customizable block shape'
    },
    customBlockShapeHelp: {
        id: 'nb.editorSettings.customBlockShapeHelp',
        defaultMessage: 'Adjust the padding, corner radius, notch height, and field height of blocks.'
    },
    paddingSize: {
        id: 'nb.editorSettings.paddingSize',
        defaultMessage: 'Padding size (50-200%):'
    },
    paddingSizeHelp: {
        id: 'nb.editorSettings.paddingSizeHelp',
        defaultMessage: 'Controls the overall size and spacing of blocks.'
    },
    cornerSize: {
        id: 'nb.editorSettings.cornerSize',
        defaultMessage: 'Corner size (0-300%):'
    },
    cornerSizeHelp: {
        id: 'nb.editorSettings.cornerSizeHelp',
        defaultMessage: 'Controls how rounded the corners of blocks are.'
    },
    maxCornerRadius: {
        id: 'nb.editorSettings.maxCornerRadius',
        defaultMessage: 'Max corner radius (1x-12x):'
    },
    maxCornerRadiusHelp: {
        id: 'nb.editorSettings.maxCornerRadiusHelp',
        defaultMessage: 'Sets an upper limit on the corner radius as a multiple of the base corner size, used by round output blocks.'
    },
    notchSize: {
        id: 'nb.editorSettings.notchSize',
        defaultMessage: 'Notch height (0-150%):'
    },
    notchSizeHelp: {
        id: 'nb.editorSettings.notchSizeHelp',
        defaultMessage: 'Controls how tall the notches and bumps that let blocks snap together are.'
    },
    fieldHeight: {
        id: 'nb.editorSettings.fieldHeight',
        defaultMessage: 'Field height (75-150%):'
    },
    fieldHeightHelp: {
        id: 'nb.editorSettings.fieldHeightHelp',
        defaultMessage: 'Controls the height of text inputs and dropdowns inside blocks, independent of overall padding.'
    },
    presets: {
        id: 'nb.editorSettings.blockShapePresets',
        defaultMessage: 'Presets'
    },
    overwriteWarning: {
        id: 'nb.editorSettings.overwriteWarning',
        defaultMessage: 'Are you sure you want to overwrite all editor settings? This is irreversible.'
    }
});

const editorTabs = [
    {index: 0, id: 'code', label: 'Code'},
    {index: 1, id: 'costumes', label: 'Costumes'},
    {index: 2, id: 'sounds', label: 'Sounds'},
    {index: 3, id: 'assets', label: 'Assets'},
    {index: 4, id: 'variables', label: 'Variables'}
];

const toolboxCategories = [
    {id: 'motion', label: 'Motion'},
    {id: 'looks', label: 'Looks'},
    {id: 'sound', label: 'Sound'},
    {id: 'assets', label: 'Assets'},
    {id: 'event', label: 'Events'},
    {id: 'control', label: 'Control'},
    {id: 'sensing', label: 'Sensing'},
    {id: 'operators', label: 'Operators'},
    {id: 'data', label: 'Variables'},
    {id: 'json', label: 'JSON'},
    {id: 'procedures', label: 'My Blocks'}
];

const BufferedInput = BufferedInputHOC(Input);

const hexToRgb = hex => {
    const h = hex.replace('#', '');
    return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16)
    };
};

const rgbToHex = ({r, g, b}) =>
    `#${[r, g, b]
        .map(v => Math.round(Math.max(0, Math.min(255, v)))
            .toString(16)
            .padStart(2, '0')
        )
        .join('')}`;

const mixTowardWhite = (hex, fraction) => {
    const {r, g, b} = hexToRgb(hex);
    return rgbToHex({
        r: r + ((255 - r) * fraction),
        g: g + ((255 - g) * fraction),
        b: b + ((255 - b) * fraction)
    });
};

const colorBrightness = hex => {
    const {r, g, b} = hexToRgb(hex);
    return ((299 * r) + (587 * g) + (114 * b)) / 1000;
};

const labelContrastDefault = 190;
const labelContrastShades = [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.75, 0.9];
const labelDarkColor = '#575E75';

const LearnMore = props => (
    <React.Fragment>
        {' '}
        <DocumentationLink {...props}>
            <FormattedMessage
                defaultMessage="Learn more."
                id="gui.alerts.cloudInfoLearnMore"
            />
        </DocumentationLink>
    </React.Fragment>
);

class UnwrappedSetting extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleClickHelp'
        ]);
        this.state = {
            helpVisible: false
        };
    }
    componentDidUpdate (prevProps) {
        if (this.props.active && !prevProps.active) {
            // eslint-disable-next-line react/no-did-update-set-state
            this.setState({
                helpVisible: true
            });
        }
    }
    handleClickHelp () {
        this.setState(prevState => ({
            helpVisible: !prevState.helpVisible
        }));
    }
    render () {
        return (
            <div
                className={classNames(styles.setting, {
                    [styles.active]: this.props.active
                })}
            >
                <div className={styles.label}>
                    {this.props.primary}
                    <button
                        className={styles.helpIcon}
                        onClick={this.handleClickHelp}
                        title={this.props.intl.formatMessage(messages.help)}
                    >
                        <img
                            src={helpIcon}
                            draggable={false}
                        />
                    </button>
                </div>
                {this.state.helpVisible && (
                    <div className={styles.detail}>
                        {this.props.help}
                        {this.props.slug && <LearnMore slug={this.props.slug} />}
                    </div>
                )}
                {this.props.secondary}
            </div>
        );
    }
}
UnwrappedSetting.propTypes = {
    intl: intlShape,
    active: PropTypes.bool,
    help: PropTypes.node,
    primary: PropTypes.node,
    secondary: PropTypes.node,
    slug: PropTypes.string
};
const Setting = injectIntl(UnwrappedSetting);

const BooleanSetting = ({value, onChange, label, ...props}) => (
    <Setting
        {...props}
        active={value}
        primary={
            <label className={styles.label}>
                <FancyCheckbox
                    className={styles.checkbox}
                    checked={value}
                    onChange={onChange}
                />
                {label}
            </label>
        }
    />
);
BooleanSetting.propTypes = {
    onChange: PropTypes.func.isRequired,
    value: PropTypes.bool.isRequired,
    label: PropTypes.node.isRequired
};

const SectionStateContext = React.createContext(null);

const Section = ({title, children}) => {
    const {topicId, expandedSections, setExpandedSections} = React.useContext(SectionStateContext);
    const stateKey = `${topicId}:${title.props.id}`;
    const expanded = expandedSections[stateKey] ?? true;
    const toggleExpanded = () => {
        setExpandedSections(previous => ({
            ...previous,
            [stateKey]: !(previous[stateKey] ?? true)
        }));
    };
    return (
        <div className={styles.section}>
            <div
                className={styles.sectionTitle}
                onClick={toggleExpanded}
            >
                <span>{title}</span>
                <button className={styles.sectionDropdownCaret}>
                    <img
                        className={classNames(styles.collapseArrow, {
                            [styles.collapseArrowExpanded]: expanded
                        })}
                        src={dropdownCaret}
                        draggable={false}
                    />
                </button>
                <div className={styles.sectionDivider} />
            </div>
            {expanded && (
                <div className={styles.sectionBody}>
                    {children}
                </div>
            )}
        </div>
    );
};
Section.propTypes = {
    title: PropTypes.node.isRequired,
    children: PropTypes.node
};

const CollapsibleSetting = ({label, help, children}) => {
    const [expanded, setExpanded] = useState(false);
    return (
        <Setting
            help={help}
            primary={
                <button
                    className={classNames(styles.label, styles.collapseButton)}
                    onClick={() => setExpanded(e => !e)}
                >
                    {label}
                    <img
                        className={classNames(styles.collapseArrow, {
                            [styles.collapseArrowExpanded]: expanded
                        })}
                        src={dropdownCaret}
                    />
                </button>
            }
            secondary={
                expanded && children
            }
        />
    );
};
CollapsibleSetting.propTypes = {
    label: PropTypes.node.isRequired,
    help: PropTypes.node,
    children: PropTypes.node
};

const LabelContrastPreview = ({baseColor, threshold}) => {
    const currentThreshold = typeof threshold === 'undefined' || threshold === null ? labelContrastDefault : threshold;
    return (
        <div className={styles.labelContrastPreview}>
            {labelContrastShades.map((fraction, index) => {
                const colour = mixTowardWhite(baseColor, fraction);
                const darkText = colorBrightness(colour) >= currentThreshold;
                return (
                    <div
                        key={index}
                        className={styles.labelContrastPreviewCircle}
                        style={{
                            backgroundColor: colour,
                            color: darkText ? labelDarkColor : '#ffffff'
                        }}
                    >
                        {'Aa'}
                    </div>
                );
            })}
        </div>
    );
};
LabelContrastPreview.propTypes = {
    baseColor: PropTypes.string.isRequired,
    threshold: PropTypes.number
};

const KeybindSetting = ({
    name,
    help,
    onSetPreference,
    preferences,
    shortcutId
}) => {
    return (
        <Box className={styles.keySetting}>
            <div>
                {name}
                {help && <>
                    <br />
                    <sub>
                        {help}
                    </sub>
                </>}
            </div>
            <KeyInput
                onChange={shortcut => onSetPreference(`keybind-${shortcutId}`, !shortcut.disabled ? shortcut.toJSON() : {disabled: true})}
                shortcut={preferences[`keybind-${shortcutId}`] ?? defaultKeybinds[shortcutId]}
                shortcutId={shortcutId}
            />
        </Box>
    );
}

const EditorSettingsModal = props => {
    const [selectedSectionIndex, setSelectedSectionIndex] = useState(props.activeTab ?? 0);
    const [expandedSections, setExpandedSections] = useState({});
    const [windchimeOptOut, setWindchimeOptOut] = useState(localStorage.getItem('tw:windchime_opt_out') === 'true');
    const [dirty, setDirty] = useState(false);
    const [blockColors, setBlockColors] = useState(loadBlockColors);

    const latestBlockColors = useRef(blockColors);
    latestBlockColors.current = blockColors;
    const pendingBlockColors = useRef(null);

    useEffect(() => {
        if (props.theme.blocks !== BLOCKS_CUSTOM) {
            setBlockColors({});
            saveBlockColors({});
            applyBlockColors({});
            pendingBlockColors.current = null;
        }
    }, [props.theme.blocks]);

    const commitBlockColors = next => {
        saveBlockColors(next);
        props.onChangeTheme(props.theme.set('blocks', BLOCKS_CUSTOM));
    };

    useEffect(() => () => {
        if (pendingBlockColors.current) {
            commitBlockColors(pendingBlockColors.current);
            pendingBlockColors.current = null;
        }
    }, []);

    const handleBlockColorPreview = (colorId, value) => {
        const next = {...latestBlockColors.current, [colorId]: value};
        setBlockColors(next);
        applyBlockColors(next);
        pendingBlockColors.current = next;
    };

    const handleBlockColorCommit = colorId => e => {
        const next = {...latestBlockColors.current, [colorId]: e.target.value};
        setBlockColors(next);
        pendingBlockColors.current = null;
        commitBlockColors(next);
    };

    const handleDeleteBlockColor = colorId => () => {
        const next = {...latestBlockColors.current};
        delete next[colorId];
        setBlockColors(next);
        applyBlockColors(next);
        pendingBlockColors.current = null;
        commitBlockColors(next);
    };

    const handleResetBlockColors = () => {
        setBlockColors({});
        saveBlockColors({});
        applyBlockColors({});
        const defaultBlocks = detectTheme().blocks === BLOCKS_CUSTOM ?
            'three' :
            detectTheme().blocks;
        props.onChangeTheme(props.theme.set('blocks', defaultBlocks));
    };

    const handleResetCategoriesVisibility = () => {
        props.onSetPreference('hidden-categories', []);
    };

    const hiddenCategories = props.preferences['hidden-categories'] || [];
    const hiddenTabs = props.preferences['hidden-tabs'] || [];

    const handleResetTabsVisibility = () => {
        props.onSetPreference('hidden-tabs', []);
    };

    const blockShape = getBlockShape(props.preferences);

    const handleSetBlockShape = (key, value) => {
        props.onSetPreference('block-shape', {
            ...blockShape,
            [key]: value
        });
    };

    const handleApplyBlockShapePreset = preset => {
        props.onSetPreference('block-shape', preset.values);
    };

    const sections = [
        {
            title: messages.general,
            content: <Box>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.personal"
                        defaultMessage="Personal"
                    />}
                >
                    {props.usernameInvalid && <p className={classNames(styles.helpText, styles.mustChange)}>
                        <FormattedMessage
                        // eslint-disable-next-line max-len
                            defaultMessage="Sorry, the cloud variable server thinks your username may be unsafe. Please change it to something else or {resetIt}."
                            id="nb.editorSettings.username.mustChange"
                            values={{
                                resetIt: (
                                    <a
                                        className={styles.resetLink}
                                        // eslint-disable-next-line react/jsx-no-bind
                                        onClick={() => props.onSetUsername(isScratchDesktop() ? 'player' : generateRandomUsername())}
                                    >
                                        <FormattedMessage
                                            defaultMessage="reset it (recommended)"
                                            description="link to reset username"
                                            id="nb.editorSettings.username.mustChange.resetIt"
                                        />
                                    </a>
                                )
                            }}
                        />
                    </p>}
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Username:"
                                    id="nb.editorSettings.username"
                                />
                                <BufferedInput
                                    value={props.username}
                                    // eslint-disable-next-line react/jsx-no-bind
                                    onSubmit={value => {
                                        props.onSetUsername(value);
                                    }}
                                    type="text"
                                    pattern="[a-zA-Z0-9_\-]*"
                                    maxLength="20"
                                    spellCheck="false"
                                />
                            </div>
                        )}
                        help={<>
                            <p>
                                <FormattedMessage
                                    id="nb.editorSettings.usernameHelp"
                                    defaultMessage="This value will be stored in your browser's storage. It may be logged when you interact with projects that contain cloud variables. It will also be used for Live Collaboration."
                                />
                            </p>
                            <p>
                                <FormattedMessage
                                    id="nb.editorSettings.usernameHelp2"
                                    defaultMessage="Values that do not correspond to a valid Scratch account will typically be rejected by the cloud variable server. We recommend leaving it as-is or changing it to your Scratch username."
                                />
                            </p>
                        </>}
                    />
                    <Box>
                        <BooleanSetting
                            value={!windchimeOptOut}
                            label={<FormattedMessage
                                id="nb.editorSettings.viewCounter"
                                defaultMessage="Allow counting my views"
                            />}
                            help={<>
                                <FormattedMessage
                                    id="nb.editorSettings.viewCounterHelp"
                                    defaultMessage="When you start a project that is loaded from Scratch, this may be logged so that a view counter can be incremented over time. Views are anonymous and can not be tied back to any user."
                                /> <a
                                    href="/privacy.html"
                                    target="_blank"
                                >
                                    <FormattedMessage
                                        id="nb.editorSettings.viewCounterPrivacyLink"
                                        defaultMessage="Privacy policy"
                                    />
                                </a>
                            </>}
                            // eslint-disable-next-line react/jsx-no-bind
                            onChange={e => {
                                localStorage.setItem('tw:windchime_opt_out', !e.target.checked);
                                setWindchimeOptOut(!e.target.checked);
                            }}
                        />
                    </Box>
                </Section>
            </Box>
        },
        {
            title: messages.security,
            content: <Box>
                <BooleanSetting
                    value={!!props.preferences['unrestrict-sandbox']}
                    label={<FormattedMessage
                        id="nb.editorSettings.unrestrictUnsandboxed"
                        defaultMessage="Allow all extensions to load unsandboxed"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.unrestrictUnsandboxedHelp"
                        // eslint-disable-next-line max-len
                        defaultMessage="Disables extension security prompts and runs all extensions without the sandbox, including extension imports, URL parameter extensions, and project-loaded extensions. This is dangerous and should only be enabled if you fully trust all loaded extensions."
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => props.onSetPreference('unrestrict-sandbox', e.target.checked)}
                />
            </Box>
        },
        {
            title: messages.addons,
            content: <AddonSettingsComponent
                // eslint-disable-next-line react/jsx-no-bind
                onDirty={d => setDirty(d)}
                onExportSettings={onExportSettings}
            />,
            escaped: true
        },
        {
            title: messages.display,
            content: <Box>
                <BooleanSetting
                    value={!!props.preferences['animate-backpack']}
                    label={<FormattedMessage
                        id="nb.editorSettings.animateBackpackExperimental"
                        defaultMessage="Animate backpack (experimental)"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.animateBackpackHelp"
                        defaultMessage="If checked, the backpack will transition smoothly between being open and closed. Does not work on Firefox or Safari."
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => props.onSetPreference('animate-backpack', e.target.checked)}
                />
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.theme"
                        defaultMessage="Theme"
                    />}
                >
                    <p>
                        <button
                            className={styles.button}
                            onClick={props.onOpenAccentManager}
                        >
                            <FormattedMessage
                                id="nb.editorSettings.openAccentManager"
                                defaultMessage="Open Accent Manager"
                            />
                        </button>
                    </p>
                    <BooleanSetting
                        value={props.theme.gui === GUI_DARK}
                        label={<FormattedMessage
                            id="nb.editorSettings.darkMode"
                            defaultMessage="Dark mode"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.darkModeHelp"
                            defaultMessage="Turns the website dark to make it easier on the eyes."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={() => props.onChangeTheme(props.theme.set('gui', props.theme.gui === GUI_DARK ? GUI_LIGHT : GUI_DARK))}
                    />
                    <Setting
                        help={<FormattedMessage
                            id="nb.editorSettings.labelContrastThresholdHelp"
                            defaultMessage="Sets how bright a block color must be before its text label switches to dark for readability. Lower values use dark text less often, higher values use dark text more often."
                        />}
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Label Contrast Threshold (0-255):"
                                    id="nb.editorSettings.labelContrastThreshold"
                                />
                                <BufferedInput
                                    value={String(props.preferences['label-contrast-threshold'] === (void 0) ? labelContrastDefault : props.preferences['label-contrast-threshold'])}
                                    onSubmit={value => {
                                        const num = Number(value);
                                        if (Number.isFinite(num) && num >= 0 && num <= 255) {
                                            props.onSetPreference('label-contrast-threshold', num);
                                        }
                                    }}
                                    type="number"
                                    min="0"
                                    max="255"
                                    spellCheck="false"
                                />
                            </div>
                        )}
                        secondary={(
                            <LabelContrastPreview
                                baseColor={blockColors.motion || BLOCK_COLOR_CATEGORIES[0].default}
                                threshold={props.preferences['label-contrast-threshold']}
                            />
                        )}
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.layout"
                        defaultMessage="Layout"
                    />}
                >
                    <BooleanSetting
                        value={!!props.preferences['compact-tabs']}
                        label={<FormattedMessage
                            id="nb.editorSettings.compactTabs"
                            defaultMessage="Compact tabs"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.compactTabsHelp"
                            defaultMessage="Removes the text from tabs, leaving just the icon."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => {
                            props.onSetPreference('compact-tabs', e.target.checked);
                        }}
                    />
                    <BooleanSetting
                        value={!!props.preferences['stage-left']}
                        label={<FormattedMessage
                            id="nb.editorSettings.stageLeft"
                            defaultMessage="Stage on left"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.stageLeftHelp"
                            defaultMessage="Swaps the stage and the block palette."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => {
                            props.onSetPreference('stage-left', e.target.checked);
                        }}
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.modals"
                        defaultMessage="Modals"
                    />}
                >
                    <BooleanSetting
                        value={props.preferences['legacy-modals']}
                        label={<FormattedMessage
                            id="nb.editorSettings.legacyModals"
                            defaultMessage="Legacy modal style"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.legacyModalsHelp"
                            defaultMessage="Uses TurboWarp's modal style instead of the modern style."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={() => props.onSetPreference('legacy-modals', !props.preferences['legacy-modals'])}
                    />
                    <BooleanSetting
                        value={props.preferences['modal-open-animation']}
                        label={<FormattedMessage
                            id="nb.editorSettings.modalOpenAnimation"
                            defaultMessage="Modal opening animation"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.modalOpenAnimationHelp"
                            defaultMessage="Makes modals fade into view instead of being a sharp cut."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={() => props.onSetPreference('modal-open-animation', !props.preferences['modal-open-animation'])}
                    />
                    <BooleanSetting
                        value={props.preferences['full-screen-catalog-modals']}
                        label={<FormattedMessage
                            id="nb.editorSettings.fullScreenCatalogModals"
                            defaultMessage="Full screen catalog modals"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.fullScreenCatalogModalsHelp"
                            defaultMessage="Makes modals like the extension catalog full screen."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={() => props.onSetPreference('full-screen-catalog-modals', !props.preferences['full-screen-catalog-modals'])}
                    />
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Modal overlay blur:"
                                    id="nb.editorSettings.modalOverlayBlur"
                                />
                                <BufferedInput
                                    value={String(props.preferences['modal-overlay-blur'] ?? 0)}
                                    // eslint-disable-next-line react/jsx-no-bind
                                    onSubmit={value => {
                                        const num = Number(value);
                                        if (Number.isFinite(num)) {
                                            props.onSetPreference('modal-overlay-blur', Math.min(Math.max(0, num), 15));
                                        }
                                    }}
                                    type="number"
                                    min="0"
                                    max="15"
                                    spellCheck="false"
                                />
                            </div>
                        )}
                        help={
                            <FormattedMessage
                                id="nb.editorSettings.modalOverlayBlurHelp"
                                defaultMessage="The intensity, in pixels, of the blur effect on the UI behind modals."
                            />
                        }
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.dangerZone"
                        defaultMessage="Danger Zone"
                    />}
                >
                    <BooleanSetting
                        value={!!props.preferences['hide-backpack']}
                        label={<FormattedMessage
                            id="nb.editorSettings.hideBackpack"
                            defaultMessage="Hide backpack"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.hideBackpackHelp"
                            defaultMessage="Removes the backpack from the bottom of the screen."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => {
                            props.onSetPreference('hide-backpack', e.target.checked);
                            // resizes block palette and stuff
                            requestAnimationFrame(() => dispatchEvent(new Event('resize')));
                        }}
                    />
                    <BooleanSetting
                        value={!!props.preferences['hide-pause']}
                        label={<FormattedMessage
                            id="nb.editorSettings.hidePause"
                            defaultMessage="Hide pause button"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.hidePauseHelp"
                            defaultMessage="Removes the pause button from the project controls."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('hide-pause', e.target.checked)}
                    />
                    <BooleanSetting
                        value={!!props.preferences['hide-feedback']}
                        label={<FormattedMessage
                            id="nb.editorSettings.hideFeedback"
                            defaultMessage="Hide feedback button"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.hideFeedbackHelp"
                            defaultMessage="Removes the feedback button from the top of the screen."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('hide-feedback', e.target.checked)}
                    />
                    <CollapsibleSetting
                        label={<FormattedMessage
                            id="nb.editorSettings.visibleTabs"
                            defaultMessage="Visible tabs"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.visibleTabsHelp"
                            defaultMessage="Choose which tabs to show in the editor. Hidden tabs can still be accessed via keyboard shortcuts."
                        />}
                    >
                        <div><div className={styles.categoryGrid}>
                            {editorTabs.map(tab => {
                                const isHidden = hiddenTabs.includes(tab.index);
                                const visibleCount = editorTabs.filter(t =>
                                    !hiddenTabs.includes(t.index)
                                ).length;

                                return (
                                    <label
                                        key={tab.index}
                                        className={styles.label}
                                    >
                                        <FancyCheckbox
                                            className={styles.checkbox}
                                            checked={!isHidden}
                                            disabled={!isHidden && visibleCount < 3}
                                            // eslint-disable-next-line react/jsx-no-bind
                                            onChange={() => {
                                                const next = hiddenTabs.includes(tab.index) ?
                                                    hiddenTabs.filter(i => i !== tab.index) :
                                                    [...hiddenTabs, tab.index];
                                                props.onSetPreference('hidden-tabs', next);
                                            }}
                                        />
                                        {tab.label}
                                    </label>
                                );
                            })}
                        </div>
                        <button
                            className={styles.button}
                            onClick={handleResetTabsVisibility}
                            style={{marginTop: '8px'}}
                        >
                            <FormattedMessage
                                id="nb.editorSettings.resetTabsVisibility"
                                defaultMessage="Reset to defaults"
                            />
                        </button>
                        </div>
                    </CollapsibleSetting>
                </Section>
            </Box>
        },
        {
            title: messages.code,
            content: <Box>
                <BooleanSetting
                    value={!!props.preferences['enable-debugger']}
                    label={<FormattedMessage
                        id="nb.editorSettings.enableDebugger"
                        defaultMessage="Enable debugger"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.enableDebuggerHelp"
                        defaultMessage="Enables a debugger panel and extension that allows you to inspect logs and monitor performance. The debugger contains the most functionality with the compiler disabled."
                    />}
                    onChange={e => {
                        props.onSetPreference('enable-debugger', e.target.checked);
                        // Load debugger extension if it's enabled and not already loaded
                        if (
                            e.target.checked &&
                            !props.vm.extensionManager.isExtensionLoaded('debugger')
                        ) {
                            props.vm.extensionManager.loadExtensionIdSync('debugger');
                        }
                    }}
                />
                <BooleanSetting
                    value={!!props.preferences['disable-compiler']}
                    label={<FormattedMessage
                        id="nb.editorSettings.disableCompiler"
                        defaultMessage="Always disable compiler"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.disableCompilerHelp"
                        defaultMessage="Disables the {APP_NAME} compiler by default. It can still be manually enabled per-project through Edit > Advanced Settings."
                        values={{
                            APP_NAME
                        }}
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => props.onSetPreference('disable-compiler', e.target.checked)}
                />
                <BooleanSetting
                    value={!!props.preferences['find-all-blocks']}
                    label={<FormattedMessage
                        id="nb.editorSettings.findAllBlocks"
                        defaultMessage="Search bar finds all blocks"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.findAllBlocksHelp"
                        defaultMessage="Makes the search bar look for every block in the workspace rather than just hats and data blocks."
                    />}
                    onChange={e => props.onSetPreference('find-all-blocks', e.target.checked)}
                />
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.toolbox"
                        defaultMessage="Toolbox"
                    />}
                >
                    <BooleanSetting
                        value={!!props.preferences['hide-nb-blocks']}
                        label={<FormattedMessage
                            id="nb.editorSettings.vanillaPalette"
                            defaultMessage="Vanilla palette"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.vanillaPaletteHelp"
                            defaultMessage="Hides NitroBolt-exclusive blocks and hides the JSON and assets categories."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('hide-nb-blocks', e.target.checked)}
                    />
                    <CollapsibleSetting
                        label={<FormattedMessage
                            id="nb.editorSettings.hiddenCategories"
                            defaultMessage="Visible categories"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.hiddenCategoriesHelp"
                            defaultMessage="Choose which default categories to show or hide in the block toolbox."
                        />}
                    >
                        <div><div className={styles.categoryGrid}>
                            {toolboxCategories.map(category => {
                                const isNB = category.id === 'json' || category.id === 'assets';
                                const hideNB = !!props.preferences['hide-nb-blocks'] && isNB;
                                const isVisible = !hideNB && !hiddenCategories.includes(category.id);
                                const visibleCount = toolboxCategories.filter(c =>
                                    !(!!props.preferences['hide-nb-blocks'] && (c.id === 'json' || c.id === 'assets')) &&
                                !hiddenCategories.includes(c.id)
                                ).length;

                                return (
                                    <label
                                        key={category.id}
                                        className={styles.label}
                                    >
                                        <FancyCheckbox
                                            className={styles.checkbox}
                                            checked={isVisible}
                                            disabled={hideNB || (isVisible && visibleCount === 1)}
                                            onChange={() => {
                                                const next = hiddenCategories.includes(category.id) ?
                                                    hiddenCategories.filter(id => id !== category.id) :
                                                    [...hiddenCategories, category.id];
                                                props.onSetPreference('hidden-categories', next);
                                            }}
                                        />
                                        {category.label}
                                    </label>
                                );
                            })}
                        </div>
                        <button
                            className={styles.button}
                            onClick={handleResetCategoriesVisibility}
                            style={{marginTop: '8px'}}
                        >
                            <FormattedMessage
                                id="nb.editorSettings.resetCategoriesVisibility"
                                defaultMessage="Reset to defaults"
                            />
                        </button>
                        </div>
                    </CollapsibleSetting>
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Toolbox backdrop blur:"
                                    id="nb.editorSettings.blockFlyoutBlur"
                                />
                                <BufferedInput
                                    value={String(props.preferences['block-flyout-blur'] ?? 0)}
                                    // eslint-disable-next-line react/jsx-no-bind
                                    onSubmit={value => {
                                        const num = Number(value);
                                        if (Number.isFinite(num)) {
                                            props.onSetPreference('block-flyout-blur', Math.min(Math.max(0, num), 15));
                                        }
                                    }}
                                    type="number"
                                    min="0"
                                    max="15"
                                    spellCheck="false"
                                />
                            </div>
                        )}
                        help={
                            <FormattedMessage
                                id="nb.editorSettings.blockFlyoutBlurHelp"
                                defaultMessage="The intensity, in pixels, of the blur effect behind the toolbox."
                            />
                        }
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.blocks"
                        defaultMessage="Blocks"
                    />}
                >
                    <BooleanSetting
                        value={!!props.preferences['extendable-arrows-left']}
                        label={<FormattedMessage
                            id="nb.editorSettings.extendableArrowsLeft"
                            defaultMessage="Extendable arrows on left"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.extendableArrowsLeftHelp"
                            defaultMessage="Moves the arrows of expandable blocks from the right side to the left side."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('extendable-arrows-left', e.target.checked)}
                    />
                    <BooleanSetting
                        value={!!props.preferences['hide-extendable-arrow-separator']}
                        label={<FormattedMessage
                            id="nb.editorSettings.hideExtendableArrowSeparator"
                            defaultMessage="Hide extendable middle line"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.hideExtendableArrowSeparatorHelp"
                            defaultMessage="Hides the middle line between arrows on extendables that accept arrays."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('hide-extendable-arrow-separator', e.target.checked)}
                    />
                    <BooleanSetting
                        value={!!props.preferences['disable-inspect-block']}
                        label={<FormattedMessage
                            id="nb.editorSettings.disableInspectBlock"
                            defaultMessage="Disable block inspector"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.disableInspectBlockHelp"
                            defaultMessage="Removes the Inspect Block item from the right-click context menu on blocks."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('disable-inspect-block', e.target.checked)}
                    />
                    <CollapsibleSetting
                        label={<FormattedMessage
                            id="nb.editorSettings.blockColors"
                            defaultMessage="Block colors"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.blockColorsHelp"
                            defaultMessage="Customize the primary color of each block category."
                        />}
                    >
                        <div>
                            <div className={styles.categoryGrid}>
                                {BLOCK_COLOR_CATEGORIES.map(cat => {
                                    const value = blockColors[cat.colorId] || cat.default;
                                    return (
                                        <div
                                            key={cat.colorId}
                                            className={classNames(styles.label, styles.categoryColorLabel)}
                                        >
                                            <FancyColorPicker
                                                value={value}
                                                onChange={v => handleBlockColorPreview(cat.colorId, v)}
                                                onCommit={handleBlockColorCommit(cat.colorId)}
                                                className={styles.colorInput}
                                                showIcon={false}
                                                size={'1.8rem'}
                                            />
                                            <span>{cat.label}</span>
                                            <DeleteButton
                                                onClick={handleDeleteBlockColor(cat.colorId)}
                                                className={styles.deleteButton}
                                                useUndoIcon
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                            <button
                                className={styles.button}
                                onClick={handleResetBlockColors}
                                style={{marginTop: '8px'}}
                            >
                                <FormattedMessage
                                    id="nb.editorSettings.resetBlockColors"
                                    defaultMessage="Reset to defaults"
                                />
                            </button>
                        </div>
                    </CollapsibleSetting>
                    <CollapsibleSetting
                        label={<FormattedMessage
                            id="nb.editorSettings.customBlockShape"
                            defaultMessage="Customizable block shape"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.customBlockShapeHelp"
                            defaultMessage="Adjust the padding, corner radius, notch height, and field height of blocks."
                        />}
                    >
                        <div>
                            <div>
                                <Setting
                                    help={<FormattedMessage
                                        id="nb.editorSettings.paddingSizeHelp"
                                        defaultMessage="Controls the overall size and spacing of blocks."
                                    />}
                                    primary={(
                                        <div className={classNames(styles.label, styles.customStageSize)}>
                                            <FormattedMessage
                                                defaultMessage="Padding size (50-200%):"
                                                id="nb.editorSettings.paddingSize"
                                            />
                                            <BufferedInput
                                                value={String(blockShape.paddingSize)}
                                                onSubmit={value => {
                                                    const num = Number(value);
                                                    if (Number.isFinite(num) && num >= 50 && num <= 200) {
                                                        handleSetBlockShape('paddingSize', num);
                                                    }
                                                }}
                                                type="number"
                                                min="50"
                                                max="200"
                                                spellCheck="false"
                                            />
                                        </div>
                                    )}
                                />
                                <Setting
                                    help={<FormattedMessage
                                        id="nb.editorSettings.cornerSizeHelp"
                                        defaultMessage="Controls how rounded the corners of blocks are."
                                    />}
                                    primary={(
                                        <div className={classNames(styles.label, styles.customStageSize)}>
                                            <FormattedMessage
                                                defaultMessage="Corner size (0-300%):"
                                                id="nb.editorSettings.cornerSize"
                                            />
                                            <BufferedInput
                                                value={String(blockShape.cornerSize)}
                                                onSubmit={value => {
                                                    const num = Number(value);
                                                    if (Number.isFinite(num) && num >= 0 && num <= 300) {
                                                        handleSetBlockShape('cornerSize', num);
                                                    }
                                                }}
                                                type="number"
                                                min="0"
                                                max="300"
                                                spellCheck="false"
                                            />
                                        </div>
                                    )}
                                />
                                <Setting
                                    help={<FormattedMessage
                                        id="nb.editorSettings.maxCornerRadiusHelp"
                                        defaultMessage="Sets an upper limit on the corner radius as a multiple of the base corner size, used by round output blocks."
                                    />}
                                    primary={(
                                        <div className={classNames(styles.label, styles.customStageSize)}>
                                            <FormattedMessage
                                                defaultMessage="Max corner radius (1x-12x):"
                                                id="nb.editorSettings.maxCornerRadius"
                                            />
                                            <BufferedInput
                                                value={String(blockShape.maxCornerRadius)}
                                                onSubmit={value => {
                                                    const num = Number(value);
                                                    if (Number.isFinite(num) && num >= 1 && num <= 12) {
                                                        handleSetBlockShape('maxCornerRadius', num);
                                                    }
                                                }}
                                                type="number"
                                                min="1"
                                                max="12"
                                                spellCheck="false"
                                            />
                                        </div>
                                    )}
                                />
                                <Setting
                                    help={<FormattedMessage
                                        id="nb.editorSettings.notchSizeHelp"
                                        defaultMessage="Controls how tall the notches and bumps that let blocks snap together are."
                                    />}
                                    primary={(
                                        <div className={classNames(styles.label, styles.customStageSize)}>
                                            <FormattedMessage
                                                defaultMessage="Notch height (0-150%):"
                                                id="nb.editorSettings.notchSize"
                                            />
                                            <BufferedInput
                                                value={String(blockShape.notchSize)}
                                                onSubmit={value => {
                                                    const num = Number(value);
                                                    if (Number.isFinite(num) && num >= 0 && num <= 150) {
                                                        handleSetBlockShape('notchSize', num);
                                                    }
                                                }}
                                                type="number"
                                                min="0"
                                                max="150"
                                                spellCheck="false"
                                            />
                                        </div>
                                    )}
                                />
                                <Setting
                                    help={<FormattedMessage
                                        id="nb.editorSettings.fieldHeightHelp"
                                        defaultMessage="Controls the height of text inputs and dropdowns inside blocks, independent of overall padding."
                                    />}
                                    primary={(
                                        <div className={classNames(styles.label, styles.customStageSize)}>
                                            <FormattedMessage
                                                defaultMessage="Field height (75-150%):"
                                                id="nb.editorSettings.fieldHeight"
                                            />
                                            <BufferedInput
                                                value={String(blockShape.fieldHeight)}
                                                onSubmit={value => {
                                                    const num = Number(value);
                                                    if (Number.isFinite(num) && num >= 75 && num <= 150) {
                                                        handleSetBlockShape('fieldHeight', num);
                                                    }
                                                }}
                                                type="number"
                                                min="75"
                                                max="150"
                                                spellCheck="false"
                                            />
                                        </div>
                                    )}
                                />
                            </div>
                            <p className={styles.info}>
                                <FormattedMessage
                                    id="nb.editorSettings.presets"
                                    defaultMessage="Presets"
                                />
                            </p>
                            <div className={styles.presetRow}>
                                {BLOCK_SHAPE_PRESETS.map(preset => (
                                    <button
                                        key={preset.id}
                                        className={styles.button}
                                        onClick={() => handleApplyBlockShapePreset(preset)}
                                        title={preset.description}
                                    >
                                        {preset.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </CollapsibleSetting>
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.blockSelection"
                        defaultMessage="Block selection"
                    />}
                >
                    <BooleanSetting
                        value={!!props.preferences['deselect-block-selection-after-action']}
                        label={<FormattedMessage
                            id="nb.editorSettings.deselectBlockSelectionAfterAction"
                            defaultMessage="Deselect multi-selection after actions"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.deselectBlockSelectionAfterActionHelp"
                            defaultMessage="Clears selected blocks after you act on them. When disabled, selections remain until you click elsewhere."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('deselect-block-selection-after-action', e.target.checked)}
                    />
                    <BooleanSetting
                        value={!!props.preferences['swap-multi-select-modifiers']}
                        label={<FormattedMessage
                            id="nb.editorSettings.swapMultiSelectModifiers"
                            defaultMessage="Swap multi-selection controls"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.swapMultiSelectModifiersHelp"
                            defaultMessage="Uses Ctrl for selecting whole scripts and Shift for selecting individual blocks."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('swap-multi-select-modifiers', e.target.checked)}
                    />
                    <BooleanSetting
                        value={!!props.preferences['inward-selection']}
                        label={<FormattedMessage
                            id="nb.editorSettings.inwardSelection"
                            defaultMessage="Inward block selection"
                        />}
                        help={<FormattedMessage
                            id="nb.editorSettings.inwardSelectionHelp"
                            defaultMessage="Requires blocks or scripts to be fully enclosed by the selection box. When disabled, touching them is enough."
                        />}
                        // eslint-disable-next-line react/jsx-no-bind
                        onChange={e => props.onSetPreference('inward-selection', e.target.checked)}
                    />
                </Section>
            </Box>
        },
        {
            title: messages.paint,
            content: <Box>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Nudge multiplier:"
                                id="nb.editorSettings.nudgeMultiplier"
                            />
                            <BufferedInput
                                value={String(props.preferences['paint-nudge-multiplier'] ?? 15)}
                                // eslint-disable-next-line react/jsx-no-bind
                                onSubmit={value => {
                                    const num = Number(value);
                                    if (Number.isFinite(num) && num > 0) {
                                        props.onSetPreference('paint-nudge-multiplier', num);
                                    }
                                }}
                                type="number"
                                min="1"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={
                        <FormattedMessage
                            id="nb.editorSettings.nudgeMultiplierHelp"
                            defaultMessage="How far selected objects move when pressing Shift+Arrow keys in the paint editor."
                        />
                    }
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Canvas size multiplier:"
                                id="nb.editorSettings.canvasSizeMultiplier"
                            />
                            <BufferedInput
                                value={String(props.preferences['paint-canvas-size-multiplier'] ?? 2)}
                                // eslint-disable-next-line react/jsx-no-bind
                                onSubmit={value => {
                                    const num = Number(value);
                                    if (Number.isFinite(num) && num >= 1 && num <= 10) {
                                        props.onSetPreference('paint-canvas-size-multiplier', num);
                                    }
                                }}
                                type="number"
                                min="1"
                                max="10"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={
                        <FormattedMessage
                            id="nb.editorSettings.canvasSizeMultiplierHelp"
                            defaultMessage="How large the canvas is in the paint editor relative to the stage."
                        />
                    }
                />
                <BooleanSetting
                    value={!!props.preferences['paint-pixel-upload-size']}
                    label={<FormattedMessage
                        id="nb.editorSettings.pixelUploadSize"
                        defaultMessage="Bitmap file upload doubling"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.pixelUploadSizeHelp"
                        defaultMessage="Toggle whether Bitmap file uploads in the paint editor are doubled or not, and change how it displays their sizes."
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => {
                        props.onSetPreference('paint-pixel-upload-size', e.target.checked);
                    }}
                />
                <BooleanSetting
                    value={!!props.preferences['paint-no-swap-button']}
                    label={<FormattedMessage
                        id="nb.editorSettings.noSwapButton"
                        defaultMessage="Hide swap button"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.noSwapButtonHelp"
                        defaultMessage="Hides the fill and outline swap button."
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => {
                        props.onSetPreference('paint-no-swap-button', e.target.checked);
                    }}
                />
                <BooleanSetting
                    value={!!props.preferences['paint-no-cut-button']}
                    label={<FormattedMessage
                        id="nb.editorSettings.noCutButton"
                        defaultMessage="Hide cut button"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.noCutButtonHelp"
                        defaultMessage="Hides the cut to clipboard button."
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => {
                        props.onSetPreference('paint-no-cut-button', e.target.checked);
                    }}
                />
            </Box>
        },
        {
            title: messages.sound,
            content: <Box>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Encoding bit rate (kbps):"
                                id="nb.editorSettings.encodingBitRate"
                            />
                            <BufferedInput
                                value={props.preferences['encoding-bit-rate'] ?? 128}
                                // eslint-disable-next-line react/jsx-no-bind
                                onSubmit={value => {
                                    props.onSetPreference('encoding-bit-rate', Math.max(1, Math.min(value, 320)));
                                }}
                                type="number"
                                min="1"
                                max="320"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.editorSettings.encodingBitRateHelp"
                        defaultMessage="Defines the bit rate for sounds encoded in NitroBolt."
                    />}
                />
                <BooleanSetting
                    value={props.preferences['waveform-render-type'] === 'sharp'}
                    label={<FormattedMessage
                        id="nb.editorSettings.waveformRenderType"
                        defaultMessage="Sharp waveforms"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.waveformRenderTypeHelp"
                        defaultMessage="Choose between sharp edges on sound waveforms or soft edges like in Scratch. Sharp edges can offer more detail on large sounds."
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => {
                        props.onSetPreference('waveform-render-type', e.target.checked ? 'sharp' : 'soft');
                    }}
                />
                <BooleanSetting
                    value={props.preferences['waveform-color'] === 'volume'}
                    label={<FormattedMessage
                        id="nb.editorSettings.waveformColor"
                        defaultMessage="Waveform volume gradient"
                    />}
                    help={<FormattedMessage
                        id="nb.editorSettings.waveformColorHelp"
                        defaultMessage="If checked, waveforms will display a volume gradient where green is quieter and red is louder."
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => {
                        props.onSetPreference('waveform-color', e.target.checked ? 'volume' : null);
                    }}
                />
            </Box>
        },
        ...(isScratchDesktop() ? [{
            title: messages.versionControl,
            content: <Box>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Default branch name:"
                                id="nb.editorSettings.versionControl.defaultBranch"
                            />
                            <BufferedInput
                                value={props.preferences['git-default-branch'] || 'master'}
                                // eslint-disable-next-line react/jsx-no-bind
                                onSubmit={value => {
                                    props.onSetPreference('git-default-branch', value.trim() || 'master');
                                }}
                                type="text"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="The initial branch name used when creating a new Git repository. Existing repositories are not affected."
                        id="nb.editorSettings.versionControl.defaultBranchHelp"
                    />}
                />
                <BooleanSetting
                    value={!!props.preferences['git-fill-previous-commit-message']}
                    label={<FormattedMessage
                        defaultMessage="Fill in the previous commit message"
                        id="nb.editorSettings.versionControl.fillPreviousCommitMessage"
                    />}
                    help={<FormattedMessage
                        defaultMessage="When the commit message is empty, opening the commit actions menu fills it with the previous commit message."
                        id="nb.editorSettings.versionControl.fillPreviousCommitMessageHelp"
                    />}
                    // eslint-disable-next-line react/jsx-no-bind
                    onChange={e => {
                        props.onSetPreference('git-fill-previous-commit-message', e.target.checked);
                    }}
                />
            </Box>
        }] : []),
        {
            title: messages.keymap,
            content: <Box>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.popups"
                        defaultMessage="Popups"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open backpack"
                            id="nb.editorSettings.keymap.openBackpack"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-backpack"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open debugger"
                            id="nb.editorSettings.keymap.openDebugger"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-debugger"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open editor settings"
                            id="nb.editorSettings.keymap.openEditorSettings"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-editor-settings"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open extension catalog"
                            id="nb.editorSettings.keymap.openExtensions"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-extensions"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open extension manager"
                            id="nb.editorSettings.keymap.openExtensionManager"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-extension-manager"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open source control"
                            id="nb.editorSettings.keymap.openSourceControl"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-source-control"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open project settings"
                            id="nb.editorSettings.keymap.openProjectSettings"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-project-settings"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open command bar"
                            id="nb.editorSettings.keymap.openCommandBar"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-command-bar"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Peek at workspace"
                            id="nb.editorSettings.keymap.peekAtWorkspace"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="peek-at-workspace"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.file"
                        defaultMessage="File"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="New project"
                            id="nb.editorSettings.keymap.newProject"
                        />}
                        help={notScratchDesktop() && <FormattedMessage
                            defaultMessage="For security reasons, Ctrl+N cannot be used in browsers."
                            id="nb.editorSettings.keymap.newProjectHelp"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="new-project"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="New window"
                            id="nb.editorSettings.keymap.newWindow"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="new-window"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open project"
                            id="nb.editorSettings.keymap.openProject"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-project"
                    />
                    {isScratchDesktop() && <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Open Git project"
                            id="nb.editorSettings.keymap.openGitProject"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="open-git-project"
                    />}
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Save project"
                            id="nb.editorSettings.keymap.save"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="save"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Package project"
                            id="nb.editorSettings.keymap.packageProject"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="package-project"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.projectControls"
                        defaultMessage="Project Controls"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Start project"
                            id="nb.editorSettings.keymap.startProject"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="start-project"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Pause project"
                            id="nb.editorSettings.keymap.pauseProject"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="pause-project"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Step through project"
                            id="nb.editorSettings.keymap.stepProject"
                        />}
                        help={<FormattedMessage
                            defaultMessage="Only available with the compiler disabled."
                            id="nb.editorSettings.keymap.stepProjectHelp"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="step-project"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Stop project"
                            id="nb.editorSettings.keymap.stopProject"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="stop-project"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Toggle project full screen"
                            id="nb.editorSettings.keymap.projectFullScreen"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="project-full-screen"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.sprites"
                        defaultMessage="Sprites"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Change sprite name"
                            id="nb.editorSettings.keymap.changeSpriteName"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="change-sprite-name"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Toggle sprite visibility"
                            id="nb.editorSettings.keymap.spriteVisibility"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="toggle-sprite-visibility"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.spritePane"
                        defaultMessage="Sprite Pane"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Toggle stage and sprite pane visibility"
                            id="nb.editorSettings.keymap.stageAndSpritePaneVisibility"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="hide-stage"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.utils"
                        defaultMessage="Utilities"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Undo"
                            id="nb.editorSettings.keymap.undo"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="undo"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Redo"
                            id="nb.editorSettings.keymap.redo"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="redo"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.tabs"
                        defaultMessage="Tabs"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Code tab"
                            id="nb.editorSettings.keymap.codeTab"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="tab-code"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Costumes tab"
                            id="nb.editorSettings.keymap.costumesTab"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="tab-costumes"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Sounds tab"
                            id="nb.editorSettings.keymap.soundsTab"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="tab-sounds"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Assets tab"
                            id="nb.editorSettings.keymap.assetsTab"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="tab-assets"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Variables tab"
                            id="nb.editorSettings.keymap.variablesTab"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="tab-variables"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.blockEditor"
                        defaultMessage="Block Editor"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Create comment"
                            id="nb.editorSettings.keymap.createComment"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="create-comment"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Create group"
                            id="nb.editorSettings.keymap.createGroup"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="create-group"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Zoom in"
                            id="nb.editorSettings.keymap.blockZoomIn"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="block-zoom-in"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Zoom out"
                            id="nb.editorSettings.keymap.blockZoomOut"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="block-zoom-out"
                    />
                </Section>
                <Section
                    title={<FormattedMessage
                        id="nb.editorSettings.keymap.costumeEditor"
                        defaultMessage="Paint"
                    />}
                >
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Select"
                            id="nb.editorSettings.keymap.paintSelect"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-select"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Reshape"
                            id="nb.editorSettings.keymap.paintReshape"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-reshape"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Brush"
                            id="nb.editorSettings.keymap.paintBrush"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-brush"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Pen"
                            id="nb.editorSettings.keymap.paintPen"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-pen"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Eraser"
                            id="nb.editorSettings.keymap.paintEraser"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-eraser"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Fill"
                            id="nb.editorSettings.keymap.paintFill"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-fill"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Text"
                            id="nb.editorSettings.keymap.paintText"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-text"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Line"
                            id="nb.editorSettings.keymap.paintLine"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-line"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Oval"
                            id="nb.editorSettings.keymap.paintOval"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-oval"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Effect"
                            id="nb.editorSettings.keymap.paintEffect"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-effect"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Polygon/Rect"
                            id="nb.editorSettings.keymap.paintPolygon"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-polygon"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Group"
                            id="nb.editorSettings.keymap.paintGroup"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-group"
                    />
                    <KeybindSetting
                        name={<FormattedMessage
                            defaultMessage="Ungroup"
                            id="nb.editorSettings.keymap.paintUngroup"
                        />}
                        onSetPreference={props.onSetPreference}
                        preferences={props.preferences}
                        shortcutId="paint-ungroup"
                    />
                </Section>
            </Box>
        }
    ];

    return (
        <Modal
            className={styles.modalContent}
            onRequestClose={props.onClose}
            contentLabel={props.intl.formatMessage(messages.title)}
            id="editorSettingsModal"
        >
            <Box className={styles.body}>
                <div className={styles.topicList}>
                    <div className={styles.navigation}>
                        {sections.map((section, index) => (
                            <div
                                key={index}
                                className={classNames(styles.topicItem, {
                                    [styles.active]: selectedSectionIndex === index
                                })}
                                // eslint-disable-next-line react/jsx-no-bind
                                onClick={() => setSelectedSectionIndex(index)}
                            >
                                {section.icon &&
                                    <img
                                        src={section.icon}
                                        width="20"
                                        height="20"
                                    />
                                }
                                <FormattedMessage
                                    {...section.title}
                                />
                            </div>
                        ))}
                    </div>
                    <div className={styles.exportButtonContainer}>
                        <button
                            className={styles.exportButton}
                            onClick={() => {
                                const blob = new Blob([JSON.stringify(props.preferences)], { type: 'text/plain' });
                                const url = URL.createObjectURL(blob);

                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'nb-prefs.json';
                                a.click();

                                URL.revokeObjectURL(url);
                            }}
                        >
                            <FormattedMessage
                                id="nb.editorSettings.export"
                                defaultMessage="Export"
                            />
                        </button>
                        <button
                            className={styles.exportButton}
                            onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'file';
                                input.accept = '.json';
                                const listener = async () => {
                                    if (confirm(props.intl.formatMessage(messages.overwriteWarning))) {
                                        props.onSetPreferences(JSON.parse(await input.files[0].text()));
                                    }
                                    input.removeEventListener('input', listener);
                                }
                                input.addEventListener('input', listener);
                                input.click();
                            }}
                        >
                            <FormattedMessage
                                id="nb.editorSettings.import"
                                defaultMessage="Import"
                            />
                        </button>
                    </div>
                    {dirty && (
                        <button
                            className={classNames(styles.button, styles.dirtyButton)}
                            // eslint-disable-next-line react/jsx-handler-names
                            onClick={() => location.reload()}
                        >
                            <FormattedMessage
                                id="nb.editorSettings.dirty"
                                defaultMessage="Refresh to apply settings"
                            />
                        </button>
                    )}
                </div>
                <SectionStateContext.Provider value={{
                    topicId: sections[selectedSectionIndex].title.id,
                    expandedSections,
                    setExpandedSections
                }}>
                    {sections[selectedSectionIndex].escaped ?
                        <div
                            key={sections[selectedSectionIndex].title.id}
                            className={classNames(
                                styles.content,
                                styles.escaped
                            )}
                        >
                            {sections[selectedSectionIndex].content}
                        </div> :
                        <div
                            key={sections[selectedSectionIndex].title.id}
                            className={styles.content}
                        >
                            <h1><FormattedMessage {...sections[selectedSectionIndex].title} /></h1>
                            {sections[selectedSectionIndex].content}
                        </div>
                    }
                </SectionStateContext.Provider>
            </Box>
        </Modal>
    );
};

EditorSettingsModal.propTypes = {
    intl: intlShape,
    // eslint-disable-next-line react/no-unused-prop-types
    isRtl: PropTypes.bool,
    onClose: PropTypes.func.isRequired,
    onChangeTheme: PropTypes.func,
    onOpenAccentManager: PropTypes.func.isRequired,
    onSetUsername: PropTypes.func,
    preferences: PropTypes.object.isRequired,
    onSetPreference: PropTypes.func.isRequired,
    vm: PropTypes.object,
    theme: PropTypes.instanceOf(Theme),
    username: PropTypes.string,
    usernameInvalid: PropTypes.bool,
    activeTab: PropTypes.number
};

EditorSettingsModal.defaultProps = {
    hiddenCategories: []
};

const mapStateToProps = state => ({
    theme: state.scratchGui.theme.theme,
    username: state.scratchGui.tw.username,
    usernameInvalid: state.scratchGui.tw.usernameInvalid,
    activeTab: state.scratchGui.modals.editorSettingsModalTab,
    preferences: state.scratchGui.preferences,
    vm: state.scratchGui.vm
});

const mapDispatchToProps = dispatch => ({
    onSetPreference: (key, value) => dispatch(setPreference(key, value)),
    onSetPreferences: value => dispatch(setPreferences(value)),
    onChangeTheme: theme => {
        dispatch(setTheme(theme));
        persistTheme(theme);
    },
    onOpenAccentManager: () => {
        dispatch(closeEditorSettingsModal());
        dispatch(openCustomAccentModal());
    },
    onSetUsername: username => {
        dispatch(setUsername(username));
        dispatch(setUsernameInvalid(false));
    },
    onSetHiddenCategories: hiddenCategories => dispatch(setHiddenCategories(hiddenCategories))
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(injectIntl(EditorSettingsModal));
