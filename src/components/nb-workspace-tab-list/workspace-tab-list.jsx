import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import { injectIntl } from 'react-intl';

import { GUI_DARK } from '../../lib/themes';

import dropdownCaretWhite from '../menu-bar/dropdown-caret.svg';
import dropdownCaretBlack from '../icon-button/dropdown-caret.svg';

import styles from './workspace-tab-list.css';

const WorkspaceTabListComponent = ({
    isOpen,
    onClick,
    theme
}) => (
    <div className={styles.container}>
        <div
            className={classNames(styles.popout, {
                [styles.open]: isOpen
            })}
            onClick={onClick}
        >
            <img
                src={theme === GUI_DARK ? dropdownCaretWhite : dropdownCaretBlack}
                draggable={false}
                width={10}
                height={7}
            />
        </div>
        {isOpen && (
            <div className={styles.list}></div>
        )}
    </div>
);

WorkspaceTabListComponent.propTypes = {
    isOpen: PropTypes.bool,
    onClick: PropTypes.func,
    tabs: PropTypes.array,
    theme: PropTypes.string
};

export default injectIntl(WorkspaceTabListComponent);
