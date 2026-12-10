import React from 'react';
import { injectIntl } from 'react-intl';

import styles from './command-bar.css';

const Key = ({
    value
}) => (
    <div className={styles.key}>{value}</div>
);

const CommandBar = ({
    query,
    onQuery,
    results,
    intl
}) => (
    <div className={styles.container}>
        <input
            className={styles.input}
            type="text"
            onChange={(e) => onQuery(e.currentTarget.value)}
            value={query}
            onFocus={() => onQuery('')}
        />
        {results.length > 0 && <hr />}
        {results.map((result, i) => (
            <button
                className={styles.result}
                onClick={result.onClick}
                key={i}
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
);

export default injectIntl(CommandBar);
