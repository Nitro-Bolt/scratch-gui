import classNames from 'classnames';
import omit from 'lodash.omit';
import PropTypes from 'prop-types';
import React, {useEffect, useState} from 'react';
import {defineMessages, FormattedMessage, injectIntl, intlShape} from 'react-intl';
import {connect} from 'react-redux';
import MediaQuery from 'react-responsive';
import {Tab, Tabs, TabList, TabPanel} from 'react-tabs';
import tabStyles from 'react-tabs/style/react-tabs.css';
import VM from 'scratch-vm';

import Blocks from '../../containers/blocks.jsx';
import CostumeTab from '../../containers/costume-tab.jsx';
import TargetPane from '../../containers/target-pane.jsx';
import SoundTab from '../../containers/sound-tab.jsx';
import AssetTab from '../../containers/asset-tab.jsx';
import VariableManager from '../../containers/variable-manager.jsx';
import StageWrapper from '../../containers/stage-wrapper.jsx';
import Loader from '../loader/loader.jsx';
import Box from '../box/box.jsx';
import MenuBar from '../menu-bar/menu-bar.jsx';
import CostumeLibrary from '../../containers/costume-library.jsx';
import BackdropLibrary from '../../containers/backdrop-library.jsx';
import Watermark from '../../containers/watermark.jsx';

import Backpack from '../../containers/backpack.jsx';
import BrowserModal from '../browser-modal/browser-modal.jsx';
import TipsLibrary from '../../containers/tips-library.jsx';
import Cards from '../../containers/cards.jsx';
import Alerts from '../../containers/alerts.jsx';
import DragLayer from '../../containers/drag-layer.jsx';
import ConnectionModal from '../../containers/connection-modal.jsx';
import TelemetryModal from '../telemetry-modal/telemetry-modal.jsx';
import TWSettingsModal from '../../containers/tw-settings-modal.jsx';
import TWSecurityManager from '../../containers/tw-security-manager.jsx';
import TWCustomExtensionModal from '../../containers/tw-custom-extension-modal.jsx';
import NBCustomAccentModal from '../../containers/nb-custom-accent-modal.jsx';
import NBDebugger from '../../containers/nb-debugger.jsx';
import NBEditorSettingsModal from '../../containers/nb-editor-settings-modal.jsx';
import NBExtensionManagerModal from '../../containers/nb-extension-manager-modal.jsx';
import NBGitModal from '../../containers/nb-git-modal.jsx';
import NBGitProjectManager from '../../containers/nb-git-project-manager.jsx';
import NBInspectBlockModal from '../../containers/nb-inspect-block-modal.jsx';
import NBInspectThreadModal from '../../containers/nb-inspect-thread-modal.jsx';
import NBEffectParamsModal from '../../containers/nb-effect-params-modal.jsx';
import NBCommandBar from "../../containers/nb-command-bar.jsx"
import TWRestorePointManager from '../../containers/tw-restore-point-manager.jsx';
import TWFontsModal from '../../containers/tw-fonts-modal.jsx';
import TWUnknownPlatformModal from '../../containers/tw-unknown-platform-modal.jsx';
import TWInvalidProjectModal from '../../containers/tw-invalid-project-modal.jsx';

import {FIXED_WIDTH, UNCONSTRAINED_NON_STAGE_WIDTH} from '../../lib/layout-constants';
import {Theme} from '../../lib/themes';

import {isRendererSupported, isBrowserSupported} from '../../lib/tw-environment-support-prober';

import styles from './gui.css';
import addExtensionIcon from './icon--extensions.svg';
import codeIcon from '!../../lib/tw-recolor/build!./icon--code.svg';
import costumesIcon from '!../../lib/tw-recolor/build!./icon--costumes.svg';
import soundsIcon from '!../../lib/tw-recolor/build!./icon--sounds.svg';
import assetsIcon from '!../../lib/tw-recolor/build!./icon--assets.svg';
import variablesIcon from '!../../lib/tw-recolor/build!./icon--variables.svg';

import {defaultKeybinds, keybindTooltip, registerKeybind} from '../../lib/nb-keybinds.js';

const messages = defineMessages({
    addExtension: {
        id: 'gui.gui.addExtension',
        description: 'Button to add an extension in the target pane',
        defaultMessage: 'Add Extension'
    }
});

