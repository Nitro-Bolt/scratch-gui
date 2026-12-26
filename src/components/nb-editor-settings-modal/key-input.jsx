import React from 'react';
import PropTypes from 'prop-types';
import bindAll from 'lodash.bindall';
import {FormattedMessage} from 'react-intl';
import deleteIcon from './delete.svg';
import resetIcon from './reset.svg';
import styles from './key-input.css';
import { getPressedKey } from '../../lib/nb-keybinds';

export class KeybindClass {
    constructor (object) {
        this.ctrl = object.ctrl;
        this.shift = object.shift;
        this.alt = object.alt;
        this.key = object.key?.toString().toLowerCase();
        this.disabled = object.disabled;
    }

    toString () {
        return [
            this.ctrl ? 'Ctrl' : false,
            this.shift ? 'Shift' : false,
            this.alt ? 'Alt' : false,
            this.key?.toUpperCase()
                .replace('ENTER', 'Enter')
                .replace('TAB', 'Tab')
                .replace(' ', 'Space')
        ].filter(v => v).join('+');
    }

    toJSON () {
        return {
            ctrl: this.ctrl,
            shift: this.shift,
            alt: this.alt,
            key: this.key,
            disabled: this.disabled
        };
    }
}

class KeyInput extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleListen',
            'handleChange',
            'handleClick',
            'handleDelete',
            'handleReset',
            'handleBlur'
        ]);
        this.state = {
            listening: false,
            shortcut: props.shortcut ? new KeybindClass(props.shortcut) : {disabled: true}
        };
    }

    handleListen (e) {
        e.preventDefault();
        if (['Control', 'Shift', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) return;
        document.removeEventListener('keydown', this.handleListen);
        this.handleChange(e);
    }

    handleChange (e) {
        let shortcut;
        if (e.key === 'Backspace') {
            shortcut = {disabled: true};
        } else if (e.key !== 'Escape') {
            const altGr = e.getModifierState('AltGraph');
            const ctrl = navigator.userAgent.includes('Mac') ? e.metaKey : e.ctrlKey;
            shortcut = new KeybindClass({
                ctrl: ctrl || altGr,
                shift: e.shiftKey,
                alt: e.altKey || altGr,
                key: getPressedKey(e)
            });
        }
        if (!['Backspace', 'Escape'].includes(e.key)) this.props.onChange(shortcut);
        this.setState(shortcut ? {listening: false, shortcut} : {listening: false});
    }

    handleClick () {
        this.setState({listening: true});
        document.addEventListener('keydown', this.handleListen);
    }

    handleDelete () {
        const shortcut = {disabled: true};
        this.setState({shortcut});
        this.props.onChange(shortcut);
    }

    handleReset () {
        this.props.onChange(null);
        setTimeout(() => {
            const shortcut = new KeybindClass(this.props.default ?? { disabled: true });
            this.setState({shortcut});
        }, 1);
    }

    handleBlur () {
        this.setState({listening: false});
        document.removeEventListener('keydown', this.handleListen);
    }

    render () {
        return (
            <div>
                <button
                    className={styles.container}
                    onClick={this.handleClick}
                    onBlur={this.handleBlur}
                >
                    {this.state.listening ? <FormattedMessage
                        defaultMessage="Listening..."
                        id="nb.keyInput.listening"
                    /> : !this.state.shortcut.disabled ? (
                        <span>{this.state.shortcut.toString()}</span>
                    ) : (
                        <span className={styles.notSet}>
                            <FormattedMessage
                                defaultMessage="Not set"
                                description="Indicates that no keybind has been set for a specific action"
                                id="nb.keyInput.none"
                            />
                        </span>
                    )}
                </button>
                <button
                    className={styles.actionButton}
                    onClick={this.handleDelete}
                >
                    <img
                        src={deleteIcon}
                        draggable={false}
                    />
                </button>
                <button
                    className={styles.actionButton}
                    onClick={this.handleReset}
                >
                    <img
                        src={resetIcon}
                        draggable={false}
                    />
                </button>
            </div>
        );
    }
}

KeyInput.propTypes = {
    shortcut: PropTypes.any,
    onChange: PropTypes.func
};

export default KeyInput;
