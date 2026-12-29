/* eslint-disable react/jsx-no-bind */
import React from 'react';
import PropTypes from 'prop-types';
import {defineMessages, FormattedMessage, injectIntl} from 'react-intl';
import classNames from 'classnames';

import caretIcon from './caret.svg';
import styles from './command-bar.css';

const messages = defineMessages({
    hint: {
        defaultMessage: 'Search workspace or run commands',
        id: 'nb.commandBar.hint'
    },
    categoryScaffold: {
        defaultMessage: '{category}: {command}',
        id: 'nb.commandBar.categoryScaffold'
    }
});

const Key = ({
    value
}) => (
    <div className={styles.key}>{value}</div>
);
Key.propTypes = {
    value: PropTypes.string.isRequired
};

const CommandBar = ({
    query,
    commandPrefix,
    onClose,
    onKeyDown,
    onQuery,
    onCarousel,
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

        const highlightWord = (msg, que) => {
            const index = msg.toLowerCase().indexOf(que.toLowerCase());
            return (
                <span key={`${msg}-${que}`}>
                    {msg.slice(0, index)}
                    <strong>{msg.slice(index, index + que.length)}</strong>
                    {`${msg.slice(index + que.length)} `}
                </span>
            );
        };

        const messageWords = message.split(/\s+/);
        const searchWords = q.trim().split(/\s+/);
        let i = 0;
        for (const word of messageWords) {
            if (word.toLowerCase().includes(searchWords[i]?.toLowerCase())) {
                words.push(highlightWord(word, searchWords[i]));
                i++;
            } else {
                words.push(<span key={Math.random()}>{`${word} `}</span>);
            }
        }

        return words;
    };

    return (
        <div className={styles.containerContainer}>
            <div
                className={styles.container}
                onMouseDown={e => e.preventDefault()}
            >
                <input
                    className={styles.input}
                    type="text"
                    onChange={e => onQuery(e.currentTarget.value)}
                    onKeyDown={onKeyDown}
                    onFocus={() => onQuery('')}
                    onBlur={onClose}
                    onMouseDown={() => inputElement?.focus()}
                    ref={inputRef}
                    value={query}
                    placeholder={intl.formatMessage(messages.hint)}
                />
                {isExpanded && <>
                    <hr className={styles.rule} />
                    <div className={styles.resultsContainer}>
                        {results.map((result, i) => {
                            const q = (query.startsWith(commandPrefix) ? query.slice(commandPrefix.length) : query).trimStart();
                            return (
                                <button
                                    className={classNames(styles.result, {
                                        [styles.focused]: selected === i
                                    })}
                                    onMouseDown={e => e.preventDefault()}
                                    onClick={() => {
                                        result.onClick(i);
                                        if (!result.disableClose) {
                                            onClose();
                                        }
                                    }}
                                    key={i}
                                    ref={selected === i ? selectedRef : () => {}}
                                >
                                    <span style={result.color ? {color: result.color} : {}}>
                                        {highlight(result.message, q)}
                                    </span>
                                    {result.keybind && !result.keybind.disabled && (
                                        <div className={styles.keybindContainer}>
                                            {result.keybind.ctrl && <Key value="Ctrl" />}
                                            {result.keybind.alt && <Key value="Alt" />}
                                            {result.keybind.shift && <Key value="Shift" />}
                                            <Key value={result.keybind.key.length > 1 ?
                                                result.keybind.key
                                                : result.keybind.key.toUpperCase()
                                                    .replace('ENTER', 'Enter')
                                                    .replace('TAB', 'Tab')
                                                    .replace(' ', 'Space')} />
                                        </div>
                                    )}
                                    {result.isThing && selected === i && result.blocks?.length > 1 && (
                                        <div className={styles.keybindContainer}>
                                            <img
                                                className={styles.carouselLeftCaret}
                                                src={caretIcon}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onCarousel(true);
                                                }}
                                            />
                                            <div className={styles.carousel}>
                                                {carouselIndex + 1}
                                            </div>
                                            <img
                                                className={styles.carouselRightCaret}
                                                src={caretIcon}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onCarousel(false);
                                                }}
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
};
CommandBar.propTypes = {
    query: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    onKeyDown: PropTypes.func.isRequired,
    onQuery: PropTypes.func.isRequired,
    onCarousel: PropTypes.func.isRequired,
    isExpanded: PropTypes.bool.isRequired,
    results: PropTypes.array.isRequired,
    carouselIndex: PropTypes.number.isRequired,
    // I give up
    selected: PropTypes.any.isRequired,
    selectedRef: PropTypes.any.isRequired,
    inputRef: PropTypes.any.isRequired,
    inputElement: PropTypes.any.isRequired,
    intl: PropTypes.any.isRequired
};

export default injectIntl(CommandBar);
