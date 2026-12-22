import React from 'react';
import PropTypes from 'prop-types';
import bindAll from 'lodash.bindall';
import {defineMessages, injectIntl} from 'react-intl';
import CommandBarComponent from '../components/nb-command-bar/command-bar.jsx';

import {connect} from 'react-redux';
import {
    openBackdropLibrary, openCostumeLibrary,
    openCustomAccentModal, openEditorSettingsModal,
    openExtensionLibrary, openExtensionManagerModal,
    openGitModal, openRestorePointModal,
    openSettingsModal, openSoundLibrary,
    openSpriteLibrary
} from '../reducers/modals.js';
import {openDebugger} from '../reducers/debugger.js';
import {
    activateTab,
    BLOCKS_TAB_INDEX, ASSETS_TAB_INDEX, COSTUMES_TAB_INDEX, SOUNDS_TAB_INDEX,
    VARIABLES_TAB_INDEX
} from '../reducers/editor-tab.js';
import {commandMessages} from '../lib/nb-command-manager-hoc.jsx';
import downloadBlob from '../lib/download-blob.js';
import {BLOCK_COLOR_CATEGORIES, loadBlockColors} from '../lib/block-color-persistence.js';

const messages = defineMessages({
    showCommands: {
        defaultMessage: 'Show and Run Commands',
        id: 'nb.commandBar.showCommands'
    },
    categoryScaffold: {
        defaultMessage: '{category}: {command}',
        id: 'nb.commandBar.categoryScaffold'
    },
    focusSprite: {
        defaultMessage: 'Switch to {name}',
        id: 'nb.commands.focusSprite'
    },
    hideSprite: {
        defaultMessage: '{name}: Hide',
        id: 'nb.commands.hideSprite'
    },
    showSprite: {
        defaultMessage: '{name}: Show',
        id: 'nb.commands.showSprite'
    },
    duplicateSprite: {
        defaultMessage: '{name}: Duplicate',
        id: 'nb.commands.duplicateSprite'
    },
    exportSprite: {
        defaultMessage: '{name}: Export',
        id: 'nb.commands.exportSprite'
    },
    deleteSprite: {
        defaultMessage: '{name}: Delete',
        id: 'nb.commands.deleteSprite'
    }
});

