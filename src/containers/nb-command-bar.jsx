import React from 'react';
import bindAll from 'lodash.bindall';
import {defineMessages, injectIntl} from 'react-intl';
import CommandBarComponent from '../components/nb-command-bar/command-bar.jsx';

import {connect} from 'react-redux';
import { openBackdropLibrary, openCostumeLibrary, openCustomAccentModal, openEditorSettingsModal, openExtensionLibrary, openExtensionManagerModal, openGitModal, openRestorePointModal, openSettingsModal, openSoundLibrary, openSpriteLibrary } from '../reducers/modals.js';
import { openDebugger } from '../reducers/debugger.js';
import { activateTab } from '../reducers/editor-tab.js';
import { defaultKeybinds } from '../lib/nb-keybinds.js';
import isScratchDesktop from '../lib/isScratchDesktop.js';

const messages = defineMessages({
    showCommands: {
        defaultMessage: 'Show and Run Commands',
        id: 'nb.commandBar.showCommands'
    },

    openBackdropLibrary: {
        defaultMessage: 'Add Backdrop from Library',
        id: 'nb.commands.openBackdropLibrary'
    },
    openCostumeLibrary: {
        defaultMessage: 'Add Costume from Library',
        id: 'nb.commands.openCostumeLibrary'
    },
    openDebugger: {
        defaultMessage: 'Open Debugger',
        id: 'nb.commands.openDebugger'
    },
    openExtensionLibrary: {
        defaultMessage: 'Add Extension',
        id: 'nb.commands.openExtensionLibrary'
    },
    openSoundLibrary: {
        defaultMessage: 'Add Sound from Library',
        id: 'nb.commands.openSoundLibrary'
    },
    openSpriteLibrary: {
        defaultMessage: 'Add Sprite from Library',
        id: 'nb.commands.openSpriteLibrary'
    },
    openEditorSettings: {
        defaultMessage: 'Open Editor Settings',
        id: 'nb.commands.openEditorSettings'
    },
    editorSettingsGeneral: {
        defaultMessage: 'Editor Settings: General',
        id: 'nb.commands.editorSettingsGeneral'
    },
    editorSettingsSecurity: {
        defaultMessage: 'Editor Settings: Security',
        id: 'nb.commands.editorSettingsSecurity'
    },
    editorSettingsAddons: {
        defaultMessage: 'Editor Settings: Addons',
        id: 'nb.commands.editorSettingsAddons'
    },
    editorSettingsDisplay: {
        defaultMessage: 'Editor Settings: Display',
        id: 'nb.commands.editorSettingsDisplay'
    },
    editorSettingsCode: {
        defaultMessage: 'Editor Settings: Code',
        id: 'nb.commands.editorSettingsCode'
    },
    editorSettingsPaint: {
        defaultMessage: 'Editor Settings: Paint',
        id: 'nb.commands.editorSettingsPaint'
    },
    editorSettingsSound: {
        defaultMessage: 'Editor Settings: Sound',
        id: 'nb.commands.editorSettingsSound'
    },
    editorSettingsKeymap: {
        defaultMessage: 'Editor Settings: Keymap',
        id: 'nb.commands.editorSettingsKeymap'
    },
    openExtensionManager: {
        defaultMessage: 'Open Extension Manager',
        id: 'nb.commands.openExtensionManager'
    },
    openProjectSettings: {
        defaultMessage: 'Open Project Settings',
        id: 'nb.commands.openProjectSettings'
    },
    openSourceControl: {
        defaultMessage: 'Open Source Control',
        id: 'nb.commands.openSourceControl'
    },
    reloadWindow: {
        defaultMessage: 'Reload Window',
        id: 'nb.commands.reloadWindow'
    },
    toggleTurboMode: {
        defaultMessage: 'Runtime: Toggle Turbo Mode',
        id: 'nb.commands.toggleTurboMode'
    },
    openRestorePoints: {
        defaultMessage: 'Open Restore Points',
        id: 'nb.commands.openRestorePoints'
    },
    openCustomAccents: {
        defaultMessage: 'Open Custom Accent Manager',
        id: 'nb.commands.openCustomAccents'
    },
    openDocs: {
        defaultMessage: 'Open Documentation',
        id: 'nb.commands.openDocs'
    },
    openPackager: {
        defaultMessage: 'Package Project',
        id: 'nb.commands.openPackager'
    },
    tabCode: {
        defaultMessage: 'View: Code Tab',
        id: 'nb.commands.tabCode'
    },
    tabCostumes: {
        defaultMessage: 'View: Costumes/Backdrops Tab',
        id: 'nb.commands.tabCostumes'
    },
    tabSounds: {
        defaultMessage: 'View: Sounds Tab',
        id: 'nb.commands.tabSounds'
    },
    tabAssets: {
        defaultMessage: 'View: Assets Tab',
        id: 'nb.commands.tabAssets'
    },
    tabVariables: {
        defaultMessage: 'View: Variables Tab',
        id: 'nb.commands.tabVariables'
    },
    focusSprite: {
        defaultMessage: 'Sprites: Switch to {name}',
        id: 'nb.commands.focusSprite'
    },
    focusStage: {
        defaultMessage: 'Sprites: Switch to Stage',
        id: 'nb.commands.focusStage'
    },
    hideSprite: {
        defaultMessage: 'Sprites: Hide {name}',
        id: 'nb.commands.hideSprite'
    },
    showSprite: {
        defaultMessage: 'Sprites: Show {name}',
        id: 'nb.commands.showSprite'
    },
    startProject: {
        defaultMessage: 'Runtime: Start Project',
        id: 'nb.commands.startProject'
    },
    pauseProject: {
        defaultMessage: 'Runtime: Pause Project',
        id: 'nb.commands.pauseProject'
    },
    resumeProject: {
        defaultMessage: 'Runtime: Resume Project',
        id: 'nb.commands.resumeProject'
    },
    stopProject: {
        defaultMessage: 'Runtime: Stop Project',
        id: 'nb.commands.stopProject'
    },
});

