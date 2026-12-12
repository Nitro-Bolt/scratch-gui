import {defineMessages, FormattedMessage, intlShape, injectIntl} from 'react-intl';
import PropTypes from 'prop-types';
import React, {useState} from 'react';
import classNames from 'classnames';
import bindAll from 'lodash.bindall';
import Box from '../box/box.jsx';
import Modal from '../../containers/modal.jsx';
import FancyCheckbox from '../tw-fancy-checkbox/checkbox.jsx';
import Input from '../forms/input.jsx';
import BufferedInputHOC from '../forms/buffered-input-hoc.jsx';
import DocumentationLink from '../tw-documentation-link/documentation-link.jsx';
import styles from './settings-modal.css';
import helpIcon from './help-icon.svg';
import {APP_NAME} from '../../lib/brand.js';
import FancyColorPicker from '../nb-fancy-color-picker/color-picker.jsx';
import FancyDropdown from '../nb-fancy-dropdown/dropdown.jsx';
import FileInput from './file-input.jsx';

/* eslint-disable react/no-multi-comp */

const BufferedInput = BufferedInputHOC(Input);

const messages = defineMessages({
    title: {
        defaultMessage: 'Project Settings',
        description: 'Title of settings modal',
        id: 'nb.projectSettings.title'
    },
    help: {
        defaultMessage: 'Click for help',
        description: 'Hover text of help icon in settings',
        id: 'tw.settingsModal.help'
    },
    runtimeSettings: {
        defaultMessage: 'Runtime',
        description: 'Section title for project runtime settings',
        id: 'nb.projectSettings.runtimeSettings'
    },
    appSettings: {
        defaultMessage: 'Application',
        description: 'Section title for packaged app settings',
        id: 'nb.projectSettings.appSettings'
    },
    playerSettings: {
        defaultMessage: 'Player',
        description: 'Section title for project player settings',
        id: 'nb.projectSettings.playerSettings'
    },
    inputSettings: {
        defaultMessage: 'Input',
        description: 'Section title for project input settings',
        id: 'nb.projectSettings.inputSettings'
    },
    cloudSettings: {
        defaultMessage: 'Cloud',
        description: 'Section title for project cloud settings',
        id: 'nb.projectSettings.cloudSettings'
    },
    advancedSettings: {
        defaultMessage: 'Advanced',
        description: 'Section title for advanced project settings',
        id: 'nb.projectSettings.advancedSettings'
    },
    steamworksSettings: {
        defaultMessage: 'Steamworks',
        description: 'Section title for Steamworks settings',
        id: 'nb.projectSettings.steamworksSettings'
    },
    steamworksOnErrorNothing: {
        defaultMessage: 'Do nothing',
        id: 'nb.projectSettings.steamworksOnError.nothing'
    },
    steamworksOnErrorWarning: {
        defaultMessage: 'Show a warning and continue',
        id: 'nb.projectSettings.steamworksOnError.warning'
    },
    steamworksOnErrorError: {
        defaultMessage: 'Show an error and exit',
        id: 'nb.projectSettings.steamworksOnError.error'
    },
    richPresenceSettings: {
        defaultMessage: 'Rich Presence',
        description: 'Section title for rich presence settings',
        id: 'nb.projectSettings.richPresenceSettings'
    },
    stageSizeModePreserveRatio: {
        defaultMessage: 'Preserve aspect ratio',
        id: 'nb.projectSettings.stageSizeMode.preserveRatio'
    },
    stageSizeModeIntegerScale: {
        defaultMessage: 'Scale by whole-number multiples and center the stage',
        id: 'nb.projectSettings.stageSizeMode.integerScale'
    },
    stageSizeModeIntegerScaleExtend: {
        defaultMessage: 'Scale by whole-number multiples, then extend the stage to fill the screen (experimental)',
        id: 'nb.projectSettings.stageSizeMode.integerScaleExtend'
    },
    stageSizeModeStretch: {
        defaultMessage: 'Stretch stage to fill screen without changing actual size (experimental)',
        id: 'nb.projectSettings.stageSizeMode.stretch'
    },
    stageSizeModeDynamicResize: {
        defaultMessage: 'Dynamically resize size to match window size (experimental)',
        id: 'nb.projectSettings.stageSizeMode.dynamicResize'
    },
    cursorNormal: {
        defaultMessage: 'Normal cursor',
        id: 'nb.projectSettings.cursor.normal'
    },
    cursorNone: {
        defaultMessage: 'No cursor',
        id: 'nb.projectSettings.cursor.none'
    },
    cursorCustom: {
        defaultMessage: 'Custom cursor',
        id: 'nb.projectSettings.cursor.custom'
    },
    cloudModeWs: {
        defaultMessage: 'Connect to cloud variable server',
        id: 'nb.projectSettings.cloudMode.ws'
    },
    cloudModeLocal: {
        defaultMessage: 'Store in local storage',
        id: 'nb.projectSettings.cloudMode.local'
    },
    cloudModeIgnore: {
        defaultMessage: 'Ignore',
        id: 'nb.projectSettings.cloudMode.ignore'
    },
    cloudModeAdvanced: {
        defaultMessage: 'Advanced',
        id: 'nb.projectSettings.cloudMode.advanced'
    },
    extensionPermissionsAllowAll: {
        defaultMessage: 'Allow all without asking',
        id: 'nb.projectSettings.extensionPermissions.allowAll'
    },
    extensionPermissionsAsk: {
        defaultMessage: 'Ask the user when requested',
        id: 'nb.projectSettings.extensionPermissions.ask'
    },
    windowModeWindow: {
        defaultMessage: 'Windowed',
        id: 'nb.projectSettings.windowMode.window'
    },
    windowModeMaximized: {
        defaultMessage: 'Maximized',
        id: 'nb.projectSettings.windowMode.maximize'
    },
    windowModeFullscreen: {
        defaultMessage: 'Full screen',
        id: 'nb.projectSettings.windowMode.fullscreen'
    },
    escapeBehaviorUnFullscreenOnly: {
        defaultMessage: 'Leave full screen only',
        id: 'nb.projectSettings.escapeBehavior.unFullscreenOnly'
    },
    escapeBehaviorExitOnly: {
        defaultMessage: 'Close window',
        id: 'nb.projectSettings.escapeBehavior.exitOnly'
    },
    escapeBehaviorUnFullscreenOrExit: {
        defaultMessage: 'Leave full screen or close window',
        id: 'nb.projectSettings.escapeBehavior.unFullscreenOrExit'
    },
    escapeBehaviorNothing: {
        defaultMessage: 'Do nothing',
        id: 'nb.projectSettings.escapeBehavior.nothing'
    }
});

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
                        {this.props.slug && (
                            <LearnMore
                                site={this.props.site}
                                slug={this.props.slug}
                            />
                        )}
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
    slug: PropTypes.string,
    site: PropTypes.oneOf(['nitrobolt', 'turbowarp'])
};
const Setting = injectIntl(UnwrappedSetting);

