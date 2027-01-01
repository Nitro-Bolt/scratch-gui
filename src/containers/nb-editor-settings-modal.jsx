import {Theme} from '../lib/themes/index.js';
import React from 'react';
import PropTypes from 'prop-types';
import {connect} from 'react-redux';
import {intlShape} from 'react-intl';
import bindAll from 'lodash.bindall';
import {closeEditorSettingsModal} from '../reducers/modals.js';
import {showStandardAlert} from '../reducers/alerts.js';
import EditorSettingsModalComponent from '../components/nb-editor-settings-modal/editor-settings-modal.jsx';

class NBEditorSettingsModal extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleClose',
            'handleSetDirty'
        ]);
        this.state = {
            dirty: false
        };
    }

    handleClose () {
        if (this.state.dirty) this.props.onAlertDirty();
        this.props.onClose();
    }

    handleSetDirty (dirty) {
        this.setState({dirty});
    }

    render () {
        return (
            <EditorSettingsModalComponent
                onClose={this.handleClose}
                onSetDirty={this.handleSetDirty}
                dirty={this.state.dirty}
                getCommands={this.props.getCommands}
                isRtl={this.props.isRtl}
            />
        );
    }
}

NBEditorSettingsModal.propTypes = {
    // eslint-disable-next-line react/no-unused-prop-types
    intl: intlShape,
    isRtl: PropTypes.bool,
    onAlertDirty: PropTypes.func.isRequired,
    onClose: PropTypes.func.isRequired,
    prefs: PropTypes.any,
    theme: PropTypes.instanceOf(Theme)
};

const mapStateToProps = state => ({
    isRtl: state.locales.isRtl,
    theme: state.scratchGui.theme.theme,
    vm: state.scratchGui.vm
});

const mapDispatchToProps = dispatch => ({
    onAlertDirty: () => dispatch(showStandardAlert('nbDirtySettings')),
    onClose: () => dispatch(closeEditorSettingsModal())
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(NBEditorSettingsModal);