class CommandBar extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleQuery',
            'handleSelectUp',
            'handleSelectDown',
            'handleKeyDown',
            'handleCarousel',
            'handleClose',
            'getResults',
            'inputRef'
        ]);
        this.state = {
            query: '',
            results: [],
            selected: 0,
            inputElement: null,
            isExpanded: false,
            carouselIndex: 0
        };
    }
    componentDidUpdate (_, prevState) {
        const selected = this.state.results[this.state.selected];
        if (prevState.carouselIndex !== this.state.carouselIndex && selected?.isBlock) {
            selected.onClick();
        }
    }
    getBlocks () {
        const topBlocks = window.ScratchBlocks.getMainWorkspace().getTopBlocks();
        const blocks = [...topBlocks];
        for (const topBlock of topBlocks) {
            let children = topBlock.getDescendants?.();
            if (children) {
                for (const block of children) {
                    if (['data_variable', 'data_listcontents', 'data_tablecontents'].includes(block.type)) {
                        blocks.push(block);
                    }
                }
            }
        }
        return blocks.sort((a, b) => a.type > b.type);
    }
    getCommands () {
        const cmds = [
            {
                message: messages.openBackdropLibrary,
                onClick: this.props.onOpenBackdropLibrary
            },
            {
                message: messages.openCostumeLibrary,
                onClick: this.props.onOpenCostumeLibrary
            },
            {
                message: messages.openDebugger,
                onClick: this.props.onOpenDebugger,
                keybind: this.props.preferences['keybind-open-debugger'] ?? defaultKeybinds['open-debugger']
            },
            {
                message: messages.openExtensionLibrary,
                onClick: this.props.onOpenExtensionLibrary,
                keybind: this.props.preferences['keybind-open-extensions'] ?? defaultKeybinds['open-extensions']
            },
            {
                message: messages.openSoundLibrary,
                onClick: this.props.onOpenSoundLibrary
            },
            {
                message: messages.openSpriteLibrary,
                onClick: this.props.onOpenSpriteLibrary
            },
            {
                message: messages.openEditorSettings,
                onClick: this.props.onOpenEditorSettings,
                keybind: this.props.preferences['keybind-open-editor-settings'] ?? defaultKeybinds['open-editor-settings']
            },
            {
                message: messages.editorSettingsGeneral,
                onClick: this.props.onOpenEditorSettingsGeneral
            },
            {
                message: messages.editorSettingsSecurity,
                onClick: this.props.onOpenEditorSettingsSecurity
            },
            {
                message: messages.editorSettingsAddons,
                onClick: this.props.onOpenEditorSettingsAddons
            },
            {
                message: messages.editorSettingsDisplay,
                onClick: this.props.onOpenEditorSettingsDisplay
            },
            {
                message: messages.editorSettingsCode,
                onClick: this.props.onOpenEditorSettingsCode
            },
            {
                message: messages.editorSettingsPaint,
                onClick: this.props.onOpenEditorSettingsPaint
            },
            {
                message: messages.editorSettingsSound,
                onClick: this.props.onOpenEditorSettingsSound
            },
            {
                message: messages.editorSettingsKeymap,
                onClick: this.props.onOpenEditorSettingsKeymap
            },
            {
                message: messages.openExtensionManager,
                onClick: this.props.onOpenExtensionManager,
                keybind: this.props.preferences['keybind-open-extension-manager'] ?? defaultKeybinds['open-extension-manager']
            },
            {
                message: messages.openProjectSettings,
                onClick: this.props.onOpenProjectSettings,
                keybind: this.props.preferences['keybind-open-project-settings'] ?? defaultKeybinds['open-project-settings']
            },
            {
                message: messages.reloadWindow,
                onClick: () => location.reload(),
                keybind: {
                    ctrl: true,
                    key: 'r'
                }
            },
            {
                message: messages.toggleTurboMode,
                onClick: () => this.props.vm.setTurboMode(!this.props.turboMode)
            },
            {
                message: messages.openRestorePoints,
                onClick: this.props.onOpenRestorePoints
            },
            {
                message: messages.openCustomAccents,
                onClick: this.props.onOpenCustomAccents
            },
            {
                message: messages.openDocs,
                onClick: () => window.open('https://docs.nitrobolt.org'),
            },
            {
                message: messages.openPackager,
                onClick: () => window.open('https://packager.nitrobolt.org/?import_from='.concat(location.protocol, '//', location.host)),
                keybind: this.props.preferences['keybind-package-project'] ?? defaultKeybinds['package-project']
            },
            {
                message: messages.tabCode,
                onClick: this.props.onOpenCodeTab,
                keybind: this.props.preferences['keybind-tab-code'] ?? defaultKeybinds['tab-code']
            },
            {
                message: messages.tabCostumes,
                onClick: this.props.onOpenCostumesTab,
                keybind: this.props.preferences['keybind-tab-costumes'] ?? defaultKeybinds['tab-costumes']
            },
            {
                message: messages.tabSounds,
                onClick: this.props.onOpenSoundsTab,
                keybind: this.props.preferences['keybind-tab-sounds'] ?? defaultKeybinds['tab-sounds']
            },
            {
                message: messages.tabAssets,
                onClick: this.props.onOpenAssetsTab,
                keybind: this.props.preferences['keybind-tab-assets'] ?? defaultKeybinds['tab-assets']
            },
            {
                message: messages.tabVariables,
                onClick: this.props.onOpenVariablesTab,
                keybind: this.props.preferences['keybind-tab-variables'] ?? defaultKeybinds['tab-variables']
            },
            {
                message: messages.focusStage,
                onClick: () => this.props.vm.setEditingTarget(this.props.stage.id)
            },
            {
                message: messages.startProject,
                onClick: () => this.props.vm.runtime.greenFlag(),
                keybind: this.props.preferences['keybind-start-project'] ?? defaultKeybinds['start-project']
            },
            {
                message: messages.pauseProject,
                onClick: () => this.props.vm.runtime.pause(),
                keybind: this.props.preferences['keybind-pause-project'] ?? defaultKeybinds['pause-project']
            },
            {
                message: messages.resumeProject,
                onClick: () => this.props.vm.runtime.resume(),
                keybind: this.props.preferences['keybind-pause-project'] ?? defaultKeybinds['pause-project']
            },
            {
                message: messages.stopProject,
                onClick: () => this.props.vm.runtime.stopAll(),
                keybind: this.props.preferences['keybind-stop-project'] ?? defaultKeybinds['stop-project']
            },
        ];
        for (const sprite of Object.values(this.props.sprites)) {
            cmds.push({
                message: messages.focusSprite,
                onClick: () => this.props.vm.setEditingTarget(sprite.id),
                values: {
                    name: sprite.name
                }
            });
            cmds.push({
                message: messages.hideSprite,
                onClick: () => this.props.vm.postSpriteInfo({ visible: false }),
                values: {
                    name: sprite.name
                }
            });
            cmds.push({
                message: messages.showSprite,
                onClick: () => this.props.vm.postSpriteInfo({ visible: true }),
                values: {
                    name: sprite.name
                }
            });
        }
        if (isScratchDesktop()) {
            cmds.push({
                message: messages.openSourceControl,
                onClick: this.props.onOpenGit,
                keybind: this.props.preferences['keybind-open-source-control'] ?? defaultKeybinds['open-source-control']
            });
        }

        return cmds.sort((a, b) => this.props.intl.formatMessage(a.message, a.values) > this.props.intl.formatMessage(b.message, b.values));
    }
    getResults(query) {
        const wordSearch = (message, query) => {
            message = message.toLowerCase();
            if (message.includes(query)) return true;

            const queryWords = query.trim().toLowerCase().split(/\s+/);
            const messageWords = message.split(/\s+/);

            let i = 0;
            for (const word of messageWords) {
                if (word.startsWith(queryWords[i])) {
                    i++;
                }
            }

            return i === queryWords.length;
        }

        const cmds = this.getCommands();
        const blocks = this.getBlocks();
        const search = query.trim().toLowerCase();

        if (search.startsWith('>')) {
            const s = search.slice(1);
            return cmds.filter(cmd => {
                const message = this.props.intl.formatMessage(cmd?.message, cmd?.values);
                return wordSearch(message, s);
            });
        }

        const blockGroups = new Map();
        for (const b of blocks) {
            if (!b.id || !b.type) continue;

            const label = window.ScratchBlocks.ContextMenu.blockTypeToPretty(b.type, b);
            if (!wordSearch(label, query)) continue;

            if (!blockGroups.has(label)) {
                const blocks = [];
                blockGroups.set(label, {
                    message: label,
                    onClick: (selected) => {
                        if (selected) this.setState({ selected });
                        const block = blockGroups.get(label).blocks[this.state.carouselIndex];
                        window.ScratchBlocks.getMainWorkspace().centerOnBlock(block.id);
                        block.setGlowBlock(true);
                        setTimeout(() => block.setGlowBlock(false), 1000);
                    },
                    disableClose: true,
                    isBlock: true,
                    blocks,
                    color: b?.colour_
                });
            }
            blockGroups.get(label).blocks.push(b);
        }

        if (search !== '') return [...blockGroups.values()];

        return [
            {
                message: messages.showCommands,
                onClick: () => this.handleQuery('>'),
                keybind: {
                    key: '>'
                },
                disableClose: true
            },
            ...blockGroups.values()
        ];
    }
    handleQuery(query) {
        this.setState({
            query,
            results: this.getResults(query),
            selected: 0,
            isExpanded: true,
            carouselIndex: 0
        });
    }
    handleSelectUp() {
        this.setState({
            selected: this.state.selected > 0 ? this.state.selected - 1 : this.state.results.length - 1,
            carouselIndex: 0
        });
    }
    handleSelectDown() {
        this.setState({
            selected: this.state.selected < this.state.results.length - 1 ? this.state.selected + 1 : 0,
            carouselIndex: 0
        });
    }
    handleCarousel(backwards) {
        if (!backwards && this.state.carouselIndex + 1 >= this.state.results[this.state.selected].blocks?.length) {
            this.setState({
                carouselIndex: 0
            });
        } else if (backwards && this.state.carouselIndex <= 0) {
            this.setState({
                carouselIndex: this.state.results[this.state.selected].blocks?.length - 1
            });
        } else {
            this.setState({
                carouselIndex: this.state.carouselIndex + (backwards ? -1 : 1)
            });
        }
    }
    handleKeyDown(event) {
        if (event.ctrlKey || event.shiftKey || event.altKey) return;
        if (event.key === "ArrowUp") {
            event.preventDefault();
            this.handleSelectUp();
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            this.handleSelectDown();
        } else if (event.key === "ArrowLeft" && this.state.results[this.state.selected].blocks?.length > 1) {
            event.preventDefault();
            this.handleCarousel(true);
        } else if (event.key === "ArrowRight" && this.state.results[this.state.selected].blocks?.length > 1) {
            event.preventDefault();
            this.handleCarousel(false);
        } else if (event.key === "Enter") {
            const item = this.getResults(this.state.query)[this.state.selected];
            item?.onClick();
            if (!item.disableClose) this.handleClose();
        } else if (event.key === "Escape") {
            this.handleClose();
        }
    }
    handleClose() {
        this.setState({
            query: '',
            results: [],
            isExpanded: false
        });
        this.state.inputElement?.blur();
    }
    selectedRef(ref) {
        ref?.scrollIntoView(false);
    }
    inputRef(ref) {
        this.setState({
            inputElement: ref
        });
    }
    render () {
        return (
            <CommandBarComponent
                query={this.state.query}
                onQuery={this.handleQuery}
                results={this.state.results}
                carouselIndex={this.state.carouselIndex}
                onCarousel={this.handleCarousel}
                onKeyDown={this.handleKeyDown}
                selected={this.state.selected}
                selectedRef={this.selectedRef}
                inputElement={this.state.inputElement}
                inputRef={this.inputRef}
                onClose={this.handleClose}
                isExpanded={this.state.isExpanded}
                keybind={this.props.preferences['keybind-open-command-bar']}
            />
        );
    }
}