const getFullscreenBackgroundColor = () => {
    const params = new URLSearchParams(location.search);
    if (params.has('fullscreen-background')) {
        return params.get('fullscreen-background');
    }
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return '#111';
    }
    return 'white';
};

const fullscreenBackgroundColor = getFullscreenBackgroundColor();

const GUIComponent = props => {
    const {
        accountNavOpen,
        activeTabIndex,
        alertsVisible,
        assetsTabVisible,
        authorId,
        authorThumbnailUrl,
        authorUsername,
        basePath,
        backdropLibraryVisible,
        backpackHost,
        backpackVisible: _backpackVisible,
        blocksId,
        blocksTabVisible,
        cardsVisible,
        canChangeLanguage,
        canChangeTheme,
        canCreateNew,
        canEditTitle,
        canManageFiles,
        canRemix,
        canSave,
        canCreateCopy,
        canShare,
        canUseCloud,
        children,
        connectionModalVisible,
        costumeLibraryVisible,
        costumesTabVisible,
        customStageSize,
        debuggerVisible,
        enableCommunity,
        intl,
        isCreating,
        isEmbedded,
        isFullScreen,
        isPlayerOnly,
        isRtl,
        isShared,
        isWindowFullScreen,
        isTelemetryEnabled,
        isTotallyNormal,
        loading,
        logo,
        renderLogin,
        onClickAbout,
        onClickAccountNav,
        onCloseAccountNav,
        onClickDesktopSettings,
        onClickNewWindow,
        onClickPackager,
        onLogOut,
        onOpenRegistration,
        onToggleLoginOpen,
        onActivateCostumesTab,
        onActivateSoundsTab,
        onActivateAssetsTab,
        onActivateVariablesTab,
        onActivateTab,
        onClickLogo,
        onEditorSettings,
        onExtensionButtonClick,
        onOpenCustomExtensionModal,
        onOpenDebugger,
        onProjectTelemetryEvent,
        onRequestCloseBackdropLibrary,
        onRequestCloseCostumeLibrary,
        onRequestCloseTelemetryModal,
        onSeeCommunity,
        onShare,
        onShowPrivacyPolicy,
        onStartSelectingFileUpload,
        onStartSelectingGitProject,
        onInitializeGitProject,
        onTelemetryModalCancel,
        onTelemetryModalOptIn,
        onTelemetryModalOptOut,
        securityManager,
        showComingSoon,
        showOpenFilePicker,
        showSaveFilePicker,
        soundsTabVisible,
        targetIsStage,
        telemetryModalVisible,
        theme,
        tipsLibraryVisible,
        settingsModalVisible,
        customExtensionModalVisible,
        customAccentModalVisible,
        editorSettingsModalVisible,
        extensionManagerModalVisible,
        inspectBlockModalVisible,
        inspectThreadModalVisible,
        fontsModalVisible,
        unknownPlatformModalVisible,
        invalidProjectModalVisible,
        commandBarVisible,
        variablesTabVisible,
        gitModalVisible,
        vm,
        ...componentProps
    } = omit(props, 'dispatch');
    if (children) {
        return <Box {...componentProps}>{children}</Box>;
    }
    const backpackVisible = (_backpackVisible ?? true) && !props.preferences['hide-backpack'];
    const feedbackVisible = !props.preferences['hide-feedback'];
    const hiddenTabs = props.preferences['hidden-tabs'] || [];
    useEffect(() => vm.setCompilerOptions({
        enabled: !props.preferences['disable-compiler']
    }), []);

    if (typeof props.preferences['modal-open-animation'] === "undefined") props.onSetPreference('modal-open-animation', true);


    const tabClassNames = {
        tabs: styles.tabs,
        tab: classNames(tabStyles.reactTabsTab, styles.tab),
        tabList: classNames(tabStyles.reactTabsTabList, styles.tabList),
        tabPanel: classNames(tabStyles.reactTabsTabPanel, styles.tabPanel),
        tabPanelSelected: classNames(tabStyles.reactTabsTabPanelSelected, styles.isSelected),
        tabSelected: classNames(tabStyles.reactTabsTabSelected, styles.isSelected)
    };

    const unconstrainedWidth = (
        UNCONSTRAINED_NON_STAGE_WIDTH +
        FIXED_WIDTH +
        Math.max(0, customStageSize.width - FIXED_WIDTH)
    );

    // shh
    window.addEventListener("mousemove", (e) => {
        window.mouseCoords = {
            x: e.clientX,
            y: e.clientY
        };
    });

    registerKeybind(
        props.preferences['keybind-tab-code'] ?? defaultKeybinds['tab-code'],
        () => props.onActivateTab(0)
    );

    registerKeybind(
        props.preferences['keybind-tab-costumes'] ?? defaultKeybinds['tab-costumes'],
        () => props.onActivateTab(1)
    );

    registerKeybind(
        props.preferences['keybind-tab-sounds'] ?? defaultKeybinds['tab-sounds'],
        () => props.onActivateTab(2)
    );

    registerKeybind(
        props.preferences['keybind-tab-assets'] ?? defaultKeybinds['tab-assets'],
        () => props.onActivateTab(3)
    );

    registerKeybind(
        props.preferences['keybind-tab-variables'] ?? defaultKeybinds['tab-variables'],
        () => props.onActivateTab(4)
    );

    registerKeybind(
        props.preferences['keybind-open-debugger'] ?? defaultKeybinds['open-debugger'],
        onOpenDebugger
    );

    registerKeybind(
        props.preferences['keybind-open-editor-settings'] ?? defaultKeybinds['open-editor-settings'],
        onEditorSettings
    );

    registerKeybind(
        props.preferences['keybind-open-extensions'] ?? defaultKeybinds['open-extensions'],
        onExtensionButtonClick
    );

    registerKeybind(
        props.preferences['keybind-open-extension-manager'] ?? defaultKeybinds['open-extension-manager'],
        props.onOpenExtensionManager
    );

    registerKeybind(
        props.preferences['keybind-open-project-settings'] ?? defaultKeybinds['open-open-project-settings'],
        props.onOpenProjectSettings
    );

    registerKeybind(
        props.preferences['keybind-open-source-control'] ?? defaultKeybinds['open-source-control'],
        props.onOpenGitModal
    );

    registerKeybind(
        props.preferences['keybind-open-command-bar'] ?? defaultKeybinds['open-command-bar'],
        props.onOpenCommandBar
    );

    registerKeybind(
        props.preferences['keybind-peek-at-workspace'] ?? defaultKeybinds['peek-at-workspace'],
        props.onPeekAtWorkspace
    );

    registerKeybind(
        props.preferences['keybind-create-comment'] ?? defaultKeybinds['create-comment'],
        () => {
        const ws = window.Blockly.getMainWorkspace();
        const goog = window.Blockly.goog;
        const Blockly = window.ScratchBlocks;
        // Helper function to create and position a comment correctly based on the
        // location of the mouse event.
        var addWsComment = function() {
            // Disable events while this comment is getting created
            // so that we can fire a single create event for this comment
            // at the end (instead of CommentCreate followed by CommentMove,
            // which results in unexpected undo behavior).
            var disabled = false;
            if (Blockly.Events.isEnabled()) {
            Blockly.Events.disable();
            disabled = true;
            }
            var comment = new Blockly.WorkspaceCommentSvg(
                ws, '', Blockly.WorkspaceCommentSvg.DEFAULT_SIZE,
                Blockly.WorkspaceCommentSvg.DEFAULT_SIZE, false);

            var injectionDiv = ws.getInjectionDiv();
            // Bounding rect coordinates are in client coordinates, meaning that they
            // are in pixels relative to the upper left corner of the visible browser
            // window.  These coordinates change when you scroll the browser window.
            var boundingRect = injectionDiv.getBoundingClientRect();

            // The client coordinates offset by the injection div's upper left corner.
            var clientOffsetPixels = new goog.math.Coordinate(
                window.mouseCoords.x - boundingRect.left - (135 / 2), window.mouseCoords.y - boundingRect.top - (21 / 2));

            // The offset in pixels between the main workspace's origin and the upper
            // left corner of the injection div.
            var mainOffsetPixels = ws.getOriginOffsetInPixels();

            // The position of the new comment in pixels relative to the origin of the
            // main workspace.
            var finalOffsetPixels = goog.math.Coordinate.difference(clientOffsetPixels,
                mainOffsetPixels);

            // The position of the new comment in main workspace coordinates.
            var finalOffsetMainWs = finalOffsetPixels.scale(1 / ws.scale);

            var commentX = finalOffsetMainWs.x;
            var commentY = finalOffsetMainWs.y;
            comment.moveBy(commentX, commentY);
            if (ws.rendered) {
            comment.initSvg();
            comment.render(false);
            comment.select();
            }
            if (disabled) {
            Blockly.Events.enable();
            }
            Blockly.WorkspaceComment.fireCreateEvent(comment);
        };
        addWsComment();
    });

    registerKeybind(
        props.preferences['keybind-create-group'] ?? defaultKeybinds['create-group'],
        () => {
        const ws = window.Blockly.getMainWorkspace();
        const goog = window.Blockly.goog;
        const Blockly = window.ScratchBlocks;

        let rect = ws.getInjectionDiv().getBoundingClientRect();
        let point = new goog.math.Coordinate(
            window.mouseCoords.x - rect.left - (240 / 2),
            window.mouseCoords.y - rect.top - (21 / 2)
        );
        let position = goog.math.Coordinate.difference(
            point, ws.getOriginOffsetInPixels()).scale(1 / ws.scale);
        Blockly.Group.fromJSON(ws, {
            title: 'Group',
            x: position.x,
            y: position.y,
            width: 360,
            height: 240
        }, true);
    });

    registerKeybind(
        props.preferences['keybind-block-zoom-in'] ?? defaultKeybinds['block-zoom-in'],
        () => {
            Blockly.getMainWorkspace().zoomCenter(1);
        }
    );

    registerKeybind(
        props.preferences['keybind-block-zoom-out'] ?? defaultKeybinds['block-zoom-out'],
        () => {
            Blockly.getMainWorkspace().zoomCenter(-1);
        }
    );

    registerKeybind(props.preferences['keybind-package-project'] ?? defaultKeybinds['package-project'], onClickPackager);

    const [resizingStage, setResizingStage] = useState(false);
    const [stageSize, setStageSize] = useState(480);

    registerKeybind(
        props.preferences['keybind-hide-stage'] ?? defaultKeybinds['hide-stage'],
        () => setStageSize(stageSize ? 0 : 480)
    );

    return (<MediaQuery minWidth={unconstrainedWidth}>{() => {

        const alwaysEnabledModals = (
            <React.Fragment>
                <TWSecurityManager securityManager={securityManager} />
                <TWRestorePointManager />
                <NBGitProjectManager />
                {settingsModalVisible && <TWSettingsModal />}
                {customExtensionModalVisible && <TWCustomExtensionModal />}
                {customAccentModalVisible && <NBCustomAccentModal />}
                {editorSettingsModalVisible && <NBEditorSettingsModal />}
                {extensionManagerModalVisible && <NBExtensionManagerModal />}
                {inspectBlockModalVisible && <NBInspectBlockModal />}
                {inspectThreadModalVisible && <NBInspectThreadModal />}
                <NBEffectParamsModal />
                {fontsModalVisible && <TWFontsModal />}
                {unknownPlatformModalVisible && <TWUnknownPlatformModal />}
                {invalidProjectModalVisible && <TWInvalidProjectModal />}
                {gitModalVisible && <NBGitModal />}
            </React.Fragment>
        );

        return isPlayerOnly ? (
            <React.Fragment>
                {/* TW: When the window is fullscreen, use an element to display the background color */}
                {/* The default color for transparency is inconsistent between browsers and there isn't an existing */}
                {/* element for us to style that fills the entire screen. */}
                {isWindowFullScreen ? (
                    <div
                        className={styles.fullscreenBackground}
                        style={{
                            backgroundColor: fullscreenBackgroundColor
                        }}
                    />
                ) : null}
                <StageWrapper
                    isPlayerOnly
                    isFullScreen={isFullScreen}
                    isEmbedded={isEmbedded}
                    isRendererSupported={isRendererSupported()}
                    isRtl={isRtl}
                    loading={loading}
                    stageSize={FIXED_WIDTH}
                    setStageSize={setStageSize}
                    preferences={props.preferences}
                    vm={vm}
                >
                    {alertsVisible ? (
                        <Alerts className={styles.alertsContainer} />
                    ) : null}
                </StageWrapper>
                {alwaysEnabledModals}
            </React.Fragment>
        ) : (
            <Box
                className={styles.pageWrapper}
                dir={isRtl ? 'rtl' : 'ltr'}
                style={{
                    cursor: resizingStage ? 'e-resize' :
                        props.isDraggingAsset ? 'grabbing' :
                        null
                }}
                // eslint-disable-next-line react/jsx-no-bind
                onMouseUp={() => setResizingStage(false)}
                // eslint-disable-next-line react/jsx-no-bind
                onMouseMove={event => resizingStage && (() => {
                    // 14 to place the cursor on the resize bar
                    // eslint-disable-next-line no-negated-condition, no-extra-boolean-cast
                    let width = !!props.preferences['stage-left'] !== isRtl ?
                        event.clientX - 14 :
                        document.body.offsetWidth - event.clientX - 14;
                    if (width < 100) width = 0;
                    else width = Math.max(Math.min(width, window.innerWidth - 616), 270);
                    setStageSize(width);
                })()}
                {...componentProps}
            >
                {alwaysEnabledModals}
                {telemetryModalVisible ? (
                    <TelemetryModal
                        isRtl={isRtl}
                        isTelemetryEnabled={isTelemetryEnabled}
                        onCancel={onTelemetryModalCancel}
                        onOptIn={onTelemetryModalOptIn}
                        onOptOut={onTelemetryModalOptOut}
                        onRequestClose={onRequestCloseTelemetryModal}
                        onShowPrivacyPolicy={onShowPrivacyPolicy}
                    />
                ) : null}
                {loading ? (
                    <Loader isFullScreen />
                ) : null}
                {isCreating ? (
                    <Loader
                        isFullScreen
                        messageId="gui.loader.creating"
                    />
                ) : null}
                {isBrowserSupported() ? null : (
                    <BrowserModal
                        isRtl={isRtl}
                        onClickDesktopSettings={onClickDesktopSettings}
                    />
                )}
                {commandBarVisible ? (
                    <NBCommandBar />
                ) : null}
                {tipsLibraryVisible ? (
                    <TipsLibrary />
                ) : null}
                {cardsVisible ? (
                    <Cards />
                ) : null}
                {alertsVisible ? (
                    <Alerts className={styles.alertsContainer} />
                ) : null}
                {connectionModalVisible ? (
                    <ConnectionModal
                        vm={vm}
                    />
                ) : null}
                {costumeLibraryVisible ? (
                    <CostumeLibrary
                        vm={vm}
                        onRequestClose={onRequestCloseCostumeLibrary}
                    />
                ) : null}
                {backdropLibraryVisible ? (
                    <BackdropLibrary
                        vm={vm}
                        onRequestClose={onRequestCloseBackdropLibrary}
                    />
                ) : null}
                {debuggerVisible ? (
                    <NBDebugger />
                ) : null}
                <MenuBar
                    accountNavOpen={accountNavOpen}
                    authorId={authorId}
                    authorThumbnailUrl={authorThumbnailUrl}
                    authorUsername={authorUsername}
                    canChangeLanguage={canChangeLanguage}
                    canChangeTheme={canChangeTheme}
                    canCreateCopy={canCreateCopy}
                    canCreateNew={canCreateNew}
                    canEditTitle={canEditTitle}
                    canManageFiles={canManageFiles}
                    canRemix={canRemix}
                    canSave={canSave}
                    canShare={canShare}
                    className={styles.menuBarPosition}
                    enableCommunity={enableCommunity}
                    feedbackVisible={feedbackVisible}
                    isShared={isShared}
                    isTotallyNormal={isTotallyNormal}
                    logo={logo}
                    renderLogin={renderLogin}
                    showComingSoon={showComingSoon}
                    showOpenFilePicker={showOpenFilePicker}
                    showSaveFilePicker={showSaveFilePicker}
                    onClickAbout={onClickAbout}
                    onClickAccountNav={onClickAccountNav}
                    onClickDesktopSettings={onClickDesktopSettings}
                    onClickNewWindow={onClickNewWindow}
                    onClickPackager={onClickPackager}
                    onClickLogo={onClickLogo}
                    onCloseAccountNav={onCloseAccountNav}
                    onLogOut={onLogOut}
                    onOpenRegistration={onOpenRegistration}
                    onProjectTelemetryEvent={onProjectTelemetryEvent}
                    onSeeCommunity={onSeeCommunity}
                    onShare={onShare}
                    onStartSelectingFileUpload={onStartSelectingFileUpload}
                    onStartSelectingGitProject={onStartSelectingGitProject}
                    onInitializeGitProject={onInitializeGitProject}
                    onToggleLoginOpen={onToggleLoginOpen}
                />
                <Box className={styles.bodyWrapper}>
                    <Box
                        className={classNames(styles.flexWrapper, stageSize === 0 ? styles.stageHidden : null,
                            props.preferences['stage-left'] ? styles.stageLeft : null)}
                    >
                        <Box className={styles.editorWrapper}>
                            <Tabs
                                forceRenderTabPanel
                                className={tabClassNames.tabs}
                                selectedIndex={activeTabIndex}
                                selectedTabClassName={tabClassNames.tabSelected}
                                selectedTabPanelClassName={tabClassNames.tabPanelSelected}
                                onSelect={onActivateTab}
                            >
                                <TabList
                                    className={
                                        classNames(
                                            tabClassNames.tabList,
                                            {
                                                [styles.compact]: props.preferences['compact-tabs'],
                                                [styles.leftHiddenOffset]: stageSize === 0 &&
                                                    props.preferences['stage-left'],
                                                [styles.debuggerEnabled]: stageSize === 0 &&
                                                    props.preferences['stage-left'] &&
                                                    props.preferences['enable-debugger']
                                            }
                                        )
                                    }
                                >
                                    <Tab
                                        className={tabClassNames.tab}
                                        style={hiddenTabs.includes(0) ? {display: 'none'} : null}
                                    >
                                        <img
                                            draggable={false}
                                            src={codeIcon()}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Code"
                                            description="Button to get to the code panel"
                                            id="gui.gui.codeTab"
                                        />
                                    </Tab>
                                    <Tab
                                        className={tabClassNames.tab}
                                        onClick={onActivateCostumesTab}
                                        style={hiddenTabs.includes(1) ? {display: 'none'} : null}
                                    >
                                        <img
                                            draggable={false}
                                            src={costumesIcon()}
                                        />
                                        {targetIsStage ? (
                                            <FormattedMessage
                                                defaultMessage="Backdrops"
                                                description="Button to get to the backdrops panel"
                                                id="gui.gui.backdropsTab"
                                            />
                                        ) : (
                                            <FormattedMessage
                                                defaultMessage="Costumes"
                                                description="Button to get to the costumes panel"
                                                id="gui.gui.costumesTab"
                                            />
                                        )}
                                    </Tab>
                                    <Tab
                                        className={tabClassNames.tab}
                                        onClick={onActivateSoundsTab}
                                        style={hiddenTabs.includes(2) ? {display: 'none'} : null}
                                    >
                                        <img
                                            draggable={false}
                                            src={soundsIcon()}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Sounds"
                                            description="Button to get to the sounds panel"
                                            id="gui.gui.soundsTab"
                                        />
                                    </Tab>
                                    <Tab
                                        className={tabClassNames.tab}
                                        onClick={onActivateAssetsTab}
                                        style={hiddenTabs.includes(3) ? {display: 'none'} : null}
                                    >
                                        <img
                                            draggable={false}
                                            src={assetsIcon()}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Assets"
                                            description="Button to get to the assets panel"
                                            id="gui.gui.assetsTab"
                                        />
                                    </Tab>
                                    <Tab
                                        className={tabClassNames.tab}
                                        onClick={onActivateVariablesTab}
                                        style={hiddenTabs.includes(4) ? {display: 'none'} : null}
                                    >
                                        <img
                                            draggable={false}
                                            src={variablesIcon()}
                                        />
                                        <FormattedMessage
                                            defaultMessage="Variables"
                                            description="Button to get to the variables panel"
                                            id="gui.gui.variablesTab"
                                        />
                                    </Tab>
                                </TabList>
                                <TabPanel
                                    className={tabClassNames.tabPanel}
                                    style={hiddenTabs.includes(0) ? {display: 'none'} : null}
                                >
                                    <Box className={styles.blocksWrapper}>
                                        <Blocks
                                            key={`${blocksId}/${theme.id}`}
                                            canUseCloud={canUseCloud}
                                            grow={1}
                                            isVisible={blocksTabVisible}
                                            options={{
                                                media: `${basePath}static/${theme.getBlocksMediaFolder()}/`
                                            }}
                                            stageSize={stageSize}
                                            onOpenCustomExtensionModal={onOpenCustomExtensionModal}
                                            theme={theme}
                                            vm={vm}
                                        />
                                    </Box>
                                    <Box className={styles.extensionButtonContainer}>
                                        <button
                                            className={styles.extensionButton}
                                            title={keybindTooltip(
                                                intl.formatMessage(messages.addExtension),
                                                props.preferences['keybind-open-extensions'] ?? defaultKeybinds['open-extensions']
                                            )}
                                            onClick={onExtensionButtonClick}
                                        >
                                            <img
                                                className={styles.extensionButtonIcon}
                                                draggable={false}
                                                src={addExtensionIcon}
                                            />
                                        </button>
                                    </Box>
                                    <Box className={styles.watermark}>
                                        <Watermark />
                                    </Box>
                                </TabPanel>
                                <TabPanel
                                    className={tabClassNames.tabPanel}
                                    style={hiddenTabs.includes(1) ? {display: 'none'} : null}
                                >
                                    {costumesTabVisible ? <CostumeTab
                                        vm={vm}
                                    /> : null}
                                </TabPanel>
                                <TabPanel className={tabClassNames.tabPanel}>
                                    {soundsTabVisible ? <SoundTab
                                        vm={vm}
                                        preferences={props.preferences}
                                    /> : null}
                                </TabPanel>
                                <TabPanel
                                    className={tabClassNames.tabPanel}
                                    style={hiddenTabs.includes(3) ? {display: 'none'} : null}
                                >
                                    {assetsTabVisible ? <AssetTab vm={vm} /> : null}
                                </TabPanel>
                                <TabPanel
                                    className={tabClassNames.tabPanel}
                                    style={hiddenTabs.includes(4) ? {display: 'none'} : null}
                                >
                                    {variablesTabVisible ? <VariableManager vm={vm} /> : null}
                                </TabPanel>
                            </Tabs>
                            {backpackVisible ? (
                                <Backpack
                                    host={backpackHost}
                                    preferences={props.preferences}
                                />
                            ) : null}
                        </Box>

                        <Box
                            className={styles.stageResize}
                            // eslint-disable-next-line react/jsx-no-bind
                            onMouseDown={event => {
                                event.preventDefault();
                                setResizingStage(true);
                            }}
                            // eslint-disable-next-line react/jsx-no-bind
                            onDoubleClick={() => setStageSize(480)}
                        />

                        <Box className={styles.stageAndTargetWrapper}>
                            <StageWrapper
                                isFullScreen={isFullScreen}
                                isRendererSupported={isRendererSupported()}
                                isRtl={isRtl}
                                stageSize={stageSize}
                                setStageSize={setStageSize}
                                preferences={props.preferences}
                                vm={vm}
                            />
                            <Box className={styles.targetWrapper}>
                                <TargetPane
                                    stageSize={stageSize}
                                    vm={vm}
                                />
                            </Box>
                        </Box>
                    </Box>
                </Box>
                <DragLayer />
            </Box>
        );
    }}</MediaQuery>);
};

