import React from 'react';
import bindAll from 'lodash.bindall';
import {defineMessages, injectIntl} from 'react-intl';
import CommandBarComponent from '../components/nb-command-bar/command-bar.jsx';

import {connect} from 'react-redux';
import { openBackdropLibrary, openCostumeLibrary, openCustomAccentModal, openEditorSettingsModal, openExtensionLibrary, openExtensionManagerModal, openGitModal, openRestorePointModal, openSettingsModal, openSoundLibrary, openSpriteLibrary } from '../reducers/modals.js';
import { openDebugger } from '../reducers/debugger.js';
import { activateTab } from '../reducers/editor-tab.js';
import { commandMessages } from '../lib/nb-command-manager-hoc.jsx';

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
        defaultMessage: 'Hide {name}',
        id: 'nb.commands.hideSprite'
    },
    showSprite: {
        defaultMessage: 'Show {name}',
        id: 'nb.commands.showSprite'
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
        window.addEventListener('command://searchWorkspace', () => {
            this.state.inputElement.focus();
            this.handleQuery('');
        });
        window.addEventListener('command://openCommandPalette', () => {
            this.state.inputElement.focus();
            this.handleQuery('>');
        });
    }
    componentDidUpdate (_, prevState) {
        const selected = this.state.results[this.state.selected];
        if (prevState.carouselIndex !== this.state.carouselIndex && selected?.isThing) {
            selected.onClick();
        }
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
    getCommands () {
        const fetchedCommands = this.props.getCommands();
        const commands = [];
        for (const commandId of Object.keys(fetchedCommands)) {
            const command = fetchedCommands[commandId];
            if (commandMessages[commandId]) {
                commands.push({
                    message: commandMessages[commandId],
                    category: command.category,
                    onClick: () => dispatchEvent(new Event(`command://${commandId}`)),
                    disableClose: ['searchWorkspace', 'openCommandPalette'].includes(commandId),
                    keybind: this.props.preferences[`keybind-${commandId}`] ?? command.defaultKeybind
                });
            } else {
                console.warn(commandId, 'does not have message, skipping');
            }
        }
        for (const sprite of Object.values(this.props.sprites)) {
            commands.push({
                message: messages.focusSprite,
                category: 'sprites',
                onClick: () => this.props.vm.setEditingTarget(sprite.id),
                values: {
                    name: sprite.name
                }
            });
            commands.push({
                message: messages.hideSprite,
                category: 'sprites',
                onClick: () => this.props.vm.postSpriteInfo({ visible: false }),
                values: {
                    name: sprite.name
                }
            });
            commands.push({
                message: messages.showSprite,
                category: 'sprites',
                onClick: () => this.props.vm.postSpriteInfo({ visible: true }),
                values: {
                    name: sprite.name
                }
            });
        }

        return commands.sort((a, b) => this.props.intl.formatMessage(a.message, a.values) > this.props.intl.formatMessage(b.message, b.values));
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
        };

        const groupBlocks = (blocks) => {
            const blockGroups = new Map();
            for (const b of blocks) {
                if (!b.id || !b.type) continue;

                const label = b.toString(50, '...', true, false);

                if (!blockGroups.has(label)) {
                    blockGroups.set(label, {
                        message: label,
                        onClick: selected => {
                            if (selected) this.setState({selected});
                            const block = blockGroups.get(label).blocks[this.state.carouselIndex];
                            window.ScratchBlocks.getMainWorkspace().centerOnBlock(block.id);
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

        if (search.startsWith('>')) {
            const s = search.slice(1);
            return cmds.filter(cmd => {
                const message = this.props.intl.formatMessage(cmd?.message, cmd?.values);
                return wordSearch(
                    cmd.category ?
                        this.props.intl.formatMessage(messages.categoryScaffold, {
                            category: this.props.intl.formatMessage(commandMessages[`${cmd.category}Category`]),
                            command: message
                        }) : message,
                    s);
            });
        }

        const theJuice = [];
        if (search === '') {
            theJuice.push({
                message: messages.showCommands,
                onClick: () => this.handleQuery('>'),
                keybind: {
                    key: '>'
                },
                disableClose: true
            });
        }

        // 0 = blocks, 1 = costumes, 2 = sounds, 3 = assets, 4 = variables
        const target = this.props.vm.runtime.getEditingTarget();
        switch (this.props.activeTabIndex || 0) {
        case (1):
            theJuice.push(...target.getCostumes().map((c, i) => ({
                message: c.name,
                onClick: () => {
                    target.setCostume(i);
                    this.props.vm.emitTargetsUpdate();
                },
                disableClose: true,
                isThing: true
            })));
            break;
        default:
            theJuice.push(...groupBlocks(this.getBlocks()).values());
            break;
        }
        console.log(theJuice)

        return theJuice;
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
