import React from 'react';
import { defineMessages, FormattedMessage, injectIntl } from 'react-intl';
import classNames from 'classnames';

import caretIcon from './caret.svg';
import styles from './command-bar.css';
import { commandMessages } from '../../lib/nb-command-manager-hoc.jsx';

const messages = defineMessages({
    hint: {
        defaultMessage: 'Search workspace or run commands',
        id: 'nb.commandBar.hint'
    },
    categoryScaffold: {
        defaultMessage: '{category}: {command}',
        id: 'nb.commandBar.categoryScaffold'
    }
})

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
    isExpanded,
    results,
    carouselIndex,
    selected,
    selectedRef,
    inputRef,
    inputElement,
    intl
}) => {
    const highlight = (message, q) => {
        const words = [];

        const highlightWord = (message, q) => {
            const index = message.toLowerCase().indexOf(q.toLowerCase());
            return (
                <span key={Math.random()}>
                    {message.slice(0, index)}
                    <strong>{message.slice(index, index + q.length)}</strong>
                    {message.slice(index + q.length) + " "}
                </span>
            );
        }

        const messageWords = message.split(/\s+/);
        const searchWords = q.trim().split(/\s+/);
        let i = 0;
        for (const word of messageWords) {
            if (word.toLowerCase().includes(searchWords[i]?.toLowerCase())) {
                words.push(highlightWord(word, searchWords[i]));
                i++;
            } else {
                words.push(<span key={Math.random()}>{word + " "}</span>);
            }
        }

        return words;
    };

    return (
        <div className={styles.containerContainer}>
            <div
                className={styles.container}
                onMouseDown={(e) => e.preventDefault()}
            >
                <input
                    className={styles.input}
                    type="text"
                    onChange={(e) => onQuery(e.currentTarget.value)}
                    onKeyDown={onKeyDown}
                    onFocus={() => onQuery('')}
                    onBlur={onClose}
                    onMouseDown={() => inputElement?.focus()}
                    ref={inputRef}
                    value={query}
                    placeholder={intl.formatMessage(messages.hint)}
                />
                {isExpanded && <>
                    <hr />
                    <div className={styles.resultsContainer}>
                        {results.map((result, i) => {
                            const message = result.isBlock ? result.message : intl.formatMessage(result.message, result.values);
                            const q = (query.startsWith('>') ? query.slice(1) : query).trimStart();
                            return (
                                <button
                                    className={classNames(styles.result, {
                                        [styles.focused]: selected === i
                                    })}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                        result.onClick(i);
                                        if (!result.disableClose) {
                                            onClose();
                                        }
                                    }}
                                    key={i}
                                    ref={selected === i ? selectedRef : () => {}}
                                >
                                    <span style={result.isBlock && result.color ? {color: result.color} : {}}>
                                        {highlight(
                                            result.category ?
                                                intl.formatMessage(messages.categoryScaffold, {
                                                    category: intl.formatMessage(commandMessages[`${result.category}Category`]),
                                                    command: message
                                                })
                                                : message,
                                                q
                                        )}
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
                                    {result.isBlock && selected === i && result.blocks?.length > 1 && (
                                        <div className={styles.keybindContainer}>
                                            <img
                                                className={styles.carouselLeftCaret}
                                                src={caretIcon}
                                                onClick={() => onCarousel(true)}
                                            />
                                            <div className={styles.carousel}>
                                                {carouselIndex + 1}
                                            </div>
                                            <img
                                                className={styles.carouselRightCaret}
                                                src={caretIcon}
                                                onClick={() => onCarousel(false)}
                                            />
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                        {results.length === 0 && (
                            <button
                                className={classNames(styles.result)}
                                disabled
                            >
                                <i>
                                    <FormattedMessage
                                        defaultMessage="No results"
                                        id="nb.commandBar.noResults"
                                    />
                                </i>
                            </button>
                        )}
                    </div>
                </>}
            </div>
        </div>
    );
}

export default injectIntl(CommandBar);
