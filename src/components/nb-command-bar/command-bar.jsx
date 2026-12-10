import React from 'react';
import { injectIntl } from 'react-intl';
import styles from './command-bar.css';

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
            >{intl.formatMessage(result.message)}</button>
        ))}
    </div>
);

export default injectIntl(CommandBar);