const BooleanSetting = ({value, onChange, label, disabled, ...props}) => (
    <Setting
        {...props}
        active={value}
        primary={
            <label className={styles.label}>
                <FancyCheckbox
                    className={styles.checkbox}
                    checked={value}
                    disabled={disabled}
                    onChange={onChange}
                />
                {label}
            </label>
        }
    />
);
BooleanSetting.propTypes = {
    disabled: PropTypes.bool,
    onChange: PropTypes.func.isRequired,
    value: PropTypes.bool.isRequired,
    label: PropTypes.node.isRequired
};

const HighQualityPen = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="High Quality Pen"
                description="High quality pen setting"
                id="tw.settingsModal.highQualityPen"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Allows pen projects to render at higher resolutions and disables some coordinate rounding in the editor. Not all projects benefit from this setting and it may impact performance."
                description="High quality pen setting help"
                id="tw.settingsModal.highQualityPenHelp"
            />
        }
        slug="high-quality-pen"
    />
);

const CustomFPS = props => (
    <BooleanSetting
        value={props.framerate !== 30}
        onChange={props.onChange}
        label={
            <FormattedMessage
                defaultMessage="60 FPS (Custom FPS)"
                description="FPS setting"
                id="tw.settingsModal.fps"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Runs scripts 60 times per second instead of 30. Most projects will not work properly with this enabled. You should try Interpolation with 60 FPS mode disabled if that is the case. {customFramerate}."
                description="FPS setting help"
                id="tw.settingsModal.fpsHelp"
                values={{
                    customFramerate: (
                        <a
                            onClick={props.onCustomizeFramerate}
                            tabIndex="0"
                        >
                            <FormattedMessage
                                defaultMessage="Click to use a framerate other than 30 or 60"
                                description="FPS settings help"
                                id="tw.settingsModal.fpsHelp.customFramerate"
                            />
                        </a>
                    )
                }}
            />
        }
        slug="custom-fps"
    />
);
CustomFPS.propTypes = {
    framerate: PropTypes.number,
    onChange: PropTypes.func,
    onCustomizeFramerate: PropTypes.func
};

const Interpolation = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Interpolation"
                description="Interpolation setting"
                id="tw.settingsModal.interpolation"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Makes projects appear smoother by interpolating sprite motion. Interpolation should not be used on 3D projects, raytracers, pen projects, and laggy projects as interpolation will make them run slower without making them appear smoother."
                description="Interpolation setting help"
                id="tw.settingsModal.interpolationHelp"
            />
        }
        slug="interpolation"
    />
);

const InfiniteClones = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Infinite Clones"
                description="Infinite Clones setting"
                id="tw.settingsModal.infiniteClones"
            />
        }
        help={
            <FormattedMessage
                defaultMessage="Disables Scratch's 300 clone limit."
                description="Infinite Clones setting help"
                id="tw.settingsModal.infiniteClonesHelp"
            />
        }
        slug="infinite-clones"
    />
);

const RemoveFencing = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Remove Fencing"
                description="Remove Fencing setting"
                id="tw.settingsModal.removeFencing"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Allows sprites to move offscreen, become as large or as small as they want, and makes touching blocks work offscreen."
                description="Remove Fencing setting help"
                id="tw.settingsModal.removeFencingHelp"
            />
        }
        slug="remove-fencing"
    />
);

const RemoveMiscLimits = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Remove Miscellaneous Limits"
                description="Remove Miscellaneous Limits setting"
                id="tw.settingsModal.removeMiscLimits"
            />
        }
        help={
            <FormattedMessage
                defaultMessage="Removes sound effect limits and pen size limits."
                description="Remove Miscellaneous Limits setting help"
                id="tw.settingsModal.removeMiscLimitsHelp"
            />
        }
        slug="remove-misc-limits"
    />
);

const WarpTimer = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Warp Timer"
                description="Warp Timer setting"
                id="tw.settingsModal.warpTimer"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Makes scripts check if they are stuck in a long or infinite loop and run at a low framerate instead of getting stuck until the loop finishes. This fixes most crashes but has a significant performance impact, so it's only enabled by default in the editor."
                description="Warp Timer help"
                id="tw.settingsModal.warpTimerHelp"
            />
        }
        slug="warp-timer"
    />
);

const DisableCompiler = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Disable Compiler"
                description="Disable Compiler setting"
                id="tw.settingsModal.disableCompiler"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Disables the {APP_NAME} compiler. You may want to enable this while editing projects so that scripts update immediately. Otherwise, you should never enable this."
                description="Disable Compiler help"
                id="tw.settingsModal.disableCompilerHelp"
                values={{
                    APP_NAME
                }}
            />
        }
        slug="disable-compiler"
    />
);

const DisableErrorCatching = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Disable Error Catching"
                description="Disable Error Catching setting"
                id="tw.settingsModal.disableErrorCatching"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Disables the error handling added by the compiler and interpreter. Errors will be uncaught instead of stopping the script and displaying an error bubble. This is intended for debugging and compatibility testing."
                description="Disable Error Catching help"
                id="tw.settingsModal.disableErrorCatchingHelp"
            />
        }
        site="nitrobolt"
        slug="disable-error-catching"
    />
);

