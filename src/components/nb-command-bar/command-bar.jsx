import React from 'react';
import { injectIntl } from 'react-intl';

import classNames from 'classnames';

import styles from './command-bar.css';

const Key = ({
    value
}) => (
    <div className={styles.key}>{value}</div>
);

const CommandBar = ({
    query,
    onClose,
    onKeyDown,
    onQuery,
    results,
    selected,
    selectedRef,
    inputRef,
    intl
}) => (
    <div className={styles.container}>
        <input
            className={styles.input}
            type="text"
            onChange={(e) => onQuery(e.currentTarget.value)}
            onKeyDown={onKeyDown}
            onFocus={() => onQuery('')}
            onBlur={onClose}
            ref={inputRef}
            value={query}
        />
        {results.length > 0 && <>
            <hr />
            <div className={styles.resultsContainer}>
                {results.sort((a, b) => intl.formatMessage(a.message) > intl.formatMessage(b.message)).map((result, i) => {
                    const message = intl.formatMessage(result.message);
                    return (
                        <button
                            className={classNames(styles.result, {
                                [styles.focused]: selected === i
                            })}
                            onMouseDown={() => {
                                result.onClick();
                                onClose();
                            }}
                            onLoad={(e) => {
                                e.currentTarget.scrollIntoView();
                            }}
                            key={i}
                            ref={selected === i ? selectedRef : () => {}}
                        >
                            <span>
                                {message.slice(0, message.toLowerCase().indexOf(query.toLowerCase()))}
                                <strong>{message.slice(message.toLowerCase().indexOf(query.toLowerCase()), message.toLowerCase().indexOf(query.toLowerCase()) + query.length)}</strong>
                                {message.slice(message.toLowerCase().indexOf(query.toLowerCase()) + query.length)}
                            </span>
                            {result.keybind && !result.keybind.disabled && (
                                <div className={styles.keybindContainer}>
                                    {result.keybind.ctrl && <Key value="Ctrl" />}
                                    {result.keybind.alt && <Key value="Alt" />}
                                    {result.keybind.shift && <Key value="Shift" />}
                                    <Key value={result.keybind.key.toUpperCase()
                                        .replace('ENTER', 'Enter')
                                        .replace('TAB', 'Tab')
                                        .replace(' ', 'Space')} />
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </>}
    </div>
);

export default injectIntl(CommandBar);
