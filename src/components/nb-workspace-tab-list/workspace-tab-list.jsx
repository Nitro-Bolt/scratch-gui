import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import { FormattedMessage, injectIntl } from 'react-intl';

import styles from './workspace-tab-list.css';
import { ContextMenuTrigger } from 'react-contextmenu';
import { ContextMenu, DangerousMenuItem, MenuItem } from '../context-menu/context-menu.jsx';

const WorkspaceTabListComponent = ({
    activeTab,
    editingTarget,
    editingId,
    editingName,
    isOpen,
    isRtl,
    onClick,
    onRecolor,
    onSetEditingId,
    onSetEditingName,
    tabs
}) => (
    <div
        className={styles.container}
        dir={isRtl ? "rtl" : "ltr"}
    >
        <ContextMenuTrigger
            className={styles.contextMenuTrigger}
            id="tab-preview"
        >
            <div
                className={classNames(styles.popout, {
                    [styles.open]: isOpen
                })}
                onClick={onClick}
            >
                <div
                    className={styles.color}
                    style={{
                        backgroundColor: tabs[activeTab]?.colour ?? "#636363"
                    }}
                />
                <div className={styles.name}>{tabs[activeTab]?.title ?? "???"}</div>
            </div>
            <ContextMenu id="tab-preview">
                {Object.keys(tabs).map((tabId) => (
                    <MenuItem
                        onClick={() => editingTarget.activateTab(tabId)}
                    >
                        {tabs[tabId].title}
                    </MenuItem>
                ))}
            </ContextMenu>
        </ContextMenuTrigger>
        {(isOpen || !tabs[activeTab]) && (
            <div className={styles.listContainer}>
                <div className={styles.list}>
                    {Object.keys(tabs).map((tabId) => (
                        <ContextMenuTrigger
                            className={styles.contextMenuTrigger}
                            id={"tab-".concat(tabId)}
                        >
                            <div
                                className={classNames(styles.listItem, {
                                    [styles.active]: activeTab === tabId
                                })}
                                key={tabId}
                                onClick={() => editingTarget.activateTab(tabId)}
                            >
                                <div
                                    className={styles.color}
                                    style={{
                                        backgroundColor: tabs[tabId].colour ?? "#636363"
                                    }}
                                    onDoubleClick={() => onRecolor(tabId)}
                                />
                                {editingId === tabId ?
                                    <input
                                        type="text"
                                        value={editingName}
                                        className={styles.name}
                                        ref={(e) => e?.focus()}
                                        onBlur={() => onSetEditingId(null)}
                                        onInput={(e) => onSetEditingName(e.currentTarget.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                editingTarget.renameTab(tabId, e.currentTarget.value);
                                                e.currentTarget.blur();
                                            }
                                        }}
                                    />
                                :
                                    <div
                                        className={styles.name}
                                        onDoubleClick={() => onSetEditingId(tabId)}
                                    >{tabs[tabId].title}</div>
                                }
                            </div>
                            <ContextMenu id={"tab-".concat(tabId)}>
                                <MenuItem onClick={() => onSetEditingId(tabId)}>
                                    <FormattedMessage
                                        defaultMessage="Rename"
                                        description="Menu item to rename a workspace tab in the right click menu"
                                        id="nb.workspaceTabs.rename"
                                    />
                                </MenuItem>
                                <MenuItem onClick={() => onRecolor(tabId)}>
                                    <FormattedMessage
                                        defaultMessage="Change Color"
                                        description="Menu item to change the color of a workspace tab in the right click menu"
                                        id="nb.workspaceTabs.changeColor"
                                    />
                                </MenuItem>
                                {Object.keys(tabs).length > 1 && (
                                    <DangerousMenuItem onClick={() => editingTarget.deleteTab(tabId)}>
                                        <FormattedMessage
                                            defaultMessage="Delete"
                                            description="Menu item to delete a workspace tab in the right click menu"
                                            id="nb.workspaceTabs.delete"
                                        />
                                    </DangerousMenuItem>
                                )}
                            </ContextMenu>
                        </ContextMenuTrigger>
                    )).sort((tabId) => tabs[tabId])}
                </div>
                <div
                    className={styles.newButton}
                    onClick={() => {
                        const tabId = editingTarget.createTab({
                            title: 'New Tab',
                            colour: null,
                            index: Object.keys(tabs).length,
                            cameraX: 0,
                            cameraY: 0,
                            blocks: []
                        });
                        editingTarget.activateTab(tabId);
                    }}
                >{'+'}</div>
            </div>
        )}
    </div>
);

export default injectIntl(WorkspaceTabListComponent);
