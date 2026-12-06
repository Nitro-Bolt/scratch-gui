import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import { injectIntl } from 'react-intl';

import { GUI_DARK } from '../../lib/themes';

import dropdownCaretWhite from '../menu-bar/dropdown-caret.svg';
import dropdownCaretBlack from '../icon-button/dropdown-caret.svg';

import styles from './workspace-tab-list.css';

const WorkspaceTabListComponent = ({
    activeTab,
    editingTarget,
    editingId,
    editingName,
    isOpen,
    onClick,
    onSetEditingId,
    onSetEditingName,
    tabs
}) => (
    <div className={styles.container}>
        {tabs[activeTab] && (
            <div
                className={classNames(styles.popout, {
                    [styles.open]: isOpen
                })}
                onClick={onClick}
            >
                <div
                    className={styles.color}
                    style={{
                        backgroundColor: tabs[activeTab].colour ?? "#636363"
                    }}
                />
                <div className={styles.name}>{tabs[activeTab].title}</div>
            </div>
        )}
        {isOpen && (
            <div className={styles.listContainer}>
                <div className={styles.list}>
                    {Object.keys(tabs).map((tabId) => (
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
                                onDoubleClick={() => {
                                    const input = document.createElement("input");
                                    input.type = "color";
                                    input.value = tabs[tabId].colour ?? "#636363";
                                    input.click();
                                    const listener = (e) => {
                                        input.removeEventListener("input", listener);
                                        editingTarget.recolourTab(tabId, e.currentTarget.value);
                                    };
                                    input.addEventListener("input", listener);
                                }}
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

WorkspaceTabListComponent.propTypes = {
    activeTab: PropTypes.string,
    editingTarget: PropTypes.object,
    isOpen: PropTypes.bool,
    onClick: PropTypes.func,
    tabs: PropTypes.object,
    theme: PropTypes.object
};

export default injectIntl(WorkspaceTabListComponent);
