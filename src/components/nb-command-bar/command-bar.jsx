import React, { useEffect } from 'react';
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
}) => {
    useEffect(() => {
    }, [selected]);
    return (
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
                    {results.map((result, i) => (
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
                                {intl.formatMessage(result.message)}
                            </span>
                            {result.keybind && (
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
                    ))}
                </div>
            </>}
        </div>
    );
}

export default injectIntl(CommandBar);
