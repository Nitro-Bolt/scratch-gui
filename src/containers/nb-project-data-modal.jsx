import React from 'react';
import PropTypes from 'prop-types';
import {connect} from 'react-redux';
import {intlShape} from 'react-intl';
import bindAll from 'lodash.bindall';
import {closeProjectDataModal} from '../reducers/modals.js';
import ProjectDataModalComponent from '../components/nb-project-data-modal/project-data-modal.jsx';

class NBProjectDataModal extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleClose'
        ]);
    }

    handleClose () {
        this.props.onClose();
    }

    render () {
        return (
            <ProjectDataModalComponent
                onClose={this.handleClose}
                vm={this.props.vm}
            />
        );
    }
}

NBProjectDataModal.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func.isRequired,
    vm: PropTypes.any.isRequired
};

const mapStateToProps = state => ({
    vm: state.scratchGui.vm
});

const mapDispatchToProps = dispatch => ({
    onClose: () => dispatch(closeProjectDataModal())
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(NBProjectDataModal);
