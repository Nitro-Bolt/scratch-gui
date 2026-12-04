import React from 'react';
import PropTypes from 'prop-types';
import bindAll from 'lodash.bindall';
import {FormattedMessage} from 'react-intl';
import styles from './file-input.css';

class FileInput extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleChange',
            'handleClick',
            'handleRemove'
        ]);
        this.state = {
            files: props.files
        };
    }

    handleChange (e) {
        if (e.target.files.length) {
            this.props.onChange(e.target.files);
        } else {
            this.props.onChange(null);
        }
    }

    handleClick () {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.png,.jpg,.jpeg,.bmp,.svg,.ico';
        input.multiple = false;
        input.addEventListener('change', this.handleChange);
        document.body.appendChild(input);
        input.click();
        input.remove();
    }

    handleRemove () {
        this.props.onRemove();
        this.setState({
            files: null
        });
    }

    render () {
        return (
            <>
                <button
                    className={styles.container}
                    onClick={this.handleClick}
                >
                    {this.props.dataUrl ? (
                        <img src={this.props.dataUrl} />
                    ) : (
                        <FormattedMessage
                            defaultMessage="No file selected."
                            description="Appears in a file selector when no file is selected."
                            id="nb.projectSettings.fileInput.none"
                        />
                    )}
                </button>
                {this.props.dataUrl && (
                    <button
                        className={styles.button}
                        onClick={this.handleRemove}
                    >
                        <FormattedMessage
                            defaultMessage="Remove file"
                            description="Appears as an option in a file selector when a file is selected."
                            id="nb.projectSettings.fileInput.remove"
                        />
                    </button>
                )}
            </>
        );
    }
}

FileInput.propTypes = {
    files: PropTypes.instanceOf(FileList),
    dataUrl: PropTypes.string,
    onChange: PropTypes.func,
    onRemove: PropTypes.func
};

export default FileInput;