const CustomStageSize = ({
    customStageSizeEnabled,
    stageWidth,
    onStageWidthChange,
    stageHeight,
    onStageHeightChange
}) => (
    <Setting
        active={customStageSizeEnabled}
        primary={(
            <div className={classNames(styles.label, styles.customStageSize)}>
                <FormattedMessage
                    defaultMessage="Custom Stage Size:"
                    description="Custom Stage Size option"
                    id="tw.settingsModal.customStageSize"
                />
                <BufferedInput
                    value={stageWidth}
                    onSubmit={onStageWidthChange}
                    className={styles.customStageSizeInput}
                    type="number"
                    min="0"
                    max="1024"
                    step="1"
                />
                <span>{'×'}</span>
                <BufferedInput
                    value={stageHeight}
                    onSubmit={onStageHeightChange}
                    className={styles.customStageSizeInput}
                    type="number"
                    min="0"
                    max="1024"
                    step="1"
                />
            </div>
        )}
        secondary={
            (stageWidth >= 1000 || stageHeight >= 1000) && (
                <div className={styles.warning}>
                    <FormattedMessage
                        // eslint-disable-next-line max-len
                        defaultMessage="Using a custom stage size this large is not recommended! Instead, use a lower size with the same aspect ratio and let fullscreen mode upscale it to match the user's display."
                        description="Warning about using stages that are too large in settings modal"
                        id="tw.settingsModal.largeStageWarning"
                    />
                    <LearnMore slug="custom-stage-size" />
                </div>
            )
        }
        help={(
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Changes the size of the Scratch stage from 480x360 to something else. Try 640x360 to make the stage widescreen. Very few projects will handle this properly."
                description="Custom Stage Size option"
                id="tw.settingsModal.customStageSizeHelp"
            />
        )}
        slug="custom-stage-size"
    />
);
CustomStageSize.propTypes = {
    customStageSizeEnabled: PropTypes.bool,
    stageWidth: PropTypes.number,
    onStageWidthChange: PropTypes.func,
    stageHeight: PropTypes.number,
    onStageHeightChange: PropTypes.func
};

const StoreProjectOptions = ({onStoreProjectOptions}) => (
    <div className={styles.setting}>
        <div>
            <button
                onClick={onStoreProjectOptions}
                className={styles.button}
            >
                <FormattedMessage
                    defaultMessage="Store settings in project"
                    description="Button in settings modal"
                    id="tw.settingsModal.storeProjectOptions"
                />
            </button>
            <p>
                <FormattedMessage
                    // eslint-disable-next-line max-len
                    defaultMessage="Stores the selected settings in the project so they will be automatically applied when NitroBolt loads this project. Warp timer and disable compiler will not be saved."
                    description="Help text for the store settings in project button"
                    id="tw.settingsModal.storeProjectOptionsHelp"
                />
            </p>
        </div>
    </div>
);
StoreProjectOptions.propTypes = {
    onStoreProjectOptions: PropTypes.func
};

const Header = props => (
    <div className={styles.header}>
        {props.children}
        <div className={styles.divider} />
    </div>
);
Header.propTypes = {
    children: PropTypes.node
};

const SectionStateContext = React.createContext(null);

