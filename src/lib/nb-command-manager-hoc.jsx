import React, { useEffect } from 'react';
import { defineMessages } from 'react-intl';
import {connect} from 'react-redux';
import bindAll from 'lodash.bindall';

import { openBackdropLibrary,
    openCostumeLibrary,
    openCustomAccentModal,
    openEditorSettingsModal,
    openExtensionLibrary,
    openExtensionManagerModal,
    openGitModal,
    openRestorePointModal,
    openSettingsModal,
    openSoundLibrary,
    openSoundRecorder,
    openSpriteLibrary,
    togglePeekAtWorkspace
} from '../reducers/modals.js';
import { openDebugger } from '../reducers/debugger.js';
import { activateTab } from '../reducers/editor-tab.js';
import isScratchDesktop, { notScratchDesktop } from './isScratchDesktop.js';
import { openGitBranchMenu } from '../reducers/menus.js';
import { setFullScreen } from '../reducers/mode.js';
import {getPressedKey} from './nb-keybinds.js';

/**
 * @typedef {Object} Keybind
 * @property {string?} key
 * @property {boolean?} ctrl
 * @property {boolean?} alt
 * @property {boolean?} shift
 * @property {boolean?} disabled
 */

export const commandMessages = defineMessages({
    codeCategory: {
        defaultMessage: 'Code',
        id: 'nb.commands.category.code'
    },
    helpCategory: {
        defaultMessage: 'Help',
        id: 'nb.commands.category.help'
    },
    gitCategory: {
        defaultMessage: 'Git',
        id: 'nb.commands.category.git'
    },
    runtimeCategory: {
        defaultMessage: 'Runtime',
        id: 'nb.commands.category.runtime'
    },
    spritesCategory: {
        defaultMessage: 'Sprites',
        id: 'nb.commands.category.sprites'
    },
    viewCategory: {
        defaultMessage: 'View',
        id: 'nb.commands.category.view'
    },

    openBackdropLibrary: {
        defaultMessage: 'Add Backdrop: Library',
        id: 'nb.commands.openBackdropLibrary'
    },
    openCostumeLibrary: {
        defaultMessage: 'Add Costume: Library',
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
        defaultMessage: 'Add Sound: Library',
        id: 'nb.commands.openSoundLibrary'
    },
    openSpriteLibrary: {
        defaultMessage: 'Add Sprite: Library',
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
    editorSettingsCommandBar: {
        defaultMessage: 'Editor Settings: Command Bar',
        id: 'nb.commands.editorSettingsCommandBar'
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
        defaultMessage: 'Editor Settings: Keybinds',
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
        defaultMessage: 'Toggle Turbo Mode',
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
        defaultMessage: 'Documentation',
        id: 'nb.commands.openDocs'
    },
    openPackager: {
        defaultMessage: 'Package Project',
        id: 'nb.commands.openPackager'
    },
    openCodeTab: {
        defaultMessage: 'Code Tab',
        id: 'nb.commands.openCodeTab'
    },
    openCostumesTab: {
        defaultMessage: 'Costumes/Backdrops Tab',
        id: 'nb.commands.openCostumesTab'
    },
    openSoundsTab: {
        defaultMessage: 'Sounds Tab',
        id: 'nb.commands.openSoundsTab'
    },
    openAssetsTab: {
        defaultMessage: 'Assets Tab',
        id: 'nb.commands.openAssetsTab'
    },
    openVariablesTab: {
        defaultMessage: 'Variables Tab',
        id: 'nb.commands.openVariablesTab'
    },
    focusStage: {
        defaultMessage: 'Sprites: Switch to Stage',
        id: 'nb.commands.focusStage'
    },
    startProject: {
        defaultMessage: 'Start Project',
        id: 'nb.commands.startProject'
    },
    pauseProject: {
        defaultMessage: 'Pause Project',
        id: 'nb.commands.pauseProject'
    },
    resumeProject: {
        defaultMessage: 'Resume Project',
        id: 'nb.commands.resumeProject'
    },
    stopProject: {
        defaultMessage: 'Stop Project',
        id: 'nb.commands.stopProject'
    },
    hideStage: {
        defaultMessage: 'Hide Stage',
        id: 'nb.commands.hideStage'
    },
    newProject: {
        defaultMessage: 'New Project',
        id: 'nb.commands.newProject'
    },
    newWindow: {
        defaultMessage: 'New Window',
        id: 'nb.commands.newWindow'
    },
    peekAtWorkspace: {
        defaultMessage: 'Peek at Workspace',
        id: 'nb.commands.peekAtWorkspace'
    },
    blocklyZoomIn: {
        defaultMessage: 'Zoom In',
        id: 'nb.commands.blocklyZoomIn'
    },
    blocklyZoomOut: {
        defaultMessage: 'Zoom Out',
        id: 'nb.commands.blocklyZoomOut'
    },
    projectFullScreen: {
        defaultMessage: 'Enter Project Full Screen',
        id: 'nb.commands.projectFullScreen'
    },
    blocklyCreateComment: {
        defaultMessage: 'Create Comment',
        id: 'nb.commands.blocklyCreateComment'
    },
    blocklyCreateGroup: {
        defaultMessage: 'Create Group',
        id: 'nb.commands.blocklyCreateGroup'
    },
    searchWorkspace: {
        defaultMessage: 'Find in Workspace',
        id: 'nb.commands.searchWorkspace'
    },
    openCommandPalette: {
        defaultMessage: 'Open Command Palette',
        id: 'nb.commands.openCommandPalette'
    },
    openProject: {
        defaultMessage: 'Open Project',
        id: 'nb.commands.openProject'
    },
    saveProject: {
        defaultMessage: 'Save Project',
        id: 'nb.commands.saveProject'
    },
    sendFeedback: {
        defaultMessage: 'Send Feedback',
        id: 'nb.commands.sendFeedback'
    },
    openPrivacy: {
        defaultMessage: 'Privacy Statement',
        id: 'nb.commands.openPrivacy'
    },
    openCredits: {
        defaultMessage: 'Credits',
        id: 'nb.commands.openCredits'
    },
    getDesktop: {
        defaultMessage: 'Download NitroBolt Desktop',
        id: 'nb.commands.getDesktop'
    },
    initGitProject: {
        defaultMessage: 'Initialize Git',
        id: 'nb.commands.initGitProject'
    },
    switchGitBranch: {
        defaultMessage: 'Switch Branch',
        id: 'nb.commands.switchGitBranch'
    },
    recordSound: {
        defaultMessage: 'Add Sound: Record',
        id: 'nb.commands.recordSound'
    },
    paintSprite: {
        defaultMessage: 'Add Sprite: Paint',
        id: 'nb.commands.paintSprite'
    },
    surpriseSprite: {
        defaultMessage: 'Add Sprite: Surprise',
        id: 'nb.commands.surpriseSprite'
    },
    uploadSprite: {
        defaultMessage: 'Add Sprite: Upload',
        id: 'nb.commands.uploadSprite'
    },
    undo: {
        defaultMessage: 'Undo',
        id: 'nb.commands.undo'
    },
    redo: {
        defaultMessage: 'Redo',
        id: 'nb.commands.redo'
    },
});

/**
 * Higher Order Component to manage commands and keyboard shortcuts.
 * @param {React.Component} WrappedComponent component to manage commands for
 * @returns {React.Component} connected component with keybinds and commands in place
 */
const NBCommandManagerHOC = function (WrappedComponent) {
    /**
     * @param {Keybind} shortcut The shortcut required to run the callback
     * @param {string} commandId The ID of the command, used for emitting events when keybind pressed
     */
    const registerCommand = (shortcut, commandId, callback) => {
        const handleKeyboardEvent = (
            /**
             * @type {KeyboardEvent}
             */
            event
        ) => {
            if ([null, undefined].includes(shortcut)) return;
            if (shortcut.disabled) return;

            const ctrl = navigator.userAgent.includes('Mac') ? event.metaKey : event.ctrlKey;

            if (
                !shortcut.ctrl &&
                !shortcut.alt &&
                event.key !== 'Escape' &&
                ['INPUT', 'TEXTAREA'].includes(event.target.tagName)
            ) return;

            const altGr = event.getModifierState('AltGraph');
            if (
                (shortcut.key.toString().toLowerCase() === getPressedKey(event).toLowerCase()) &&
                (!!shortcut.ctrl === (ctrl || altGr)) &&
                (!!shortcut.alt === (event.altKey || altGr)) &&
                (!!shortcut.shift === event.shiftKey)) {

                event.preventDefault();
                window.dispatchEvent(new Event(`command://${commandId}`));
            }
        };

        const handleRunCommand = () => {
            callback?.();
        };

        document.addEventListener('keydown', handleKeyboardEvent);
        window.addEventListener(`command://${commandId}`, handleRunCommand);

        return (() => {
            document.removeEventListener('keydown', handleKeyboardEvent);
            window.removeEventListener(`command://${commandId}`, handleRunCommand);
        });
    };

    /**
     * Commands cannot be registered inside class components, so this functional component does that.
     */
    const CommandRegistrar = ({
        children,
        getCommands,
        preferences,
        ...callbacks
    }) => {
        useEffect(() => {
            const remove = [];
            const commands = getCommands();
            for (const commandId of Object.keys(commands)) {
                if (!commandMessages[commandId]) console.warn('KeybindRegistrar:', commandId, 'does not have message');
                if (!callbacks[commandId]) console.warn('KeybindRegistrar:', commandId, 'does not have callback');
                remove.push(registerCommand(
                    preferences['keybind-'.concat(commandId)] ??
                        commands[commandId].defaultKeybind,
                    commandId,
                    callbacks[commandId]
                ));
            }
            return () => remove.map(v => v());
        }, [preferences]);

        return children;
    };

    class CommandManager extends React.Component {
        constructor (props) {
            super(props);
            bindAll(this, [
                'getCommands'
            ]);
        }

        getCommands () {
            const commands = {
                openBackdropLibrary: {
                    category: 'sprites',
                    defaultKeybind: null
                },
                openCostumeLibrary: {
                    category: 'sprites',
                    defaultKeybind: null
                },
                openDebugger: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        shift: true,
                        key: 'd'
                    }
                },
                openExtensionLibrary: {
                    category: 'sprites',
                    defaultKeybind: {
                        ctrl: true,
                        shift: true,
                        key: 'e'
                    }
                },
                openSoundLibrary: {
                    category: 'sprites',
                    defaultKeybind: null
                },
                openSpriteLibrary: {
                    category: 'sprites',
                    defaultKeybind: null
                },
                openEditorSettings: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: ','
                    }
                },
                editorSettingsGeneral: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsSecurity: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsAddons: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsDisplay: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsCommandBar: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsCode: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsPaint: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsSound: {
                    category: null,
                    defaultKeybind: null
                },
                editorSettingsKeymap: {
                    category: null,
                    defaultKeybind: null
                },
                openExtensionManager: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        alt: true,
                        key: 'e'
                    }
                },
                openProjectSettings: {
                    category: 'view',
                    defaultKeybind: null
                },
                reloadWindow: {
                    category: null,
                    defaultKeybind: {
                        key: 'F5'
                    }
                },
                toggleTurboMode: {
                    category: 'runtime',
                    defaultKeybind: null
                },
                openRestorePoints: {
                    category: 'view',
                    defaultKeybind: null
                },
                openCustomAccents: {
                    category: 'view',
                    defaultKeybind: null
                },
                openDocs: {
                    category: 'help',
                    defaultKeybind: {
                        key: 'F1'
                    }
                },
                openPackager: {
                    category: null,
                    defaultKeybind: {
                        ctrl: true,
                        key: 'Enter'
                    }
                },
                openCodeTab: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: '1'
                    }
                },
                openCostumesTab: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: '2'
                    }
                },
                openSoundsTab: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: '3'
                    }
                },
                openAssetsTab: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: '4'
                    }
                },
                openVariablesTab: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: '5'
                    }
                },
                startProject: {
                    category: 'runtime',
                    defaultKeybind: null
                },
                pauseProject: {
                    category: 'runtime',
                    defaultKeybind: null
                },
                resumeProject: {
                    category: 'runtime',
                    defaultKeybind: null
                },
                stopProject: {
                    category: 'runtime',
                    defaultKeybind: null
                },
                hideStage: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: 'b'
                    }
                },
                newProject: {
                    category: null,
                    defaultKeybind: {
                        ctrl: true,
                        shift: notScratchDesktop(),
                        key: 'n'
                    }
                },
                newWindow: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        alt: true,
                        key: 'n'
                    }
                },
                peekAtWorkspace: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        key: ' '
                    }
                },
                blocklyZoomIn: {
                    category: 'code',
                    defaultKeybind: {
                        ctrl: true,
                        key: '='
                    }
                },
                blocklyZoomOut: {
                    category: 'code',
                    defaultKeybind: {
                        ctrl: true,
                        key: '-'
                    }
                },
                blocklyCreateComment: {
                    category: 'code',
                    defaultKeybind: {
                        ctrl: true,
                        key: '/'
                    }
                },
                blocklyCreateGroup: {
                    category: 'code',
                    defaultKeybind: {
                        ctrl: true,
                        key: 'g'
                    }
                },
                projectFullScreen: {
                    category: 'view',
                    defaultKeybind: {
                        key: 'F11'
                    }
                },
                searchWorkspace: {
                    category: null,
                    defaultKeybind: {
                        ctrl: true,
                        key: 'f'
                    }
                },
                openCommandPalette: {
                    category: 'view',
                    defaultKeybind: {
                        ctrl: true,
                        shift: true,
                        key: 'm'
                    }
                },
                openProject: {
                    category: null,
                    defaultKeybind: {
                        ctrl: true,
                        key: 'o'
                    }
                },
                saveProject: {
                    category: null,
                    defaultKeybind: {
                        ctrl: true,
                        key: 's'
                    }
                },
                sendFeedback: {
                    category: 'help',
                    defaultKeybind: null
                },
                openPrivacy: {
                    category: 'help',
                    defaultKeybind: null
                },
                openCredits: {
                    category: 'help',
                    defaultKeybind: null
                },
                recordSound: {
                    category: 'sprites',
                    defaultKeybind: null
                },
                paintSprite: {
                    category: 'sprites',
                    defaultKeybind: null
                },
                surpriseSprite: {
                    category: 'sprites',
                    defaultKeybind: null
                },
                uploadSprite: {
                    category: 'sprites',
                    defaultKeybind: null
                },
            };
            for (const commandId of Object.keys(commands)) {
                const keybind = this.props.preferences[`keybind-${commandId}`];
                if (keybind && !keybind.disabled) commands[commandId].defaultKeybind = keybind;
            }
            if (isScratchDesktop()) {
                commands['openSourceControl'] = {
                    category: 'view',
                    defaultKeybind: null
                };
                if (this.props.gitProjectPath) {
                    commands['switchGitBranch'] = {
                        category: 'git',
                        defaultKeybind: null
                    };
                } else {
                    commands['initGitProject'] = {
                        category: 'git',
                        defaultKeybind: null
                    };
                }
            } else {
                commands['getDesktop'] = {
                    category: 'help',
                    defaultKeybind: null
                };
            }
            return commands;
        }

        render () {
            return <CommandRegistrar
                preferences={this.props.preferences}
                getCommands={this.getCommands}

                openDocs={() => window.open("https://docs.nitrobolt.org")}
                newWindow={() => window.open("https://nitrobolt.org")}
                sendFeedback={() => window.open("https://scratch.mit.edu/users/CubesterYT/#comments")}
                // @TODO: make this open the privacy window on desktop
                openPrivacy={() => window.open("https://nitrobolt.org/privacy")}
                openCredits={() => window.open("https://nitrobolt.org/credits")}
                getDesktop={() => window.open("https://desktop.nitrobolt.org")}
                reloadWindow={() => location.reload()}
                toggleTurboMode={() => this.props.vm.setTurboMode(!this.props.turboMode)}
                startProject={() => this.props.vm.runtime.greenFlag()}
                pauseProject={() => this.props.vm.runtime.pause()}
                resumeProject={() => this.props.vm.runtime.resume()}
                stopProject={() => this.props.vm.runtime.stopAll()}
                blocklyZoomIn={() => Blockly.getMainWorkspace().zoomCenter(1)}
                blocklyZoomOut={() => Blockly.getMainWorkspace().zoomCenter(-1)}
                blocklyCreateComment={() => {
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
                }}
                blocklyCreateGroup={() => {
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
                }}
                saveProject={() => {}}

                // The rest of the commands are dispatch props
                {...this.props}
            >
                <WrappedComponent
                    getCommands={this.getCommands}
                    {...this.props}
                />
            </CommandRegistrar>;
        }
    }

    const mapStateToProps = (state) => ({
        gitProjectPath: state.scratchGui.tw.gitProjectPath,
        preferences: state.scratchGui.preferences,
        turboMode: state.scratchGui.vmStatus.turbo,
        vm: state.scratchGui.vm
    });
    const mapDispatchToProps = (dispatch) => ({
        openBackdropLibrary: () => {
            dispatch(activateTab(1));
            dispatch(openBackdropLibrary());
        },
        openCostumeLibrary: () => {
            dispatch(activateTab(1));
            dispatch(openCostumeLibrary());
        },
        openDebugger: () => dispatch(openDebugger()),
        openExtensionLibrary: () => dispatch(openExtensionLibrary()),
        openSoundLibrary: () => {
            dispatch(activateTab(2));
            dispatch(openSoundLibrary());
        },
        openSpriteLibrary: () => dispatch(openSpriteLibrary()),
        openEditorSettings: () => dispatch(openEditorSettingsModal()),
        editorSettingsGeneral: () => dispatch(openEditorSettingsModal(0)),
        editorSettingsSecurity: () => dispatch(openEditorSettingsModal(1)),
        editorSettingsAddons: () => dispatch(openEditorSettingsModal(2)),
        editorSettingsDisplay: () => dispatch(openEditorSettingsModal(3)),
        editorSettingsCommandBar: () => dispatch(openEditorSettingsModal(4)),
        editorSettingsCode: () => dispatch(openEditorSettingsModal(5)),
        editorSettingsPaint: () => dispatch(openEditorSettingsModal(6)),
        editorSettingsSound: () => dispatch(openEditorSettingsModal(7)),
        editorSettingsKeymap: () => dispatch(openEditorSettingsModal(8)),
        openCodeTab: () => dispatch(activateTab(0)),
        openCostumesTab: () => dispatch(activateTab(1)),
        openSoundsTab: () => dispatch(activateTab(2)),
        openAssetsTab: () => dispatch(activateTab(3)),
        openVariablesTab: () => dispatch(activateTab(4)),
        openExtensionManager: () => dispatch(openExtensionManagerModal()),
        openProjectSettings: () => dispatch(openSettingsModal()),
        openSourceControl: () => dispatch(openGitModal()),
        openRestorePoints: () => dispatch(openRestorePointModal()),
        openCustomAccents: () => dispatch(openCustomAccentModal()),
        onClickGitBranch: () => dispatch(openGitBranchMenu()),
        peekAtWorkspace: () => dispatch(togglePeekAtWorkspace()),
        recordSound: () => {
            dispatch(activateTab(2));
            dispatch(openSoundRecorder());
        },
        projectFullScreen: () => dispatch(setFullScreen(true))
    });

    return connect(
        mapStateToProps,
        mapDispatchToProps
    )(CommandManager);
}

export default NBCommandManagerHOC;