class CommandBar extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleSearchWorkspace',
            'handleOpenCommandPalette',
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
    componentDidMount () {
        window.addEventListener('command://searchWorkspace', this.handleSearchWorkspace);
        window.addEventListener('command://openCommandPalette', this.handleOpenCommandPalette);
    }
    componentWillUnmount () {
        window.removeEventListener('command://searchWorkspace', this.handleSearchWorkspace);
        window.removeEventListener('command://openCommandPalette', this.handleOpenCommandPalette);
    }
    componentDidUpdate (_, prevState) {
        const selected = this.state.results[this.state.selected];
        if (prevState.carouselIndex !== this.state.carouselIndex && selected?.isThing) {
            selected.onClick();
        }
    }
    format (descriptor, values) {
        return this.props.intl.formatMessage(descriptor, values);
    }

    scaffold (category, descriptor, values) {
        const command = this.format(descriptor, values);
        if (!category) return command;
        return this.format(messages.categoryScaffold, {
            category: this.format(commandMessages[`${category}Category`]),
            command
        });
    }

    getBlocks () {
        let blocks = [];
        if (this.props.preferences['find-all-blocks']) {
            const allBlocks = window.ScratchBlocks.getMainWorkspace().getAllBlocks();
            blocks = [...allBlocks.filter(b => !b.isShadow())];
        } else {
            const topBlocks = window.ScratchBlocks.getMainWorkspace().getTopBlocks();
            blocks = topBlocks;
            for (const topBlock of topBlocks) {
                const children = topBlock.getDescendants?.();
                if (children) {
                    for (const block of children) {
                        if (
                            !blocks.includes(block) &&
                            (block.type.startsWith('data_') || block.type === 'procedures_call')
                        ) {
                            blocks.push(block);
                        }
                    }
                }
            }
        }
        return blocks.sort((a, b) => a.type.localeCompare(b.type));
    }
    getVariables () {
        const workspace = window.ScratchBlocks.getMainWorkspace();
        const variables = workspace.getVariablesOfType('');
        const lists = workspace.getVariablesOfType('list');
        const tables = workspace.getVariablesOfType('table');
        return [...variables, ...lists, ...tables];
    }
    getCommands () {
        const fetchedCommands = this.props.getCommands();
        const commands = [];
        for (const commandId of Object.keys(fetchedCommands)) {
            const command = fetchedCommands[commandId];
            if (!commandMessages[commandId]) {
                continue;
            }
            commands.push({
                message: this.scaffold(command.category, commandMessages[commandId]),
                onClick: () => dispatchEvent(new Event(`command://${commandId}`)),
                disableClose: ['searchWorkspace', 'openCommandPalette'].includes(commandId),
                keybind: this.props.preferences[`keybind-${commandId}`] ?? command.defaultKeybind
            });
        }
        for (const sprite of Object.values(this.props.sprites)) {
            const values = {name: sprite.name};
            commands.push(...[
                {
                    message: this.scaffold('sprites', messages.focusSprite, values),
                    onClick: () => this.props.vm.setEditingTarget(sprite.id)
                },
                {
                    message: this.scaffold('sprites', messages.hideSprite, values),
                    onClick: () => this.props.vm.postSpriteInfo({visible: false})
                },
                {
                    message: this.scaffold('sprites', messages.showSprite, values),
                    onClick: () => this.props.vm.postSpriteInfo({visible: true})
                },
                {
                    message: this.scaffold('sprites', messages.duplicateSprite, values),
                    onClick: () => this.props.vm.duplicateSprite(sprite.id)
                },
                {
                    message: this.scaffold('sprites', messages.exportSprite, values),
                    onClick: () => this.props.vm.exportSprite(sprite.id).then(content => {
                        downloadBlob(`${sprite.name}.sprite3`, content);
                    })
                },
                {
                    message: this.scaffold('sprites', messages.deleteSprite, values),
                    onClick: () => this.props.vm.deleteSprite(sprite.id)
                }
            ]);
        }
        return commands.sort((a, b) => a.message.localeCompare(b.message));
    }
    stopGlow () {
        if (this.glowTimers) {
            this.glowTimers.forEach(clearTimeout);
            this.glowTimers = [];
        }
        if (this.glowingBlock) {
            this.glowingBlock.setGlowBlock(false);
            this.glowingBlock = null;
        }
    }
    glowBlock (block) {
        this.stopGlow();
        this.glowingBlock = block;
        block.setGlowBlock(true);
        this.glowTimers = [
            setTimeout(() => block.setGlowBlock(false), 200),
            setTimeout(() => block.setGlowBlock(true), 400),
            setTimeout(() => {
                block.setGlowBlock(false);
                this.glowingBlock = null;
                this.glowTimers = [];
            }, 600)
        ];
    }
    getResults (query) {
        const wordSearch = (message, query_) => {
            message = message.toLowerCase();
            if (message.includes(query_)) return true;

            const queryWords = query_.trim().toLowerCase()
                .split(/\s+/);
            const messageWords = message.split(/\s+/);

            let i = 0;
            for (const word of messageWords) {
                if (word.startsWith(queryWords[i])) {
                    i++;
                }
            }

            return i === queryWords.length;
        };

        const groupBlocks = blocks => {
            const blockGroups = new Map();
            for (const b of blocks) {
                const label = b.toString(50, '...', true, false);

                if (!blockGroups.has(label)) {
                    blockGroups.set(label, {
                        message: label,
                        onClick: selected => {
                            const isNewGroup = this.state.results[this.state.selected]?.message !== label;
                            if (selected) this.setState({selected});
                            if (isNewGroup) this.setState({carouselIndex: 0});
                            const blocks = blockGroups.get(label).blocks;
                            const index = isNewGroup ? 0 : this.state.carouselIndex;
                            const block = blocks[index] ?? blocks[0];
                            if (window?.ScratchBlocks?.getMainWorkspace) {
                                window.ScratchBlocks.getMainWorkspace().centerOnBlock(block.id, 0, 50);
                            }
                            this.glowBlock(block);
                        },
                        disableClose: true,
                        isThing: true,
                        blocks: [],
                        color: b?.colour_
                    });
                }
                blockGroups.get(label).blocks.push(b);
            }
            return blockGroups;
        };

        const cmds = this.getCommands();
        const search = query.trim().toLowerCase();
        const prefix = this.props.preferences['command-prefix'];

        if (search.startsWith(prefix.toLowerCase())) {
            const s = search.slice(prefix.length);
            return cmds.filter(cmd => wordSearch(cmd.message, s));
        }

        const theJuice = [];
        if (search === '') {
            theJuice.push({
                message: this.format(messages.showCommands),
                onClick: () => this.handleQuery(prefix),
                keybind: {
                    key: prefix
                },
                disableClose: true
            });
        }

        const target = this.props.vm.runtime.getEditingTarget();
        const blockColors = loadBlockColors();
        const getCategoryColor = c => blockColors[c] || BLOCK_COLOR_CATEGORIES.find(i => i.colorId === c)?.default;

        switch (this.props.activeTabIndex || 0) {
        case (BLOCKS_TAB_INDEX):
            theJuice.push(...groupBlocks(this.getBlocks()).values());
            break;
        case (COSTUMES_TAB_INDEX):
            theJuice.push(...target.getCostumes().map((c, i) => ({
                message: c.name,
                onClick: () => window.dispatchEvent(new CustomEvent('nb-select-costume', {detail: i})),
                disableClose: true,
                color: getCategoryColor('looks')
            })));
            break;
        case (SOUNDS_TAB_INDEX):
            theJuice.push(...target.getSounds().map((s, i) => ({
                message: s.name,
                onClick: () => window.dispatchEvent(new CustomEvent('nb-select-sound', {detail: i})),
                disableClose: true,
                color: getCategoryColor('sounds')
            })));
            break;
        case (ASSETS_TAB_INDEX):
            theJuice.push(...target.getAssets().map((a, i) => ({
                message: a.dataFormat ? `${a.name}.${a.dataFormat}` : a.name,
                onClick: () => window.dispatchEvent(new CustomEvent('nb-select-asset', {detail: i})),
                disableClose: true,
                color: getCategoryColor('assets')
            })));
            break;
        case (VARIABLES_TAB_INDEX):
            theJuice.push(...this.getVariables().map((v) => ({
                message: v.name,
                onClick: () => window.dispatchEvent(new CustomEvent('nb-select-variable', {detail: v.id_})),
                color: getCategoryColor(
                    v.type === 'list' ? 'data_lists'
                        : v.type === 'table' ? 'data_tables'
                            : 'data'
                )
            })))
        }

        return theJuice.filter(item => wordSearch(item.message, search));
    }
    handleSearchWorkspace () {
        this.state.inputElement.focus();
        this.handleQuery('');
    }
    handleOpenCommandPalette () {
        this.state.inputElement.focus();
        this.handleQuery(this.props.preferences['command-prefix']);
    }
    handleQuery (query) {
        this.setState({
            query,
            results: this.getResults(query),
            selected: 0,
            isExpanded: true,
            carouselIndex: 0
        });
    }
    handleSelectUp () {
        this.setState({
            selected: this.state.selected > 0 ? this.state.selected - 1 : this.state.results.length - 1,
            carouselIndex: 0
        });
    }
    handleSelectDown () {
        this.setState({
            selected: this.state.selected < this.state.results.length - 1 ? this.state.selected + 1 : 0,
            carouselIndex: 0
        });
    }
    handleCarousel (backwards) {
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
        if (event.key === "Tab") {
            event.preventDefault();
            if (event.shiftKey) {
                this.handleSelectUp();
            } else {
                this.handleSelectDown();
            }
        }
        if (event.ctrlKey || event.shiftKey || event.altKey) return;
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            this.handleSelectUp();
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            this.handleSelectDown();
        } else if (event.key === 'ArrowLeft' && this.state.results[this.state.selected].blocks?.length > 1) {
            event.preventDefault();
            this.handleCarousel(true);
        } else if (event.key === 'ArrowRight' && this.state.results[this.state.selected].blocks?.length > 1) {
            event.preventDefault();
            this.handleCarousel(false);
        } else if (event.key === 'Enter') {
            const item = this.getResults(this.state.query)[this.state.selected];
            item?.onClick();
            if (!item.disableClose) this.handleClose();
        } else if (event.key === 'Escape') {
            this.handleClose();
        }
    }
    handleClose () {
        this.setState({
            query: '',
            results: [],
            isExpanded: false
        });
        this.state.inputElement?.blur();
    }
    selectedRef (ref) {
        ref?.scrollIntoView(false);
    }
    inputRef (ref) {
        this.setState({
            inputElement: ref
        });
    }
    render () {
        return (
            <CommandBarComponent
                query={this.state.query}
                commandPrefix={this.props.preferences['command-prefix']}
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
            />
        );
    }
}