const SettingsModalComponent = props => {
    const [selectedSectionIndex, setSelectedSectionIndex] = useState(props.activeTab ?? 0);
    const [expandedSections, setExpandedSections] = useState({});

    const [previewIcon, setPreviewIcon] = useState(null);
    const readerIcon = new FileReader();
    readerIcon.addEventListener("load", () => setPreviewIcon(readerIcon.result));
    if (props.vm.runtime._packagerAssets.icon) readerIcon.readAsDataURL(new Blob([props.vm.runtime._packagerAssets.icon.data]));
    const [previewLoading, setPreviewLoading] = useState(null);
    const readerLoading = new FileReader();
    readerLoading.addEventListener("load", () => setPreviewLoading(readerLoading.result));
    if (props.vm.runtime._packagerAssets.loading) readerLoading.readAsDataURL(new Blob([props.vm.runtime._packagerAssets.loading.data]));
    const [previewCursor, setPreviewCursor] = useState(null);
    const readerCursor = new FileReader();
    readerCursor.addEventListener("load", () => setPreviewCursor(readerCursor.result));
    if (props.vm.runtime._packagerAssets.cursor) readerCursor.readAsDataURL(new Blob([props.vm.runtime._packagerAssets.cursor.data]));

    const sections = [
        {
            title: messages.runtimeSettings,
            content: <Box>
                <Header>
                    <FormattedMessage
                        defaultMessage="Featured"
                        description="Settings modal section"
                        id="tw.settingsModal.featured"
                    />
                </Header>
                <CustomFPS
                    framerate={props.framerate}
                    onChange={props.onFramerateChange}
                    onCustomizeFramerate={props.onCustomizeFramerate}
                />
                <Interpolation
                    value={props.interpolation}
                    onChange={props.onInterpolationChange}
                />
                <HighQualityPen
                    value={props.highQualityPen}
                    onChange={props.onHighQualityPenChange}
                />
                <WarpTimer
                    value={props.warpTimer}
                    onChange={props.onWarpTimerChange}
                />
                {!props.isEmbedded && (
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Username:"
                                    id="nb.projectSettings.username"
                                />
                                <BufferedInput
                                    value={props.packagerOptions.username}
                                    onSubmit={value => {
                                        props.onPackagerOptionChange('username', value);
                                    }}
                                    type="text"
                                    spellCheck="false"
                                />
                            </div>
                        )}
                        help={<FormattedMessage
                            id="nb.projectSettings.usernameHelp"
                            defaultMessage={"Each \"#\" gets replaced with a random number. This is only used in packaged projects."}
                        />}
                    />
                )}
                <Header>
                    <FormattedMessage
                        defaultMessage="Remove Limits"
                        description="Settings modal section"
                        id="tw.settingsModal.removeLimits"
                    />
                </Header>
                <InfiniteClones
                    value={props.infiniteClones}
                    onChange={props.onInfiniteClonesChange}
                />
                <RemoveFencing
                    disabled={props.cameraExtensionLoaded}
                    value={props.removeFencing || props.cameraExtensionLoaded}
                    onChange={props.onRemoveFencingChange}
                />
                <RemoveMiscLimits
                    value={props.removeLimits}
                    onChange={props.onRemoveLimitsChange}
                />
                <Header>
                    <FormattedMessage
                        defaultMessage="Danger Zone"
                        description="Settings modal section"
                        id="tw.settingsModal.dangerZone"
                    />
                </Header>
                <CustomStageSize
                    {...props}
                />
                <DisableErrorCatching
                    value={props.disableErrorCatching}
                    onChange={props.onDisableErrorCatchingChange}
                />
                <DisableCompiler
                    value={props.disableCompiler}
                    onChange={props.onDisableCompilerChange}
                />
                {!props.isEmbedded && (
                    <StoreProjectOptions
                        {...props}
                    />
                )}
            </Box>
        },
        {
            title: messages.appSettings,
            content: <Box>
                <p>
                    <FormattedMessage
                        defaultMessage="These settings only apply once the project is packaged."
                        id="nb.projectSettings.packageDisclaimer"
                    />
                </p>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Package name:"
                                id="nb.projectSettings.appPackageName"
                            />
                            <BufferedInput
                                value={props.packagerOptions.appPackageName}
                                onSubmit={value => {
                                    props.onPackagerOptionChange('appPackageName', value);
                                }}
                                type="text"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.appPackageNameHelp"
                        defaultMessage="This should be a unique name used only by your application. The same project should always have the same package name."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Package version:"
                                id="nb.projectSettings.appVersion"
                            />
                            <BufferedInput
                                value={props.packagerOptions.appVersion}
                                onSubmit={value => {
                                    props.onPackagerOptionChange('appVersion', value);
                                }}
                                type="text"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.appVersionHelp"
                        defaultMessage="The version of the project. Updating the version is completely optional and doesn't affect your project's behavior. It may appear in places like about screens depending on the environment. Should be formatted as X.Y.Z."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Escape behavior"
                                id="nb.projectSettings.escapeBehavior"
                            />
                            <FancyDropdown
                                onChange={event => {
                                    props.onPackagerOptionChange('appEscapeBehavior', event.target.value);
                                }}
                                value={props.packagerOptions.appEscapeBehavior}
                            >
                                <option value="unfullscreen-only">{props.intl.formatMessage(messages.escapeBehaviorUnFullscreenOnly)}</option>
                                <option value="exit-only">{props.intl.formatMessage(messages.escapeBehaviorExitOnly)}</option>
                                <option value="unfullscreen-or-exit">{props.intl.formatMessage(messages.escapeBehaviorUnFullscreenOrExit)}</option>
                                <option value="nothing">{props.intl.formatMessage(messages.escapeBehaviorNothing)}</option>
                            </FancyDropdown>
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="Controls what happens when the escape key is pressed while the project window is focused."
                        id="nb.projectSettings.escapeBehaviorHelp"
                    />}
                />
                <BooleanSetting
                    value={props.packagerOptions.appBackgroundThrottling}
                    label={<FormattedMessage
                        id="nb.projectSettings.appBackgroundThrottling"
                        defaultMessage="Background throttling"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.appBackgroundThrottlingHelp"
                        defaultMessage="Allows the project to be throttled when minimized or hidden."
                    />}
                    onChange={e => props.onPackagerOptionChange('appBackgroundThrottling', e.target.checked)}
                />
                <Header>
                    <FormattedMessage
                        defaultMessage="Window & Stage"
                        description="Project settings window section"
                        id="nb.projectSettings.windowAndStage"
                    />
                </Header>
                {!props.isEmbedded && <>
                    <BooleanSetting
                        value={props.packagerOptions.closeWhenStopped}
                        label={<FormattedMessage
                            id="nb.projectSettings.closeWhenStopped"
                            defaultMessage="Close window when project stops"
                        />}
                        help={<FormattedMessage
                            id="nb.projectSettings.closeWhenStoppedHelp"
                            defaultMessage="Closes the project window when the project finishes running."
                        />}
                        onChange={e => props.onPackagerOptionChange('closeWhenStopped', e.target.checked)}
                    />
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Resize mode"
                                    id="nb.projectSettings.resizeMode"
                                />
                                <FancyDropdown
                                    onChange={event => {
                                        props.onPackagerOptionChange('resizeMode', event.target.value);
                                    }}
                                    value={props.packagerOptions.resizeMode}
                                    style={{
                                        width: "20rem"
                                    }}
                                >
                                    <option value="preserve-ratio">{props.intl.formatMessage(messages.stageSizeModePreserveRatio)}</option>
                                    <option value="integer-scale">{props.intl.formatMessage(messages.stageSizeModeIntegerScale)}</option>
                                    <option value="integer-scale-extend">{props.intl.formatMessage(messages.stageSizeModeIntegerScaleExtend)}</option>
                                    <option value="stretch">{props.intl.formatMessage(messages.stageSizeModeStretch)}</option>
                                    <option value="dynamic-resize">{props.intl.formatMessage(messages.stageSizeModeDynamicResize)}</option>
                                </FancyDropdown>
                            </div>
                        )}
                        help={<FormattedMessage
                            defaultMessage="Controls the behavior of the stage when the window/page is resized."
                            id="nb.projectSettings.resizeModeHelp"
                        />}
                    />
                </>}
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Initial window size"
                                id="nb.projectSettings.appWindowMode"
                            />
                            <FancyDropdown
                                onChange={event => {
                                    props.onPackagerOptionChange('appWindowMode', event.target.value);
                                }}
                                value={props.packagerOptions.appWindowMode}
                            >
                                <option value="window">{props.intl.formatMessage(messages.windowModeWindow)}</option>
                                <option value="maximize">{props.intl.formatMessage(messages.windowModeMaximized)}</option>
                                <option value="fullscreen">{props.intl.formatMessage(messages.windowModeFullscreen)}</option>
                            </FancyDropdown>
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="Controls the initial size of the window."
                        id="nb.projectSettings.appWindowModeHelp"
                    />}
                />
                <BooleanSetting
                    value={props.packagerOptions.appWindowControls === 'frameless'}
                    label={<FormattedMessage
                        id="nb.projectSettings.appWindowControls"
                        defaultMessage="Frameless window"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.appWindowControlsHelp"
                        defaultMessage="If checked, the window will not have a header bar."
                    />}
                    onChange={e => props.onPackagerOptionChange('appWindowControls', props.packagerOptions.appWindowControls === 'frameless' ? 'default' : 'frameless')}
                />
            </Box>
        },
        {
            title: messages.playerSettings,
            content: <Box>
                <p>
                    <FormattedMessage
                        defaultMessage="These settings only apply once the project is packaged."
                        id="nb.projectSettings.packageDisclaimer"
                    />
                </p>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Page title:"
                                id="nb.projectSettings.appWindowTitle"
                            />
                            <BufferedInput
                                value={props.packagerOptions.appWindowTitle}
                                onSubmit={value => {
                                    props.onPackagerOptionChange('appWindowTitle', value);
                                }}
                                type="text"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.appWindowTitleHelp"
                        defaultMessage="The title of the page or window of packaged project. If left blank, the project title will be used."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Page icon"
                                id="nb.projectSettings.appWindowIcon"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.appWindowIconHelp"
                        defaultMessage="The icon used for the project app/page."
                    />}
                    secondary={(
                        <FileInput
                            onChange={async files => {
                                if (files && files.length) {
                                    readerIcon.readAsDataURL(files[0]);
                                    props.vm.runtime.setPackagerAsset("icon", files[0].name.slice(files[0].name.lastIndexOf(".") + 1), await files[0].arrayBuffer());
                                }
                            }}
                            dataUrl={previewIcon}
                            onRemove={() => {
                                setPreviewIcon(null);
                                props.vm.runtime.removePackagerAsset("icon");
                            }}
                        />
                    )}
                />
                <Header>
                    <FormattedMessage
                        defaultMessage="Loading Screen"
                        description="Project settings modal section"
                        id="nb.projectModal.loadingScreen"
                    />
                </Header>
                <BooleanSetting
                    value={props.packagerOptions.loadingScreenProgressBar}
                    label={<FormattedMessage
                        id="nb.projectSettings.loadingScreenProgressBar"
                        defaultMessage="Show progress bar"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.loadingScreenProgressBarHelp"
                        defaultMessage="Shows a progress bar in the center of the screen while the project loads."
                    />}
                    onChange={e => props.onPackagerOptionChange('loadingScreenProgressBar', e.target.checked)}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Loading screen text:"
                                id="nb.projectSettings.loadingScreenText"
                            />
                            <BufferedInput
                                value={props.packagerOptions.loadingScreenText}
                                onSubmit={value => {
                                    props.onPackagerOptionChange('loadingScreenText', value);
                                }}
                                type="text"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.loadingScreenTextHelp"
                        defaultMessage="Text that displays while the project loads."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Loading screen image"
                                id="nb.projectSettings.loadingScreenImage"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.loadingScreenImageHelp"
                        defaultMessage="An image displayed during project loading."
                    />}
                    secondary={(
                        <FileInput
                            onChange={async files => {
                                if (files && files.length) {
                                    readerLoading.readAsDataURL(files[0]);
                                    props.vm.runtime.setPackagerAsset("loading", files[0].name.slice(files[0].name.lastIndexOf(".") + 1), await files[0].arrayBuffer());
                                }
                            }}
                            dataUrl={previewLoading}
                            onRemove={() => {
                                setPreviewLoading(null);
                                props.vm.runtime.removePackagerAsset("loading");
                            }}
                        />
                    )}
                />
                <BooleanSetting
                    value={props.packagerOptions.loadingScreenImageMode !== 'normal'}
                    label={<FormattedMessage
                        id="nb.projectSettings.loadingScreenImageMode"
                        defaultMessage="Make image fill screen"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.loadingScreenImageModeHelp"
                        defaultMessage="If checked, the loading screen image will fill the window instead of displaying at regular size."
                    />}
                    onChange={e => props.onPackagerOptionChange('loadingScreenImageMode', e.target.checked ? 'stretch' : 'normal')}
                />
                <Header>
                    <FormattedMessage
                        defaultMessage="Controls"
                        description="Project settings modal section"
                        id="nb.projectModal.controls"
                    />
                </Header>
                <BooleanSetting
                    value={props.packagerOptions.autoplay}
                    label={<FormattedMessage
                        id="nb.projectSettings.autoplay"
                        defaultMessage="Start project automatically"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.autoplayHelp"
                        defaultMessage="If checked, the project will start immediately upon opening the window/page. If unchecked, a big green flag will appear."
                    />}
                    onChange={e => props.onPackagerOptionChange('autoplay', e.target.checked)}
                />
                <BooleanSetting
                    value={props.packagerOptions.controlsGreenFlag}
                    label={<FormattedMessage
                        id="nb.projectSettings.controlsGreenFlag"
                        defaultMessage="Show green flag button in controls"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.controlsGreenFlagHelp"
                        defaultMessage="Whether to show the green flag in the project controls."
                    />}
                    onChange={e => props.onPackagerOptionChange('controlsGreenFlag', e.target.checked)}
                />
                <BooleanSetting
                    value={props.packagerOptions.controlsPause}
                    label={<FormattedMessage
                        id="nb.projectSettings.controlsPause"
                        defaultMessage="Show pause button in controls"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.controlsPauseHelp"
                        defaultMessage="Whether to show the pause button in the project controls."
                    />}
                    onChange={e => props.onPackagerOptionChange('controlsPause', e.target.checked)}
                />
                <BooleanSetting
                    value={props.packagerOptions.controlsStopAll}
                    label={<FormattedMessage
                        id="nb.projectSettings.controlsStopAll"
                        defaultMessage="Show stop button in controls"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.controlsStopAllHelp"
                        defaultMessage="Whether to show the stop button in the project controls."
                    />}
                    onChange={e => props.onPackagerOptionChange('controlsStopAll', e.target.checked)}
                />
                <BooleanSetting
                    value={props.packagerOptions.controlsFullscreen}
                    label={<FormattedMessage
                        id="nb.projectSettings.controlsFullscreen"
                        defaultMessage="Show full screen button in controls"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.controlsFullscreenHelp"
                        defaultMessage="Whether to show the full screen button in the project controls."
                    />}
                    onChange={e => props.onPackagerOptionChange('controlsFullscreen', e.target.checked)}
                />
                <Header>
                    <FormattedMessage
                        defaultMessage="Colors"
                        description="Project settings modal section"
                        id="nb.projectModal.colors"
                    />
                </Header>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Background color"
                                id="nb.projectSettings.appearanceBackground"
                            />
                            <FancyColorPicker
                                value={props.packagerOptions.appearanceBackground}
                                onChange={value => {
                                    props.onPackagerOptionChange('appearanceBackground', value);
                                }}
                                showIcon={false}
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.appearanceBackgroundHelp"
                        defaultMessage="The color of the background of the packaged project window."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Foreground color"
                                id="nb.projectSettings.appearanceForeground"
                            />
                            <FancyColorPicker
                                value={props.packagerOptions.appearanceForeground}
                                onChange={value => {
                                    props.onPackagerOptionChange('appearanceForeground', value);
                                }}
                                showIcon={false}
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.appearanceForegroundHelp"
                        defaultMessage="The color of the progress bar, some icons, and some text."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Accent color"
                                id="nb.projectSettings.appearanceAccent"
                            />
                            <FancyColorPicker
                                value={props.packagerOptions.appearanceAccent}
                                onChange={value => {
                                    props.onPackagerOptionChange('appearanceAccent', value);
                                }}
                                showIcon={false}
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.appearanceAccentHelp"
                        defaultMessage="The color of active/hovered controls, the ask prompt, and context menus"
                    />}
                />
                <Header>
                    <FormattedMessage
                        defaultMessage="Monitors"
                        description="Project settings modal section"
                        id="nb.projectModal.monitors"
                    />
                </Header>
                <BooleanSetting
                    value={props.packagerOptions.monitorsEditableLists}
                    label={<FormattedMessage
                        id="nb.projectSettings.monitorsEditableLists"
                        defaultMessage="Editable lists"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.monitorsEditableListsHelp"
                        defaultMessage="Allows viewers of the project to add, edit, and remove items from lists via monitors."
                    />}
                    onChange={e => props.onPackagerOptionChange('monitorsEditableLists', e.target.checked)}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Variable color"
                                id="nb.projectSettings.monitorsVariableColor"
                            />
                            <FancyColorPicker
                                value={props.packagerOptions.monitorsVariableColor}
                                onChange={value => {
                                    props.onPackagerOptionChange('monitorsVariableColor', value);
                                }}
                                showIcon={false}
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.monitorsVariableColorHelp"
                        defaultMessage="The color of variable monitors."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="List color"
                                id="nb.projectSettings.monitorsListColor"
                            />
                            <FancyColorPicker
                                value={props.packagerOptions.monitorsListColor}
                                onChange={value => {
                                    props.onPackagerOptionChange('monitorsListColor', value);
                                }}
                                showIcon={false}
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.monitorsListColorHelp"
                        defaultMessage="The color of list monitors."
                    />}
                />
            </Box>
        },
        {
            title: messages.inputSettings,
            content: <Box>
                <p>
                    <FormattedMessage
                        defaultMessage="These settings only apply once the project is packaged."
                        id="nb.projectSettings.packageDisclaimer"
                    />
                </p>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Cursor type"
                                id="nb.projectSettings.cursor"
                            />
                            <FancyDropdown
                                onChange={event => {
                                    props.onPackagerOptionChange('cursorType', event.target.value);
                                }}
                                value={props.packagerOptions.cursorType}
                            >
                                <option value="auto">{props.intl.formatMessage(messages.cursorNormal)}</option>
                                <option value="none">{props.intl.formatMessage(messages.cursorNone)}</option>
                                <option value="custom">{props.intl.formatMessage(messages.cursorCustom)}</option>
                            </FancyDropdown>
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="The type of cursor users will have on the project."
                        id="nb.projectSettings.cursorHelp"
                    />}
                />
                {props.packagerOptions.cursorType === "custom" && <>
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Cursor image"
                                    id="nb.projectSettings.cursorImage"
                                />
                            </div>
                        )}
                        help={<FormattedMessage
                            defaultMessage="The custom cursor users will have on the project."
                            id="nb.projectSettings.cursorImageHelp"
                        />}
                        secondary={(
                            <FileInput
                                onChange={async files => {
                                    if (files && files.length) {
                                        readerCursor.readAsDataURL(files[0]);
                                        props.vm.runtime.setPackagerAsset("cursor", files[0].name.slice(files[0].name.lastIndexOf(".") + 1), await files[0].arrayBuffer());
                                    }
                                }}
                                dataUrl={previewCursor}
                                onRemove={() => {
                                    setPreviewCursor(null);
                                    props.vm.runtime.removePackagerAsset("cursor");
                                }}
                            />
                        )}
                    />
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Cursor center:"
                                    id="nb.projectSettings.cursorCenter"
                                />
                                <BufferedInput
                                    value={props.packagerOptions.cursorCenterX}
                                    onSubmit={value => {
                                        props.onPackagerOptionChange('cursorCenterX', value);
                                    }}
                                    className={styles.customStageSizeInput}
                                    type="number"
                                    min="0"
                                    step="1"
                                />
                                <span>{','}</span>
                                <BufferedInput
                                    value={props.packagerOptions.cursorCenterY}
                                    onSubmit={value => {
                                        props.onPackagerOptionChange('cursorCenterY', value);
                                    }}
                                    className={styles.customStageSizeInput}
                                    type="number"
                                    min="0"
                                    step="1"
                                />
                            </div>
                        )}
                        help={(
                            <FormattedMessage
                                // eslint-disable-next-line max-len
                                defaultMessage="Changes the center coordinates of the custom cursor."
                                id="nb.projectSettings.cursorCenterHelp"
                            />
                        )}
                    />
                </>}
                <BooleanSetting
                    value={props.packagerOptions.chunksPointerlock}
                    label={<FormattedMessage
                        id="nb.projectSettings.pointerlock"
                        defaultMessage="Lock mouse cursor"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.pointerlockHelp"
                        defaultMessage="If checked, the mouse cursor will always be locked. Use the Pointerlock extension to use it ephemerally."
                    />}
                    onChange={e => props.onPackagerOptionChange('chunksPointerlock', e.target.checked)}
                />
                <BooleanSetting
                    value={props.packagerOptions.chunksGamepad}
                    label={<FormattedMessage
                        id="nb.projectSettings.gamepad"
                        defaultMessage="Support USB or Bluetooth gamepads/controllers"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.gamepadHelp"
                        defaultMessage="Allows users to connect gamepads/controllers and use them with your project."
                    />}
                    onChange={e => props.onPackagerOptionChange('chunksGamepad', e.target.checked)}
                />
            </Box>
        },
        {
            title: messages.cloudSettings,
            content: <Box>
                <p>
                    <FormattedMessage
                        defaultMessage="These settings only apply once the project is packaged."
                        id="nb.projectSettings.packageDisclaimer"
                    />
                </p>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Mode"
                                id="nb.projectSettings.cloudMode"
                            />
                            <FancyDropdown
                                onChange={event => {
                                    props.onPackagerOptionChange('cloudMode', event.target.value);
                                }}
                                value={props.packagerOptions.cloudMode}
                            >
                                <option value="ws">{props.intl.formatMessage(messages.cloudModeWs)}</option>
                                <option value="local">{props.intl.formatMessage(messages.cloudModeLocal)}</option>
                                <option value="">{props.intl.formatMessage(messages.cloudModeIgnore)}</option>
                                <option value="custom">{props.intl.formatMessage(messages.cloudModeAdvanced)}</option>
                            </FancyDropdown>
                        </div>
                    )}
                    help={<>
                        <p>
                            <FormattedMessage
                                id="nb.projectSettings.cloudModeHelp1"
                                defaultMessage={"\"Connect to cloud variable server\" syncs variables with other users."}
                            />
                        </p>
                        <p>
                            <FormattedMessage
                                id="nb.projectSettings.cloudModeHelp2"
                                defaultMessage={"\"Store in local storage\" stores variables on each user's computer and restores them when the project is opened. If a user has multiple windows/tabs of the project open, changes will sync between those windows."}
                            />
                        </p>
                        <p>
                            <FormattedMessage
                                id="nb.projectSettings.cloudModeHelp3"
                                defaultMessage={"\"Ignore\" treats cloud variables like normal variables."}
                            />
                        </p>
                        <p>
                            <FormattedMessage
                                id="nb.projectSettings.cloudModeHelp4"
                                defaultMessage={"\"Advanced\" uses a different mode for each variable, so some variables can sync with other users but others can be stored locally, for example."}
                            />
                        </p>
                    </>}
                />
                {props.packagerOptions.cloudMode === "ws" && (
                    <Setting
                        primary={(
                            <div className={classNames(styles.label, styles.customStageSize)}>
                                <FormattedMessage
                                    defaultMessage="Cloud host:"
                                    id="nb.projectSettings.cloudHost"
                                />
                                <BufferedInput
                                    value={props.packagerOptions.cloudHost}
                                    onSubmit={value => {
                                        props.onPackagerOptionChange('cloudHost', value);
                                    }}
                                    type="text"
                                    spellCheck="false"
                                />
                            </div>
                        )}
                        help={<FormattedMessage
                            id="nb.projectSettings.cloudHostHelp"
                            defaultMessage="The WebSocket URL to connect to for cloud variables."
                        />}
                    />
                )}
                <BooleanSetting
                    value={props.packagerOptions.specialCloudBehaviors}
                    label={<FormattedMessage
                        id="nb.projectSettings.specialCloudBehaviors"
                        defaultMessage="Special cloud behaviors"
                    />}
                    help={<a href="https://docs.nitrobolt.org/cloud/special" target="_blank">{"https://docs.nitrobolt.org/cloud/special"}</a>}
                    onChange={e => props.onPackagerOptionChange('specialCloudBehaviors', e.target.checked)}
                />
                <BooleanSetting
                    value={props.packagerOptions.unsafeCloudBehaviors}
                    label={<FormattedMessage
                        id="nb.projectSettings.unsafeCloudBehaviors"
                        defaultMessage="Unsafe cloud behaviors"
                    />}
                    help={<FormattedMessage
                        id="nb.projectSettings.unsafeCloudBehaviorsHelp"
                        defaultMessage="Unsafe cloud behaviors allows the packaged project to execute arbitrary code outside of the sandbox that projects are typically executed in. Depending on the environment you're packaging for, this grants projects full control over your computer."
                    />}
                    onChange={e => props.onPackagerOptionChange('unsafeCloudBehaviors', e.target.checked)}
                />
            </Box>
        },
        {
            title: messages.advancedSettings,
            content: <Box>
                <p>
                    <FormattedMessage
                        defaultMessage="These settings only apply once the project is packaged."
                        id="nb.projectSettings.packageDisclaimer"
                    />
                </p>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Extension permissions"
                                id="nb.projectSettings.extensionPermissions"
                            />
                            <FancyDropdown
                                onChange={event => {
                                    props.onPackagerOptionChange('extensionPermissions', event.target.value);
                                }}
                                value={props.packagerOptions.extensionPermissions}
                            >
                                <option value="all">{props.intl.formatMessage(messages.extensionPermissionsAllowAll)}</option>
                                <option value="ask">{props.intl.formatMessage(messages.extensionPermissionsAsk)}</option>
                            </FancyDropdown>
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="Whether to allow all extensions or ask the user for permission first."
                        id="nb.projectSettings.extensionPermissionsHelp"
                    />}
                />
                <BooleanSetting
                    value={props.packagerOptions.bakeExtensions}
                    label={<FormattedMessage
                        id="nb.projectSettings.bakeExtensions"
                        defaultMessage="Bake extensions"
                    />}
                    help={<FormattedMessage
                        defaultMessage="If checked, NitroBolt will try to embed a cached copy of custom extensions instead of downloading them each time the project is run."
                        id="nb.projectSettings.bakeExtensionsHelp"
                    />}
                    onChange={e => props.onPackagerOptionChange('bakeExtensions', e.target.checked)}
                />
                <Setting
                    primary={(
                        <div className={styles.label}>
                            <FormattedMessage
                                defaultMessage="Custom CSS"
                                id="nb.projectSettings.customCss"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="Use custom CSS in the project window/page."
                        id="nb.projectSettings.customCssHelp"
                    />}
                    secondary={<textarea
                        className={styles.code}
                        onChange={event => {
                            props.onPackagerOptionChange('customCSS', event.target.value);
                        }}
                        value={props.packagerOptions.customCSS}
                        spellCheck={false}
                    />}
                />
                <Setting
                    primary={(
                        <div className={styles.label}>
                            <FormattedMessage
                                defaultMessage="Custom JS"
                                id="nb.projectSettings.customJs"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="Use custom JS in the project window/page."
                        id="nb.projectSettings.customJsHelp"
                    />}
                    secondary={<textarea
                        className={styles.code}
                        onChange={event => {
                            props.onPackagerOptionChange('customJS', event.target.value);
                        }}
                        value={props.packagerOptions.customJS}
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Project ID:"
                                id="nb.projectSettings.projectId"
                            />
                            <BufferedInput
                                value={props.packagerOptions.projectId}
                                onSubmit={value => {
                                    props.onPackagerOptionChange('projectId', value);
                                }}
                                type="text"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.projectIdHelp"
                        defaultMessage="Used when connecting to a cloud variable server and storing local cloud variables."
                    />}
                />
                <BooleanSetting
                    value={props.packagerOptions.packagedRuntime}
                    label={<FormattedMessage
                        id="nb.projectSettings.packagedRuntime"
                        defaultMessage="Packaged runtime"
                    />}
                    help={<FormattedMessage
                        defaultMessage="Removes raw asset data after loading to save RAM."
                        id="nb.projectSettings.packagedRuntimeHelp"
                    />}
                    onChange={e => props.onPackagerOptionChange('packagedRuntime', e.target.checked)}
                />
                <BooleanSetting
                    value={props.packagerOptions.maxTextureDimension !== 2048}
                    label={<FormattedMessage
                        id="nb.projectSettings.maxTextureDimension"
                        defaultMessage="Increase maximum vector costume resolution"
                    />}
                    help={<FormattedMessage
                        defaultMessage="Increases maximum costume resolution to make large costumes look better. This may increase memory use and cause crashes."
                        id="nb.projectSettings.maxTextureDimensionHelp"
                    />}
                    onChange={e => props.onPackagerOptionChange('maxTextureDimension', 2048 * (e.target.checked ? 2 : 1))}
                />
            </Box>
        },
        {
            title: messages.steamworksSettings,
            content: <Box>
                <p>
                    <FormattedMessage
                        defaultMessage="These settings only apply once the project is packaged."
                        id="nb.projectSettings.packageDisclaimer"
                    />
                </p>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="Steamworks App ID:"
                                id="nb.projectSettings.steamworksAppId"
                            />
                            <BufferedInput
                                value={props.packagerOptions.steamworksAppId}
                                onSubmit={value => {
                                    props.onPackagerOptionChange('steamworksAppId', value);
                                }}
                                type="text"
                                spellCheck="false"
                            />
                        </div>
                    )}
                    help={<FormattedMessage
                        id="nb.projectSettings.steamworksAppIdHelp"
                        defaultMessage="The ID of the Steamworks app this project is connected to. Use 480 for testing with the Steamworks demo game."
                    />}
                />
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="If there is an error initializing Steamworks,"
                                id="nb.projectSettings.steamworksOnError"
                            />
                            <FancyDropdown
                                onChange={event => {
                                    props.onPackagerOptionChange('steamworksOnError', event.target.value);
                                }}
                                value={props.packagerOptions.steamworksOnError}
                            >
                                <option value="ignore">{props.intl.formatMessage(messages.steamworksOnErrorNothing)}</option>
                                <option value="warning">{props.intl.formatMessage(messages.steamworksOnErrorWarning)}</option>
                                <option value="error">{props.intl.formatMessage(messages.steamworksOnErrorError)}</option>
                            </FancyDropdown>
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="Choose what happens if Steamworks fails to initialize."
                        id="nb.projectSettings.steamworksOnErrorHelp"
                    />}
                />
            </Box>
        },
        {
            title: messages.richPresenceSettings,
            content: <Box>
                <p>
                    <FormattedMessage
                        defaultMessage="These settings only apply once the project is packaged."
                        id="nb.projectSettings.packageDisclaimer"
                    />
                </p>
                <Setting
                    primary={(
                        <div className={classNames(styles.label, styles.customStageSize)}>
                            <FormattedMessage
                                defaultMessage="If there is an error initializing Rich Presence,"
                                id="nb.projectSettings.richPresenceOnError"
                            />
                            <FancyDropdown
                                onChange={event => {
                                    props.onPackagerOptionChange('richPresenceOnError', event.target.value);
                                }}
                                value={props.packagerOptions.richPresenceOnError}
                            >
                                <option value="ignore">{props.intl.formatMessage(messages.steamworksOnErrorNothing)}</option>
                                <option value="warning">{props.intl.formatMessage(messages.steamworksOnErrorWarning)}</option>
                                <option value="error">{props.intl.formatMessage(messages.steamworksOnErrorError)}</option>
                            </FancyDropdown>
                        </div>
                    )}
                    help={<FormattedMessage
                        defaultMessage="Choose what happens if Rich Presence fails to initialize."
                        id="nb.projectSettings.richPresenceOnErrorHelp"
                    />}
                />
            </Box>
        }
    ];
    return <Modal
        className={styles.modalContent}
        onRequestClose={props.onClose}
        contentLabel={props.intl.formatMessage(messages.title)}
        id="settingsModal"
    >
        <Box className={styles.body}>
            {!props.isEmbedded && (
                <div className={styles.topicList}>
                    <div className={styles.navigation}>
                        {sections.map((section, index) => (
                            <div
                                key={index}
                                className={classNames(styles.topicItem, {
                                    [styles.active]: selectedSectionIndex === index
                                })}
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
                </div>
            )}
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
                        {!props.isEmbedded && <h1><FormattedMessage {...sections[selectedSectionIndex].title} /></h1>}
                        {sections[selectedSectionIndex].content}
                    </div>
                }
            </SectionStateContext.Provider>
        </Box>
    </Modal>
};

SettingsModalComponent.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,
    isEmbedded: PropTypes.bool,
    framerate: PropTypes.number,
    onFramerateChange: PropTypes.func,
    onCustomizeFramerate: PropTypes.func,
    highQualityPen: PropTypes.bool,
    onHighQualityPenChange: PropTypes.func,
    interpolation: PropTypes.bool,
    onInterpolationChange: PropTypes.func,
    infiniteClones: PropTypes.bool,
    onInfiniteClonesChange: PropTypes.func,
    removeFencing: PropTypes.bool,
    cameraExtensionLoaded: PropTypes.bool,
    onRemoveFencingChange: PropTypes.func,
    removeLimits: PropTypes.bool,
    onRemoveLimitsChange: PropTypes.func,
    warpTimer: PropTypes.bool,
    onWarpTimerChange: PropTypes.func,
    disableErrorCatching: PropTypes.bool,
    onDisableErrorCatchingChange: PropTypes.func,
    disableCompiler: PropTypes.bool,
    onDisableCompilerChange: PropTypes.func,
    onPackagerOptionChange: PropTypes.func
};

export default injectIntl(SettingsModalComponent);