GUIComponent.propTypes = {
    accountNavOpen: PropTypes.bool,
    activeTabIndex: PropTypes.number,
    authorId: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    authorThumbnailUrl: PropTypes.string,
    authorUsername: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    backdropLibraryVisible: PropTypes.bool,
    backpackHost: PropTypes.string,
    backpackVisible: PropTypes.bool,
    basePath: PropTypes.string,
    blocksTabVisible: PropTypes.bool,
    blocksId: PropTypes.string,
    canChangeLanguage: PropTypes.bool,
    canChangeTheme: PropTypes.bool,
    canCreateCopy: PropTypes.bool,
    canCreateNew: PropTypes.bool,
    canEditTitle: PropTypes.bool,
    canManageFiles: PropTypes.bool,
    canRemix: PropTypes.bool,
    canSave: PropTypes.bool,
    canShare: PropTypes.bool,
    canUseCloud: PropTypes.bool,
    cardsVisible: PropTypes.bool,
    children: PropTypes.node,
    costumeLibraryVisible: PropTypes.bool,
    costumesTabVisible: PropTypes.bool,
    customStageSize: PropTypes.shape({
        width: PropTypes.number,
        height: PropTypes.number
    }),
    enableCommunity: PropTypes.bool,
    intl: intlShape.isRequired,
    isCreating: PropTypes.bool,
    isDraggingAsset: PropTypes.bool,
    isEmbedded: PropTypes.bool,
    isFullScreen: PropTypes.bool,
    isPlayerOnly: PropTypes.bool,
    isRtl: PropTypes.bool,
    isShared: PropTypes.bool,
    isWindowFullScreen: PropTypes.bool,
    isTotallyNormal: PropTypes.bool,
    loading: PropTypes.bool,
    logo: PropTypes.string,
    onActivateCostumesTab: PropTypes.func,
    onActivateSoundsTab: PropTypes.func,
    onActivateAssetsTab: PropTypes.func,
    onActivateVariablesTab: PropTypes.func,
    onActivateTab: PropTypes.func,
    onClickAccountNav: PropTypes.func,
    onClickDesktopSettings: PropTypes.func,
    onClickNewWindow: PropTypes.func,
    onClickPackager: PropTypes.func,
    onClickLogo: PropTypes.func,
    onCloseAccountNav: PropTypes.func,
    onExtensionButtonClick: PropTypes.func,
    onOpenCustomExtensionModal: PropTypes.func,
    onOpenDebugger: PropTypes.func,
    onLogOut: PropTypes.func,
    onOpenRegistration: PropTypes.func,
    onRequestCloseBackdropLibrary: PropTypes.func,
    onRequestCloseCostumeLibrary: PropTypes.func,
    onRequestCloseTelemetryModal: PropTypes.func,
    onSeeCommunity: PropTypes.func,
    onShare: PropTypes.func,
    onShowPrivacyPolicy: PropTypes.func,
    onStartSelectingFileUpload: PropTypes.func,
    onStartSelectingGitProject: PropTypes.func,
    onInitializeGitProject: PropTypes.func,
    onTabSelect: PropTypes.func,
    onTelemetryModalCancel: PropTypes.func,
    onTelemetryModalOptIn: PropTypes.func,
    onTelemetryModalOptOut: PropTypes.func,
    onToggleLoginOpen: PropTypes.func,
    preferences: PropTypes.object,
    renderLogin: PropTypes.func,
    securityManager: PropTypes.shape({}),
    showComingSoon: PropTypes.bool,
    showOpenFilePicker: PropTypes.func,
    showSaveFilePicker: PropTypes.func,
    soundsTabVisible: PropTypes.bool,
    targetIsStage: PropTypes.bool,
    telemetryModalVisible: PropTypes.bool,
    theme: PropTypes.instanceOf(Theme),
    tipsLibraryVisible: PropTypes.bool,
    settingsModalVisible: PropTypes.bool,
    customExtensionModalVisible: PropTypes.bool,
    customAccentModalVisible: PropTypes.bool,
    editorSettingsModalVisible: PropTypes.bool,
    extensionManagerModalVisible: PropTypes.bool,
    inspectBlockModalVisible: PropTypes.bool,
    inspectThreadModalVisible: PropTypes.bool,
    fontsModalVisible: PropTypes.bool,
    unknownPlatformModalVisible: PropTypes.bool,
    invalidProjectModalVisible: PropTypes.bool,
    variablesTabVisible: PropTypes.bool,
    gitModalVisible: PropTypes.bool,
    vm: PropTypes.instanceOf(VM).isRequired
};
GUIComponent.defaultProps = {
    backpackHost: null,
    backpackVisible: false,
    basePath: './',
    blocksId: 'original',
    canChangeLanguage: true,
    canChangeTheme: true,
    canCreateNew: false,
    canEditTitle: false,
    canManageFiles: true,
    canRemix: false,
    canSave: false,
    canCreateCopy: false,
    canShare: false,
    canUseCloud: false,
    enableCommunity: false,
    isCreating: false,
    isShared: false,
    isTotallyNormal: false,
    loading: false,
    showComingSoon: false
};

const mapStateToProps = state => ({
    customStageSize: state.scratchGui.customStageSize,
    isWindowFullScreen: state.scratchGui.tw.isWindowFullScreen,
    // This is the button's mode, as opposed to the actual current state
    blocksId: state.scratchGui.timeTravel.year.toString(),
    theme: state.scratchGui.theme.theme,
    preferences: state.scratchGui.preferences
});

export default injectIntl(connect(
    mapStateToProps
)(GUIComponent));