const mapStateToProps = state => ({
    preferences: state.scratchGui.preferences,
    sprites: state.scratchGui.targets.sprites,
    stage: state.scratchGui.targets.stage,
    turboMode: state.scratchGui.vmStatus.turbo,
    vm: state.scratchGui.vm
});

const mapDispatchToProps = dispatch => ({
    onOpenBackdropLibrary: () => {
        dispatch(activateTab(1));
        dispatch(openBackdropLibrary());
    },
    onOpenCostumeLibrary: () => {
        dispatch(activateTab(1));
        dispatch(openCostumeLibrary());
    },
    onOpenDebugger: () => dispatch(openDebugger()),
    onOpenExtensionLibrary: () => dispatch(openExtensionLibrary()),
    onOpenSoundLibrary: () => {
        dispatch(activateTab(2));
        dispatch(openSoundLibrary());
    },
    onOpenSpriteLibrary: () => dispatch(openSpriteLibrary()),
    onOpenEditorSettings: () => dispatch(openEditorSettingsModal()),
    onOpenEditorSettingsGeneral: () => dispatch(openEditorSettingsModal(0)),
    onOpenEditorSettingsSecurity: () => dispatch(openEditorSettingsModal(1)),
    onOpenEditorSettingsAddons: () => dispatch(openEditorSettingsModal(2)),
    onOpenEditorSettingsDisplay: () => dispatch(openEditorSettingsModal(3)),
    onOpenEditorSettingsCode: () => dispatch(openEditorSettingsModal(4)),
    onOpenEditorSettingsPaint: () => dispatch(openEditorSettingsModal(5)),
    onOpenEditorSettingsSound: () => dispatch(openEditorSettingsModal(6)),
    onOpenEditorSettingsKeymap: () => dispatch(openEditorSettingsModal(7)),
    onOpenCodeTab: () => dispatch(activateTab(0)),
    onOpenCostumesTab: () => dispatch(activateTab(1)),
    onOpenSoundsTab: () => dispatch(activateTab(2)),
    onOpenAssetsTab: () => dispatch(activateTab(3)),
    onOpenVariablesTab: () => dispatch(activateTab(4)),
    onOpenExtensionManager: () => dispatch(openExtensionManagerModal()),
    onOpenProjectSettings: () => dispatch(openSettingsModal()),
    onOpenGit: () => dispatch(openGitModal()),
    onOpenRestorePoints: () => dispatch(openRestorePointModal()),
    onOpenCustomAccents: () => dispatch(openCustomAccentModal()),
});

export default injectIntl(connect(mapStateToProps, mapDispatchToProps)(CommandBar));