CommandBar.propTypes = {
    intl: PropTypes.shape({
        formatMessage: PropTypes.func.isRequired
    }).isRequired,
    preferences: PropTypes.object.isRequired,
    getCommands: PropTypes.func.isRequired,
    sprites: PropTypes.array.isRequired,
    vm: PropTypes.shape({
        setEditingTarget: PropTypes.func.isRequired,
        postSpriteInfo: PropTypes.func.isRequired,
        duplicateSprite: PropTypes.func.isRequired,
        exportSprite: PropTypes.func.isRequired,
        deleteSprite: PropTypes.func.isRequired,
        runtime: PropTypes.shape({
            getEditingTarget: PropTypes.func.isRequired
        }).isRequired
    }).isRequired,
    activeTabIndex: PropTypes.number.isRequired
};

const mapStateToProps = state => ({
    preferences: state.scratchGui.preferences,
    sprites: state.scratchGui.targets.sprites,
    stage: state.scratchGui.targets.stage,
    turboMode: state.scratchGui.vmStatus.turbo,
    vm: state.scratchGui.vm,
    activeTabIndex: state.scratchGui.editorTab.activeTabIndex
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
    onOpenEditorSettingsCommandBar: () => dispatch(openEditorSettingsModal(4)),
    onOpenEditorSettingsCode: () => dispatch(openEditorSettingsModal(5)),
    onOpenEditorSettingsPaint: () => dispatch(openEditorSettingsModal(6)),
    onOpenEditorSettingsSound: () => dispatch(openEditorSettingsModal(7)),
    onOpenEditorSettingsKeymap: () => dispatch(openEditorSettingsModal(8)),
    onOpenCodeTab: () => dispatch(activateTab(0)),
    onOpenCostumesTab: () => dispatch(activateTab(1)),
    onOpenSoundsTab: () => dispatch(activateTab(2)),
    onOpenAssetsTab: () => dispatch(activateTab(3)),
    onOpenVariablesTab: () => dispatch(activateTab(4)),
    onOpenExtensionManager: () => dispatch(openExtensionManagerModal()),
    onOpenProjectSettings: () => dispatch(openSettingsModal()),
    onOpenGit: () => dispatch(openGitModal()),
    onOpenRestorePoints: () => dispatch(openRestorePointModal()),
    onOpenCustomAccents: () => dispatch(openCustomAccentModal())
});

export default injectIntl(connect(mapStateToProps, mapDispatchToProps)(CommandBar));
